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

  public func getIpAddress() throws -> Promise<String> {
    return Promise.async {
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

      return ipv4Address ?? ipv6Address ?? "unknown"
    }
  }

  func getIpAddressSync() -> String {
    let now = Date().timeIntervalSince1970
    if now - ipAddressCacheTime > IP_CACHE_DURATION {
      cachedIpAddress = queryIpAddressInternal()
      ipAddressCacheTime = now
    }
    return cachedIpAddress
  }

  /// Get MAC address (hardcoded on iOS 7+ due to privacy restrictions)
  public func getMacAddress() throws -> Promise<String> {
    // Immediate value: resolved avoids the Promise.async Task-schedule delay
    // that can race a pending C++ Promise to destruction.
    return Promise.resolved(withResult: getMacAddressSync())
  }

  /// Get MAC address (hardcoded on iOS 7+ due to privacy restrictions)
  func getMacAddressSync() -> String {
    return "02:00:00:00:00:00"
  }

  #if os(tvOS)
  // tvOS has no WebKit.
  func getUserAgent() throws -> Promise<String> {
    return Promise.resolved(withResult: "unknown")
  }

  func getWebViewVersion() -> String {
    return "unknown"
  }
  #else
  func getUserAgent() throws -> Promise<String> {
    return Promise.async { [weak self] in
      if let cached = self?.cachedUserAgent {
        return cached
      }

      return await withCheckedContinuation { (continuation: CheckedContinuation<String, Never>) in
        DispatchQueue.main.async { [weak self] in
          let webView = WKWebView()
          webView.evaluateJavaScript("navigator.userAgent") { result, error in
            if let userAgent = result as? String {
              self?.cachedUserAgent = userAgent
              continuation.resume(returning: userAgent)
            } else {
              continuation.resume(returning: "unknown")
            }
          }
        }
      }
    }
  }

  /// The user agent has a frozen WebKit version, so read the one of the framework.
  func getWebViewVersion() -> String {
    return Bundle(for: WKWebView.self).object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "unknown"
  }
  #endif

  func getIsAirplaneMode() -> Bool {
    return false
  }

  private func queryIpAddressInternal() -> String {
    var ipv4Address: String?
    var ipv6Address: String?
    var ifaddr: UnsafeMutablePointer<ifaddrs>?

    guard getifaddrs(&ifaddr) == 0 else { return "unknown" }
    guard let firstAddr = ifaddr else { return "unknown" }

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

    return ipv4Address ?? ipv6Address ?? "unknown"
  }

  // MARK: - Carrier Information

  public func getCarrier() throws -> Promise<String> {
    // Delegate to the sync query (5s cache) so async matches sync and Android's
    // real carrier name; resolved avoids the Promise.async Task-schedule delay
    // that can race a pending C++ Promise to destruction.
    return Promise.resolved(withResult: getCarrierSync())
  }

  #if os(tvOS)
  // tvOS has no CoreTelephony, so these are the values of an iPhone without a SIM.
  func getCarrierSync() -> String { "unknown" }

  var carrierAllowsVOIP: Bool { true }

  var carrierIsoCountryCode: String { "" }

  var mobileCountryCode: String { "" }

  var mobileNetworkCode: String { "" }
  #else
  func getCarrierSync() -> String {
    let now = Date().timeIntervalSince1970
    if now - carrierCacheTime > CARRIER_CACHE_DURATION {
      let networkInfo = CTTelephonyNetworkInfo()
      if let providers = networkInfo.serviceSubscriberCellularProviders,
         let carrier = providers.values.first {
        cachedCarrier = carrier.carrierName ?? "unknown"
      } else {
        cachedCarrier = "unknown"
      }
      carrierCacheTime = now
    }
    return cachedCarrier
  }

  var carrierAllowsVOIP: Bool {
    return cachedCarrierObject?.allowsVOIP ?? true
  }

  var carrierIsoCountryCode: String {
    return cachedCarrierObject?.isoCountryCode ?? ""
  }

  var mobileCountryCode: String {
    return cachedCarrierObject?.mobileCountryCode ?? ""
  }

  var mobileNetworkCode: String {
    return cachedCarrierObject?.mobileNetworkCode ?? ""
  }

  private var cachedCarrierObject: CTCarrier? {
    let networkInfo = CTTelephonyNetworkInfo()
    if let providers = networkInfo.serviceSubscriberCellularProviders {
      return providers.values.first
    }
    return nil
  }
  #endif

  var mobileNetworkOperator: String {
    let mcc = mobileCountryCode
    let mnc = mobileNetworkCode
    if mcc.isEmpty && mnc.isEmpty {
      return ""
    }
    return mcc + mnc
  }
}
