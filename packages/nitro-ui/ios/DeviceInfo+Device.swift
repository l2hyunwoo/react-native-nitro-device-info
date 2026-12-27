import AVFoundation
import CryptoKit
import Foundation
#if !os(tvOS)
import LocalAuthentication
#endif
import NitroModules
import UIKit

extension DeviceInfo {

  public var systemName: String {
    return UIDevice.current.systemName
  }

  public var systemVersion: String {
    return UIDevice.current.systemVersion
  }

  public var deviceType: NitroDeviceType {
    switch UIDevice.current.userInterfaceIdiom {
    case .phone:
      return .handset
    case .pad:
      return .tablet
    case .tv:
      return .tv
    case .mac:
      return .desktop
    default:
      return .unknown
    }
  }

  public var uniqueId: String? {
    return UIDevice.current.identifierForVendor?.uuidString
  }

  public var manufacturer: String {
    return "Apple"
  }

  var deviceName: String? {
    let name = UIDevice.current.name
    return name.isEmpty ? nil : name
  }

  // MARK: - Device Capabilities

  public var isTablet: Bool {
    return UIDevice.current.userInterfaceIdiom == .pad
  }

  /// A foldable iPhone keeps the phone idiom when it is open, so only the size of its screen tells.
  /// `UIScreen.main` is always the outer screen.
  func getIsTabletSized() throws -> Bool {
    #if os(tvOS)
      return false
    #else
      let screen = (keyWindow?.screen ?? UIScreen.main).bounds
      return isTablet || min(screen.width, screen.height) >= 600
    #endif
  }

  func getFoldPosture() throws -> any Promise<FoldPosture> {
    return .async { await currentFoldPosture() }
  }

  public var isEmulator: Bool {
    #if targetEnvironment(simulator)
      return true
    #else
      return false
    #endif
  }

  var isiOSAppOnMac: Bool {
    return ProcessInfo.processInfo.isiOSAppOnMac
  }

  var deviceYearClass: Double? {
    return cachedDeviceYearClass
  }

  public var isCameraPresent: Bool {
    #if targetEnvironment(simulator)
      return false
    #else
      // tvOS has cameras only through Continuity Camera.
      guard #available(tvOS 17.0, *) else { return false }
      return AVCaptureDevice.default(for: .video) != nil
    #endif
  }

  public var isPinOrFingerprintSet: Bool {
    #if os(tvOS)
      return false
    #else
      return LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil)
    #endif
  }

  var isHardwareKeyStoreAvailable: Bool {
    #if targetEnvironment(simulator)
      return false
    #else
      return SecureEnclave.isAvailable
    #endif
  }

  var isLowRamDevice: Bool {
    return false
  }

  // MARK: - Localization

  var systemLanguage: String {
    return Locale.preferredLanguages.first ?? "en"
  }

  // MARK: - CPU & Architecture

  public var supportedAbis: [String] {
    #if arch(arm64)
      return ["arm64"]
    #elseif arch(x86_64)
      return ["x86_64"]
    #else
      return ["unknown"]
    #endif
  }

  /// Get supported 32-bit ABIs (iOS devices are 64-bit only since iPhone 5s)
  var supported32BitAbis: [String] {
    return []
  }

  var supported64BitAbis: [String] {
    var arch: String = "arm64"

    #if targetEnvironment(simulator)
      #if arch(x86_64)
        arch = "x86_64"
      #elseif arch(arm64)
        arch = "arm64"
      #endif
    #endif

    return [arch]
  }
}
