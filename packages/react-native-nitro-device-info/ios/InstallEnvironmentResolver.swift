import Foundation
import StoreKit

enum StoreEnvironment {
  case production, sandbox, xcode
}

/// The verified `AppTransaction.environment`, or nil below iOS 16 and when StoreKit
/// returns no verified transaction.
func verifiedStoreEnvironment() async -> StoreEnvironment? {
  guard #available(iOS 16.0, tvOS 16.0, *),
        case .verified(let transaction)? = try? await AppTransaction.shared
  else { return nil }
  switch transaction.environment {
  case .production: return .production
  case .sandbox: return .sandbox
  case .xcode: return .xcode
  default: return nil
  }
}

/// `profile` is nil when the app has no embedded provisioning profile, which is the
/// case for App Store and TestFlight builds.
func resolveInstallEnvironment(
  storeEnvironment: StoreEnvironment?,
  isSimulator: Bool,
  profile: Data?,
  receiptName: String?
) -> InstallEnvironment {
  if storeEnvironment == .xcode { return .xcode }
  if isSimulator { return .simulator }
  if let profile = profile { return signingEnvironment(profile) }

  switch storeEnvironment {
  case .production: return .appstore
  case .sandbox: return .testflight
  default: break
  }

  switch receiptName {
  case "receipt": return .appstore
  case "sandboxReceipt": return .testflight
  default: return .unknown
  }
}

/// The profile is a CMS container with the property list embedded as plain text.
private func signingEnvironment(_ profile: Data) -> InstallEnvironment {
  guard let start = profile.range(of: Data("<?xml".utf8)),
        let end = profile.range(of: Data("</plist>".utf8), in: start.lowerBound..<profile.endIndex),
        let plist = try? PropertyListSerialization.propertyList(
          from: profile[start.lowerBound..<end.upperBound], options: .init(), format: nil) as? [String: Any]
  else { return .unknown }

  if plist["ProvisionsAllDevices"] as? Bool ?? false { return .enterprise }
  let entitlements = plist["Entitlements"] as? [String: Any]
  if entitlements?["get-task-allow"] as? Bool ?? false { return .development }
  return plist["ProvisionedDevices"] == nil ? .unknown : .adhoc
}
