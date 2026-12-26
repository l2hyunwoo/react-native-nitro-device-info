import Foundation

extension DeviceInfo {

  // MARK: - Android Platform (Cross-Platform Defaults for iOS)

  public var apiLevel: Double {
    return -1.0
  }

  public var apiLevelFull: Double {
    return -1.0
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

  var mediaPerformanceClass: Double { -1 }

  var socManufacturer: String { "unknown" }

  var socModel: String { "unknown" }

  func getIsDeveloperOptionsEnabled() -> Bool {
    return false
  }

  var serialNumber: String { "unknown" }

  var androidId: String { "unknown" }

  var previewSdkInt: Double { 0.0 }

  var securityPatch: String { "unknown" }

  var codename: String { "unknown" }

  var incremental: String { "unknown" }

  var board: String { "unknown" }

  var bootloader: String { "unknown" }

  var device: String { "unknown" }

  var display: String { "unknown" }

  var fingerprint: String { "unknown" }

  var hardware: String { "unknown" }

  var host: String { "unknown" }

  var product: String { "unknown" }

  var tags: String { "unknown" }

  var type: String { "unknown" }

  var baseOs: String { "" }

  var radioVersion: String { "unknown" }

  var buildId: String {
    var size = 0
    guard sysctlbyname("kern.osversion", nil, &size, nil, 0) == 0, size > 0 else { return "unknown" }
    var buffer = [CChar](repeating: 0, count: size)
    guard sysctlbyname("kern.osversion", &buffer, &size, nil, 0) == 0 else { return "unknown" }
    return String(cString: buffer)
  }

  // MARK: - Windows Platform (Unsupported)

  var isMouseConnected: Bool {
    return false
  }

  var isKeyboardConnected: Bool {
    return false
  }

  var hostNames: [String] {
    return []
  }

  var isTabletMode: Bool {
    return false
  }
}
