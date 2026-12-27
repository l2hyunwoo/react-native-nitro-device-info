#if !os(tvOS)
import CoreTelephony
#endif
import Foundation
import NitroModules
#if !os(tvOS)
import WebKit
#endif

extension DeviceInfo {

  // MARK: - Network

  public func getIpAddress() throws -> any Promise<String?> {
    return .async {
      var ipv4Address: String?
      var ipv6Address: String?
      var ifaddr: UnsafeMutablePointer<ifaddrs>?

      if getifaddrs(&ifaddr) == 0 {
        var ptr = ifaddr
        while ptr != nil {
          defer { ptr = ptr?.pointee.ifa_next }

          guard let interface = ptr?.pointee else { continue }

          let name = String(cString: interface.ifa_name)
          guard name == "en0" || name == "pdp_ip0" else { continue }

          guard let addr = interface.ifa_addr else { continue }
          let addrFamily = addr.pointee.sa_family

          var hostname = [CChar](repeating: 0, count: Int(NI_MAXHOST))
          if getnameinfo(addr, socklen_t(addr.pointee.sa_len),
                        &hostname, socklen_t(hostname.count),
                        nil, socklen_t(0), NI_NUMERICHOST) == 0 {
            let address = String(cString: hostname)

            if addrFamily == UInt8(AF_INET) {
              ipv4Address = address
            } else if addrFamily == UInt8(AF_INET6) && ipv6Address == nil {
              ipv6Address = address
            }
          }
        }
        freeifaddrs(ifaddr)
      }

      return ipv4Address ?? ipv6Address
    }
  }

  func getIpAddressSync() -> String? {
    let now = Date().timeIntervalSince1970
    if now - ipAddressCacheTime > IP_CACHE_DURATION {
      cachedIpAddress = queryIpAddressInternal()
      ipAddressCacheTime = now
    }
    return cachedIpAddress
  }

  /// iOS does not give apps the MAC address.
  public func getMacAddress() throws -> any Promise<String?> {
    // Immediate value: resolved avoids the Promise.async Task-schedule delay
    // that can race a pending C++ Promise to destruction.
    return .resolved(with: getMacAddressSync())
  }

  /// iOS does not give apps the MAC address.
  func getMacAddressSync() -> String? {
    return nil
  }

  #if os(tvOS)
  // tvOS has no WebKit.
  func getUserAgent() throws -> any Promise<String?> {
    return .resolved(with: nil)
  }

  func getWebViewVersion() -> String? {
    return nil
  }
  #else
  func getUserAgent() throws -> any Promise<String?> {
    return .async { [weak self] in
      if let cached = self?.cachedUserAgent {
        return cached
      }

      return await withCheckedContinuation { (continuation: CheckedContinuation<String?, Never>) in
        DispatchQueue.main.async { [weak self] in
          let webView = WKWebView()
          webView.evaluateJavaScript("navigator.userAgent") { result, error in
            if let userAgent = result as? String {
              self?.cachedUserAgent = userAgent
              continuation.resume(returning: userAgent)
            } else {
              continuation.resume(returning: nil)
            }
          }
        }
      }
    }
  }

  /// The user agent has a frozen WebKit version, so read the one of the framework.
  func getWebViewVersion() -> String? {
    return Bundle(for: WKWebView.self).object(forInfoDictionaryKey: "CFBundleVersion") as? String
  }
  #endif

  func getIsAirplaneMode() -> Bool? {
    return nil
  }

  private func queryIpAddressInternal() -> String? {
    var ipv4Address: String?
    var ipv6Address: String?
    var ifaddr: UnsafeMutablePointer<ifaddrs>?

    guard getifaddrs(&ifaddr) == 0 else { return nil }
    guard let firstAddr = ifaddr else { return nil }

    defer { freeifaddrs(ifaddr) }

    for ptr in sequence(first: firstAddr, next: { $0.pointee.ifa_next }) {
      let interface = ptr.pointee

      let name = String(cString: interface.ifa_name)
      guard name == "en0" || name == "pdp_ip0" else { continue }

      guard let addr = interface.ifa_addr else { continue }
      let addrFamily = addr.pointee.sa_family

      var hostname = [CChar](repeating: 0, count: Int(NI_MAXHOST))
      if getnameinfo(
        addr,
        socklen_t(addr.pointee.sa_len),
        &hostname,
        socklen_t(hostname.count),
        nil,
        0,
        NI_NUMERICHOST
      ) == 0 {
        let address = String(cString: hostname)

        if addrFamily == UInt8(AF_INET) {
          ipv4Address = address
        } else if addrFamily == UInt8(AF_INET6) && ipv6Address == nil {
          ipv6Address = address
        }
      }
    }

    return ipv4Address ?? ipv6Address
  }

  // MARK: - Carrier Information

  public func getCarrier() throws -> any Promise<String?> {
    // Delegate to the sync query (5s cache) so async matches sync and Android's
    // real carrier name; resolved avoids the Promise.async Task-schedule delay
    // that can race a pending C++ Promise to destruction.
    return .resolved(with: getCarrierSync())
  }

  #if os(tvOS)
  // tvOS has no CoreTelephony.
  func getCarrierSync() -> String? { nil }

  var carrierAllowsVOIP: Bool? { nil }

  var carrierIsoCountryCode: String? { nil }

  var mobileCountryCode: String? { nil }

  var mobileNetworkCode: String? { nil }
  #else
  func getCarrierSync() -> String? {
    let now = Date().timeIntervalSince1970
    if now - carrierCacheTime > CARRIER_CACHE_DURATION {
      cachedCarrier = knownCarrierValue(cachedCarrierObject?.carrierName)
      carrierCacheTime = now
    }
    return cachedCarrier
  }

  var carrierAllowsVOIP: Bool? {
    return cachedCarrierObject?.allowsVOIP
  }

  var carrierIsoCountryCode: String? {
    return knownCarrierValue(cachedCarrierObject?.isoCountryCode)
  }

  var mobileCountryCode: String? {
    return knownCarrierValue(cachedCarrierObject?.mobileCountryCode)
  }

  var mobileNetworkCode: String? {
    return knownCarrierValue(cachedCarrierObject?.mobileNetworkCode)
  }

  /// Since iOS 16.4, `CTCarrier` returns "--" and "65535" in place of the real values.
  private func knownCarrierValue(_ value: String?) -> String? {
    guard let value, !value.isEmpty, value != "--", value != "65535" else { return nil }
    return value
  }

  private var cachedCarrierObject: CTCarrier? {
    let networkInfo = CTTelephonyNetworkInfo()
    if let providers = networkInfo.serviceSubscriberCellularProviders {
      return providers.values.first
    }
    return nil
  }
  #endif

  var mobileNetworkOperator: String? {
    guard let mcc = mobileCountryCode, let mnc = mobileNetworkCode else { return nil }
    return mcc + mnc
  }
}
