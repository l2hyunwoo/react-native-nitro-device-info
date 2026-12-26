import Foundation
import NitroModules

extension DeviceInfo {

  // MARK: - Event Listeners

  func addPowerStateListener(listener: any Callback<PowerState, Void>) throws -> any Callback<(), Void> {
    return listen(to: powerEvents, listener)
  }

  func addChargingStateListener(listener: any Callback<ChargingState, Void>) throws -> any Callback<(), Void> {
    return listen(to: chargingStateEvents, listener)
  }

  /// `getRefreshRate()` is always nil on iOS, so there is never a change to report.
  func addRefreshRateListener(listener: any Callback<Double, Void>) throws -> any Callback<(), Void> {
    return .native {}
  }

  func addLowPowerModeListener(listener: any Callback<Bool, Void>) throws -> any Callback<(), Void> {
    return listen(to: lowPowerModeEvents, listener)
  }

  func addHeadphonesListener(listener: any Callback<HeadphonesState, Void>) throws -> any Callback<(), Void> {
    return listen(to: headphonesEvents, listener)
  }

  func addBrightnessListener(listener: any Callback<Double, Void>) throws -> any Callback<(), Void> {
    return listen(to: brightnessEvents, listener)
  }

  func addLocationEnabledListener(listener: any Callback<Bool, Void>) throws -> any Callback<(), Void> {
    return listen(to: locationEnabledEvents, listener)
  }

  func addThermalStateListener(listener: any Callback<ThermalState, Void>) throws -> any Callback<(), Void> {
    return listen(to: thermalStateEvents, listener)
  }

  func addMemoryPressureListener(listener: any Callback<MemoryPressureLevel, Void>) throws -> any Callback<(), Void> {
    return listen(to: memoryPressureEvents, listener)
  }

  func addFoldPostureListener(listener: any Callback<FoldPosture, Void>) throws -> any Callback<(), Void> {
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
  private func listen<Value>(to source: EventSource<Value>, _ listener: any Callback<Value, Void>) -> any Callback<(), Void> {
    let token = source.add { listener.callAndForget($0) }
    return .native { withExtendedLifetime(self) { source.remove(token) } }
  }
}
