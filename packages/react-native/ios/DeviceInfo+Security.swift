import DeviceCheck
import Foundation
import MachO
import NitroModules
import UIKit

extension DeviceInfo {

  // MARK: - iOS Platform

  func getDeviceToken() throws -> any Promise<String> {
    return .async {
      if #available(iOS 11.0, *) {
        return try await withCheckedThrowingContinuation { continuation in
          DCDevice.current.generateToken { data, error in
            if let data = data {
              let token = data.base64EncodedString()
              continuation.resume(returning: token)
            } else if let error = error {
              continuation.resume(throwing: error)
            } else {
              continuation.resume(throwing: NSError(
                domain: "DeviceInfo",
                code: -1,
                userInfo: [NSLocalizedDescriptionKey: "Unknown error generating token"]
              ))
            }
          }
        }
      } else {
        throw NSError(
          domain: "DeviceInfo",
          code: -2,
          userInfo: [NSLocalizedDescriptionKey: "DeviceCheck requires iOS 11.0+"]
        )
      }
    }
  }

  func syncUniqueId() throws -> any Promise<String?> {
    return .async {
      guard let uniqueId = self.uniqueId else { return nil }

      let keychainQuery: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrAccount as String: "uniqueDeviceId",
        kSecAttrService as String: Bundle.main.bundleIdentifier ?? "DeviceInfo",
        kSecValueData as String: uniqueId.data(using: .utf8)!
      ]

      var status = SecItemAdd(keychainQuery as CFDictionary, nil)

      if status == errSecDuplicateItem {
        let updateQuery: [String: Any] = [
          kSecClass as String: kSecClassGenericPassword,
          kSecAttrAccount as String: "uniqueDeviceId",
          kSecAttrService as String: Bundle.main.bundleIdentifier ?? "DeviceInfo"
        ]
        let updateAttributes: [String: Any] = [
          kSecValueData as String: uniqueId.data(using: .utf8)!
        ]
        status = SecItemUpdate(updateQuery as CFDictionary, updateAttributes as CFDictionary)
      }

      return uniqueId
    }
  }

  // MARK: - Device Integrity / Security

  // The checks look for files that are part of macOS, such as /bin/bash, so Mac Catalyst skips them.
  func isDeviceCompromised() -> Bool {
    #if targetEnvironment(simulator) || targetEnvironment(macCatalyst)
      return false
    #else
      return checkJailbreakFiles() ||
             checkJailbreakUrlSchemes() ||
             checkSystemFileWritable() ||
             checkSuspiciousDylibs() ||
             checkSymbolicLinks()
    #endif
  }

  func verifyDeviceIntegrity() throws -> any Promise<Bool> {
    return .async {
      #if targetEnvironment(simulator) || targetEnvironment(macCatalyst)
        return false
      #else
        return self.checkJailbreakFiles() ||
               self.checkJailbreakUrlSchemes() ||
               self.checkSystemFileWritable() ||
               self.checkSuspiciousDylibs() ||
               self.checkSymbolicLinks() ||
               self.checkSshPorts()
      #endif
    }
  }

  // MARK: - Jailbreak Detection Helpers

  private func checkJailbreakFiles() -> Bool {
    let jailbreakPaths = [
      "/Applications/Cydia.app",
      "/Applications/Sileo.app",
      "/Applications/Zebra.app",
      "/Applications/Installer.app",
      "/Applications/blackra1n.app",
      "/Applications/FakeCarrier.app",
      "/Applications/Icy.app",
      "/Applications/IntelliScreen.app",
      "/Applications/MxTube.app",
      "/Applications/RockApp.app",
      "/Applications/SBSettings.app",
      "/Applications/WinterBoard.app",
      "/Library/MobileSubstrate/MobileSubstrate.dylib",
      "/Library/MobileSubstrate/DynamicLibraries/",
      "/var/lib/cydia",
      "/var/lib/apt",
      "/var/cache/apt",
      "/var/log/syslog",
      "/bin/bash",
      "/bin/sh",
      "/usr/sbin/sshd",
      "/usr/bin/sshd",
      "/usr/libexec/sftp-server",
      "/etc/apt",
      "/private/var/lib/apt/",
      "/private/var/lib/cydia",
      "/private/var/mobile/Library/SBSettings/Themes",
      "/private/var/stash",
      "/private/var/tmp/cydia.log",
      "/System/Library/LaunchDaemons/com.ikey.bbot.plist",
      "/System/Library/LaunchDaemons/com.saurik.Cydia.Startup.plist",
      "/usr/bin/cycript",
      "/usr/local/bin/cycript",
      "/usr/lib/libcycript.dylib",
      "/var/checkra1n.dmg",
      "/var/binpack"
    ]

    let fileManager = FileManager.default
    for path in jailbreakPaths {
      if fileManager.fileExists(atPath: path) {
        return true
      }
    }
    return false
  }

  private func checkJailbreakUrlSchemes() -> Bool {
    let jailbreakSchemes = [
      "cydia://",
      "sileo://",
      "zbra://",
      "filza://",
      "activator://"
    ]

    for scheme in jailbreakSchemes {
      if let url = URL(string: scheme), UIApplication.shared.canOpenURL(url) {
        return true
      }
    }
    return false
  }

  private func checkSystemFileWritable() -> Bool {
    let testPaths = [
      "/private/jailbreak.txt",
      "/private/var/mobile/Library/jailbreak.txt"
    ]

    let fileManager = FileManager.default
    let testString = "jailbreak_test"

    for path in testPaths {
      do {
        try testString.write(toFile: path, atomically: true, encoding: .utf8)
        try? fileManager.removeItem(atPath: path)
        return true
      } catch {
        // Write failure is normal (not jailbroken)
      }
    }
    return false
  }

  private func checkSuspiciousDylibs() -> Bool {
    let suspiciousDylibs = [
      "MobileSubstrate",
      "SubstrateLoader",
      "SubstrateInserter",
      "SubstrateBootstrap",
      "CydiaSubstrate",
      "cynject",
      "CustomWidgetIcons",
      "PreferenceLoader",
      "RocketBootstrap",
      "weeLoader",
      "/.telegramloaded",
      "libhooker",
      "substrate",
      "TweakInject",
      "bfdecrypt",
      "cycript",
      "pspawn",
      "rocketbootstrap",
      "colors",
      "libcolorpicker"
    ]

    let imageCount = _dyld_image_count()
    for i in 0..<imageCount {
      if let imageName = _dyld_get_image_name(i) {
        let name = String(cString: imageName)
        for suspicious in suspiciousDylibs {
          if name.lowercased().contains(suspicious.lowercased()) {
            return true
          }
        }
      }
    }
    return false
  }

  /// Checks for symbolic links (created during jailbreak)
  private func checkSymbolicLinks() -> Bool {
    let symbolicLinkPaths = [
      "/Applications",
      "/Library/Ringtones",
      "/Library/Wallpaper",
      "/usr/arm-apple-darwin9",
      "/usr/include",
      "/usr/libexec",
      "/usr/share"
    ]

    let fileManager = FileManager.default
    for path in symbolicLinkPaths {
      do {
        let attributes = try fileManager.attributesOfItem(atPath: path)
        if let fileType = attributes[.type] as? FileAttributeType,
           fileType == .typeSymbolicLink {
          return true
        }
      } catch {
        // File not found or inaccessible - normal
      }
    }
    return false
  }

  /// Checks SSH ports (OpenSSH installed during jailbreak)
  private func checkSshPorts() -> Bool {
    let sshPorts = [22, 44]

    for port in sshPorts {
      if canConnectToPort(port: port) {
        return true
      }
    }
    return false
  }

  private func canConnectToPort(port: Int) -> Bool {
    var addr = sockaddr_in()
    addr.sin_family = sa_family_t(AF_INET)
    addr.sin_port = in_port_t(port).bigEndian
    addr.sin_addr.s_addr = inet_addr("127.0.0.1")

    let sock = socket(AF_INET, SOCK_STREAM, 0)
    guard sock != -1 else { return false }
    defer { close(sock) }

    let flags = fcntl(sock, F_GETFL, 0)
    _ = fcntl(sock, F_SETFL, flags | O_NONBLOCK)

    let result = withUnsafePointer(to: &addr) {
      $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
        connect(sock, $0, socklen_t(MemoryLayout<sockaddr_in>.size))
      }
    }

    if result == 0 {
      return true
    }

    if errno == EINPROGRESS {
      var pollFd = pollfd(fd: sock, events: Int16(POLLOUT), revents: 0)
      let pollResult = poll(&pollFd, 1, 100)
      return pollResult > 0 && (pollFd.revents & Int16(POLLOUT)) != 0
    }

    return false
  }
}
