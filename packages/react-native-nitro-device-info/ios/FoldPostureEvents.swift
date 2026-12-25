import UIKit

/// UIKit calls the hinge handler a moment after `addInteraction`, and never on a device that does not
/// fold. The wait runs on the main queue, so a busy main thread delays both.
private let firstPostureTimeout: DispatchTimeInterval = .milliseconds(200)

@MainActor
func currentFoldPosture() async -> FoldPosture {
  guard let window = activeWindow() else { return .unknown }
  return await withCheckedContinuation { continuation in
    var isFinished = false
    var removeHandler: (() -> Void)?
    let finish = { (posture: FoldPosture) in
      guard !isFinished else { return }
      isFinished = true
      continuation.resume(returning: posture)
      DispatchQueue.main.async { removeHandler?() }
    }
    removeHandler = addHingeHandler(to: window, finish)
    if removeHandler == nil {
      finish(.unknown)
    } else {
      DispatchQueue.main.asyncAfter(deadline: .now() + firstPostureTimeout) { finish(.unknown) }
    }
  }
}

/// Follows the hinge through the window on screen. UIKit has no notification for it.
final class FoldPostureObserver {
  private let lock = NSLock()
  private var current: FoldPosture?
  private weak var window: UIWindow?
  private var removeHandler: (() -> Void)?
  private var stopNotifications: (() -> Void)?

  /// `nil` until the first posture is known.
  var posture: FoldPosture? {
    lock.lock()
    defer { lock.unlock() }
    return current
  }

  /// Signals changes only: the posture at the time of the subscription is the base to compare with.
  func observe(_ onSignal: @escaping () -> Void) -> () -> Void {
    DispatchQueue.main.async { self.start(onSignal) }
    return { DispatchQueue.main.async { self.stop() } }
  }

  @MainActor
  private func start(_ onSignal: @escaping () -> Void) {
    follow(onSignal)
    DispatchQueue.main.asyncAfter(deadline: .now() + firstPostureTimeout) { [weak self] in
      guard let self, self.stopNotifications != nil, self.posture == nil else { return }
      _ = self.update(.unknown)
    }
    // The window can appear later, or another scene can take over.
    let observeActivation = observeNotifications(UIScene.didActivateNotification)
    stopNotifications = observeActivation { [weak self] in
      MainActor.assumeIsolated { self?.follow(onSignal) }
    }
  }

  @MainActor
  private func stop() {
    stopNotifications?()
    stopNotifications = nil
    removeHandler?()
    removeHandler = nil
    window = nil
    _ = update(nil)
  }

  @MainActor
  private func follow(_ onSignal: @escaping () -> Void) {
    guard let next = activeWindow(), next !== window else { return }
    removeHandler?()
    window = next
    removeHandler = addHingeHandler(to: next) { [weak self] posture in
      if self?.update(posture) == true {
        onSignal()
      }
    }
  }

  /// Returns whether a known posture changed.
  private func update(_ next: FoldPosture?) -> Bool {
    lock.lock()
    defer { lock.unlock() }
    let changed = current != nil && current != next
    current = next
    return changed
  }
}

@MainActor
private func activeWindow() -> UIWindow? {
  let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
  let scene =
    scenes.first { $0.activationState == .foregroundActive }
    ?? scenes.first { $0.activationState == .foregroundInactive }
  return scene?.windows.first { $0.isKeyWindow } ?? scene?.windows.first
}

/// Returns a function that removes the handler, or `nil` when the system or the SDK has no hinge API.
@MainActor
private func addHingeHandler(
  to window: UIWindow,
  _ handler: @escaping (FoldPosture) -> Void
) -> (() -> Void)? {
  // UIKit of the iOS 27.2 SDK. An app built with an older Xcode still compiles.
  #if canImport(UIKit, _version: 9127.1.13)
    guard #available(iOS 27.1, *) else { return nil }
    let interaction = UIHingeInteraction { _, update in
      // No hinge means that the interaction left the window.
      guard let hinge = update.hinge else { return }
      switch hinge.status {
      case .closed:
        handler(.closed)
      case .partiallyOpen:
        handler(.halfopen)
      case .fullyOpen:
        handler(.open)
      default:
        handler(.unknown)
      }
    }
    window.addInteraction(interaction)
    return { [weak window] in window?.removeInteraction(interaction) }
  #else
    return nil
  #endif
}
