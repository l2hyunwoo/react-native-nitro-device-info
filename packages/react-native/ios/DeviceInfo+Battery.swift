import Foundation
import UIKit

extension DeviceInfo {

  // MARK: - Battery & Power

  #if os(tvOS)
  // UIDevice has no battery API on tvOS.
  var batteryLevelNotifications: [Notification.Name] { [] }

  var batteryStateNotifications: [Notification.Name] { [] }

  private var currentBatteryState: BatteryState { .unknown }

  public func getBatteryLevel() -> Double? {
    return nil
  }
  #else
  var batteryLevelNotifications: [Notification.Name] { [UIDevice.batteryLevelDidChangeNotification] }

  var batteryStateNotifications: [Notification.Name] { [UIDevice.batteryStateDidChangeNotification] }

  private var currentBatteryState: BatteryState {
    _ = batteryMonitoringInitializer
    switch UIDevice.current.batteryState {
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

  public func getBatteryLevel() -> Double? {
    _ = batteryMonitoringInitializer
    let level = UIDevice.current.batteryLevel
    return level >= 0 && level <= 1 ? Double(level) : nil
  }
  #endif

  public func getPowerState() -> PowerState {
    return PowerState(
      batteryLevel: getBatteryLevel(),
      batteryState: currentBatteryState,
      lowPowerMode: ProcessInfo.processInfo.isLowPowerModeEnabled
    )
  }

  public func getIsBatteryCharging() -> Bool {
    let state = currentBatteryState
    return state == .charging || state == .full
  }

  func isLowBatteryLevel(threshold: Double) -> Bool {
    guard let level = getBatteryLevel() else { return false }
    return level < threshold
  }

  func getChargingState() -> ChargingState {
    switch currentBatteryState {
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

  func getBatteryCycleCount() -> Double? {
    return nil
  }
}
