import Foundation
import NitroModules

extension DeviceInfo {

  // MARK: - Event Listeners

  func addPowerStateListener(listener: @escaping (PowerState) -> Void) throws -> () -> Void {
    return listen(to: powerEvents, listener)
  }

  func addChargingStateListener(listener: @escaping (ChargingState) -> Void) throws -> () -> Void {
    return listen(to: chargingStateEvents, listener)
  }

  /// `getRefreshRate()` is always -1 on iOS, so there is never a change to report.
  func addRefreshRateListener(listener: @escaping (Double) -> Void) throws -> () -> Void {
    return {}
  }

  func addLowPowerModeListener(listener: @escaping (Bool) -> Void) throws -> () -> Void {
    return listen(to: lowPowerModeEvents, listener)
  }

  func addHeadphonesListener(listener: @escaping (HeadphonesState) -> Void) throws -> () -> Void {
    return listen(to: headphonesEvents, listener)
  }

  func addBrightnessListener(listener: @escaping (Double) -> Void) throws -> () -> Void {
    return listen(to: brightnessEvents, listener)
  }

  func addLocationEnabledListener(listener: @escaping (Bool) -> Void) throws -> () -> Void {
    return listen(to: locationEnabledEvents, listener)
  }

  func addThermalStateListener(listener: @escaping (ThermalState) -> Void) throws -> () -> Void {
    return listen(to: thermalStateEvents, listener)
  }

  func addMemoryPressureListener(listener: @escaping (MemoryPressureLevel) -> Void) throws -> () -> Void {
    return listen(to: memoryPressureEvents, listener)
  }

  func addFoldPostureListener(listener: @escaping (FoldPosture) -> Void) throws -> () -> Void {
    return listen(to: foldPostureEvents, listener)
  }

  func dispose() {
    powerEvents.removeAll()
    chargingStateEvents.removeAll()
    lowPowerModeEvents.removeAll()
    headphonesEvents.removeAll()
    brightnessEvents.removeAll()
    locationEnabledEvents.removeAll()
    thermalStateEvents.removeAll()
    memoryPressureEvents.removeAll()
    foldPostureEvents.removeAll()
  }

  /// The returned closure keeps this instance alive, so the subscription lasts as long as JS can end it.
  private func listen<Value>(to source: EventSource<Value>, _ listener: @escaping (Value) -> Void) -> () -> Void {
    let token = source.add(listener)
    return { withExtendedLifetime(self) { source.remove(token) } }
  }
}
