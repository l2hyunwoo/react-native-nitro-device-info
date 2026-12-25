import CoreLocation
import UIKit

/// Connects a system signal and returns a function that disconnects it.
typealias Observe = (_ onSignal: @escaping () -> Void) -> () -> Void

/// Signals leave the posting thread before the value is read: `locationServicesEnabled()` must not run
/// on main, and AVAudioSession posts from a queue of its own.
private let signalQueue = DispatchQueue(label: "com.nitro.deviceinfo.events", qos: .userInitiated)

/// One event of a `DeviceInfo` instance.
///
/// Connects to the system on the first listener and disconnects on the last one, so an app without
/// listeners never owns a system observer. Deallocation also disconnects: `DeviceInfo` is released
/// when its JS runtime is destroyed, which is the only teardown signal a HybridObject gets.
final class EventSource<Value> {
  private let read: () -> Value?
  private let isEqual: (Value, Value) -> Bool
  private let observe: Observe
  private let lock = NSRecursiveLock()
  private var listeners: [(token: UUID, call: (Value) -> Void)] = []
  private var last: Value?
  private var stop: (() -> Void)?

  /// `read` must hold the `DeviceInfo` instance weakly; otherwise neither is ever released.
  /// `isEqual` is explicit because the generated C++ structs cannot conform to `Equatable`, and
  /// calling their defaulted `operator==` from Swift compiles but does not link.
  init(
    read: @escaping () -> Value?,
    isEqual: @escaping (Value, Value) -> Bool,
    observe: @escaping Observe
  ) {
    self.read = read
    self.isEqual = isEqual
    self.observe = observe
  }

  deinit {
    stop?()
  }

  func add(_ listener: @escaping (Value) -> Void) -> UUID {
    lock.lock()
    defer { lock.unlock() }
    if stop == nil {
      // Connect before reading, so a change in between still raises a signal.
      stop = observe { [weak self] in signalQueue.async { self?.onSignal() } }
      last = read()
    }
    let token = UUID()
    listeners.append((token, listener))
    return token
  }

  func remove(_ token: UUID) {
    lock.lock()
    defer { lock.unlock() }
    listeners.removeAll { $0.token == token }
    if listeners.isEmpty {
      disconnect()
    }
  }

  func removeAll() {
    lock.lock()
    defer { lock.unlock() }
    listeners.removeAll()
    disconnect()
  }

  private func disconnect() {
    stop?()
    stop = nil
  }

  /// Listeners only enqueue work on the JS thread, so calling them inside the lock keeps the
  /// order of values without blocking.
  private func onSignal() {
    lock.lock()
    defer { lock.unlock() }
    guard !listeners.isEmpty, let value = read() else { return }
    if let last = last, isEqual(last, value) { return }
    last = value
    listeners.forEach { $0.call(value) }
  }
}

func observeNotifications(_ names: Notification.Name...) -> Observe {
  return { onSignal in
    let observers = names.map {
      NotificationCenter.default.addObserver(forName: $0, object: nil, queue: nil) { _ in onSignal() }
    }
    return { observers.forEach { NotificationCenter.default.removeObserver($0) } }
  }
}

/// iOS posts the notification only to a process that read `thermalState` before it registered.
func observeThermalState() -> Observe {
  return { onSignal in
    _ = ProcessInfo.processInfo.thermalState
    return observeNotifications(ProcessInfo.thermalStateDidChangeNotification)(onSignal)
  }
}

/// Location services can only be switched in Settings, so the app usually sees the change when it
/// becomes active again. The delegate covers an app that stays active next to Settings on iPad.
func observeLocationServices() -> Observe {
  return { onSignal in
    let stopNotifications = observeNotifications(UIApplication.didBecomeActiveNotification)(onSignal)
    let observer = LocationAuthorizationObserver(onSignal: onSignal)
    DispatchQueue.main.async { observer.start() }
    return {
      stopNotifications()
      DispatchQueue.main.async { observer.stop() }
    }
  }
}

/// CLLocationManager delivers delegate calls on the thread that created it, so use it on main only.
private final class LocationAuthorizationObserver: NSObject, CLLocationManagerDelegate {
  private let onSignal: () -> Void
  private var manager: CLLocationManager?

  init(onSignal: @escaping () -> Void) {
    self.onSignal = onSignal
  }

  func start() {
    manager = CLLocationManager()
    manager?.delegate = self
  }

  func stop() {
    manager?.delegate = nil
    manager = nil
  }

  func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
    onSignal()
  }
}
