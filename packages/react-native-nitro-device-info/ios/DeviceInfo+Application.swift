import Foundation
import NitroModules

extension DeviceInfo {

  // MARK: - Application Metadata

  public var version: String {
    return Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
  }

  public var buildNumber: String {
    return Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""
  }

  public var bundleId: String {
    return Bundle.main.bundleIdentifier ?? ""
  }

  public var applicationName: String {
    return Bundle.main.object(forInfoDictionaryKey: "CFBundleDisplayName") as? String ??
           Bundle.main.object(forInfoDictionaryKey: "CFBundleName") as? String ?? ""
  }

  var readableVersion: String {
    return "\(version).\(buildNumber)"
  }

  public func getFirstInstallTime() throws -> Promise<Double> {
    return Promise.async {
      if let documentsURL = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first {
        do {
          let attributes = try FileManager.default.attributesOfItem(atPath: documentsURL.path)
          if let creationDate = attributes[.creationDate] as? Date {
            return creationDate.timeIntervalSince1970 * 1000
          }
        } catch {}
      }
      return 0.0
    }
  }

  public func getLastUpdateTime() throws -> Promise<Double> {
    return Promise.async {
      if let documentsURL = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first {
        do {
          let attributes = try FileManager.default.attributesOfItem(atPath: documentsURL.path)
          if let modificationDate = attributes[.modificationDate] as? Date {
            return modificationDate.timeIntervalSince1970 * 1000
          }
        } catch {}
      }
      return 0.0
    }
  }

  var firstInstallTimeSync: Double {
    return cachedFirstInstallTime
  }

  var lastUpdateTimeSync: Double {
    return -1
  }

  // MARK: - Installation & Distribution

  var installerPackageName: String {
    if let receiptURL = Bundle.main.appStoreReceiptURL {
      let receiptPath = receiptURL.path
      if receiptPath.contains("sandboxReceipt") {
        return "com.apple.TestFlight"
      } else if receiptPath.contains("receipt") {
        return "com.apple.AppStore"
      }
    }
    return "unknown"
  }

  func getInstallEnvironment() throws -> Promise<InstallEnvironment> {
    return Promise.async {
      #if targetEnvironment(simulator)
        let isSimulator = true
      #else
        let isSimulator = false
      #endif
      return resolveInstallEnvironment(
        storeEnvironment: await verifiedStoreEnvironment(),
        isSimulator: isSimulator,
        profile: Bundle.main.url(forResource: "embedded", withExtension: "mobileprovision")
          .map { (try? Data(contentsOf: $0)) ?? Data() },
        receiptName: Bundle.main.appStoreReceiptURL?.lastPathComponent
      )
    }
  }

  func getInstallReferrer() throws -> Promise<String> {
    return Promise.async {
      return "unknown"
    }
  }

  func isSideLoadingEnabled() -> Bool {
    return false
  }
}
