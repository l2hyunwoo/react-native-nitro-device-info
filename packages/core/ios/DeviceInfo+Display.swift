import Foundation
import UIKit

extension DeviceInfo {

  // MARK: - Display & Screen

  /// Check if device has a display notch (mutually exclusive with Dynamic Island)
  public func getHasNotch() -> Bool? {
    guard UIDevice.current.userInterfaceIdiom == .phone else {
      return false
    }

    if #available(iOS 11.0, *) {
      guard let window = keyWindow else { return false }
      return window.safeAreaInsets.top > 20 && !getHasDynamicIsland()
    }
    return false
  }

  public func getHasDynamicIsland() -> Bool {
    guard #available(iOS 16.0, *) else {
      return false
    }

    guard UIDevice.current.userInterfaceIdiom == .phone else {
      return false
    }

    guard let window = keyWindow else {
      return false
    }

    let insets = window.safeAreaInsets
    let maxInset = max(insets.top, insets.left, insets.right)
    return maxInset >= 51
  }

  var isDisplayZoomed: Bool {
    #if os(tvOS)
      return false
    #else
      let screen = UIScreen.main
      return screen.scale < screen.nativeScale
    #endif
  }

  func getIsLandscape() -> Bool {
    #if os(tvOS)
      return false
    #else
      let orientation = UIDevice.current.orientation
      return orientation == .landscapeLeft || orientation == .landscapeRight
    #endif
  }

  func getBrightness() -> Double? {
    #if os(tvOS)
      return nil
    #else
      // -1 on Mac Catalyst.
      let brightness = UIScreen.main.brightness
      return brightness < 0 ? nil : Double(brightness)
    #endif
  }

  var brightnessNotifications: [Notification.Name] {
    #if os(tvOS)
      return []
    #else
      return [UIScreen.brightnessDidChangeNotification]
    #endif
  }

  func getFontScale() -> Double {
    let preferredFont = UIFont.preferredFont(forTextStyle: .body)
    #if os(tvOS)
      let defaultSize: CGFloat = 29.0
    #else
      let defaultSize: CGFloat = 17.0
    #endif
    return Double(preferredFont.pointSize / defaultSize)
  }

  var isLiquidGlassAvailable: Bool {
    #if compiler(>=6.2)
    if #available(iOS 26.0, tvOS 26.0, *) {
      if let infoPlist = Bundle.main.infoDictionary,
         let requiresCompatibility = infoPlist["UIDesignRequiresCompatibility"] as? Bool {
        return !requiresCompatibility
      }
      return true
    }
    #endif
    return false
  }

  func getRefreshRate() -> Double? {
    return nil
  }

  func getMaxRefreshRate() -> Double? {
    return Double(UIScreen.main.maximumFramesPerSecond)
  }

  var keyWindow: UIWindow? {
    if #available(iOS 13.0, *) {
      return UIApplication.shared.connectedScenes
        .compactMap { $0 as? UIWindowScene }
        .flatMap { $0.windows }
        .first { $0.isKeyWindow }
    } else {
      return UIApplication.shared.windows.first
    }
  }
}
