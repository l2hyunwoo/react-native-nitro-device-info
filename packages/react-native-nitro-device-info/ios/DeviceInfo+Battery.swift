import Foundation
import UIKit

extension DeviceInfo {

  // MARK: - Battery & Power

  public func getBatteryLevel() -> Double {
    _ = batteryMonitoringInitializer
    let level = UIDevice.current.batteryLevel
    return level >= 0 && level <= 1 ? Double(level) : -1
  }

  public func getPowerState() -> PowerState {
    _ = batteryMonitoringInitializer

    let batteryLevel = getBatteryLevel()
    let batteryState = self.getBatteryStateEnum(UIDevice.current.batteryState)

    var lowPowerMode = false
    if #available(iOS 9.0, *) {
      lowPowerMode = ProcessInfo.processInfo.isLowPowerModeEnabled
    }

    return PowerState(
      batteryLevel: batteryLevel,
      batteryState: batteryState,
      lowPowerMode: lowPowerMode
    )
  }

  public func getIsBatteryCharging() -> Bool {
    _ = batteryMonitoringInitializer
    return UIDevice.current.batteryState == .charging || UIDevice.current.batteryState == .full
  }

  func isLowBatteryLevel(threshold: Double) -> Bool {
    let level = getBatteryLevel()
    return level >= 0 && level <= 1 && level < threshold
  }

  func getChargingState() -> ChargingState {
    _ = batteryMonitoringInitializer
    switch UIDevice.current.batteryState {
    case .charging:
      return ChargingState(status: .charging, powerSource: .external)
    case .full:
      return ChargingState(status: .full, powerSource: .external)
    case .unplugged:
      return ChargingState(status: .discharging, powerSource: .battery)
    default:
      return ChargingState(status: .unknown, powerSource: .unknown)
    }
  }

  func getBatteryCycleCount() -> Double {
    return -1
  }

  private func getBatteryStateEnum(_ state: UIDevice.BatteryState) -> BatteryState {
    switch state {
    case .unknown:
      return .unknown
    case .unplugged:
      return .unplugged
    case .charging:
      return .charging
    case .full:
      return .full
    @unknown default:
      return .unknown
    }
  }
}
