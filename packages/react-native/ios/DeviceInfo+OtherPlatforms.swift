import Foundation

extension DeviceInfo {

  // MARK: - Android Platform (Cross-Platform Defaults for iOS)

  public var apiLevel: Double? {
    return nil
  }

  public var apiLevelFull: Double? {
    return nil
  }

  var navigationMode: NavigationMode {
    return .unknown
  }

  public func getHasGms() -> Bool {
    return false
  }

  public func getHasHms() -> Bool {
    return false
  }

  func hasSystemFeature(feature: String) -> Bool {
    return false
  }

  var systemAvailableFeatures: [String] {
    return []
  }

  var supportedMediaTypeList: [String] {
    return []
  }

  // Android Build Information

  var mediaPerformanceClass: Double? { nil }

  var socManufacturer: String? { nil }

  var socModel: String? { nil }

  func getIsDeveloperOptionsEnabled() -> Bool? {
    return nil
  }

  var serialNumber: String? { nil }

  var androidId: String? { nil }

  var previewSdkInt: Double? { nil }

  var securityPatch: String? { nil }

  var codename: String? { nil }

  var incremental: String? { nil }

  var board: String? { nil }

  var bootloader: String? { nil }

  var device: String? { nil }

  var display: String? { nil }

  var fingerprint: String? { nil }

  var hardware: String? { nil }

  var host: String? { nil }

  var product: String? { nil }

  var tags: String? { nil }

  var type: String? { nil }

  var baseOs: String? { nil }

  var radioVersion: String? { nil }

  var buildId: String? {
    var size = 0
    guard sysctlbyname("kern.osversion", nil, &size, nil, 0) == 0, size > 0 else { return nil }
    var buffer = [CChar](repeating: 0, count: size)
    guard sysctlbyname("kern.osversion", &buffer, &size, nil, 0) == 0 else { return nil }
    return String(cString: buffer)
  }
}
