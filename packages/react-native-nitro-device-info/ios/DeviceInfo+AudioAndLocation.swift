import AVFoundation
import CoreLocation
import Foundation
import NitroModules

extension DeviceInfo {

  // MARK: - Audio Accessories

  public func isHeadphonesConnected() throws -> Promise<Bool> {
    // Delegate to the sync AVAudioSession query so async matches sync (was
    // hardcoded false); resolved avoids the Promise.async Task-schedule delay
    // that can race a pending C++ Promise to destruction.
    return Promise.resolved(withResult: getIsHeadphonesConnected())
  }

  func getIsHeadphonesConnected() -> Bool {
    return getIsWiredHeadphonesConnected() || getIsBluetoothHeadphonesConnected()
  }

  func getIsWiredHeadphonesConnected() -> Bool {
    let route = AVAudioSession.sharedInstance().currentRoute
    return route.outputs.contains { output in
      output.portType == .headphones
    }
  }

  func getIsBluetoothHeadphonesConnected() -> Bool {
    let route = AVAudioSession.sharedInstance().currentRoute
    return route.outputs.contains { output in
      output.portType == .bluetoothA2DP ||
      output.portType == .bluetoothHFP ||
      output.portType == .bluetoothLE
    }
  }

  // MARK: - Location Services

  public func isLocationEnabled() throws -> Promise<Bool> {
    // Stays on Promise.async (not resolved): CLLocationManager
    // .locationServicesEnabled() can block and warns when called on the main
    // thread, so it runs in the Task rather than synchronously on the caller.
    // The sync logic is reused (was hardcoded false) so async matches sync.
    return Promise.async { [weak self] in
      self?.getIsLocationEnabled() ?? false
    }
  }

  func getIsLocationEnabled() -> Bool {
    return CLLocationManager.locationServicesEnabled()
  }

  func getAvailableLocationProviders() -> [String] {
    let enabled = CLLocationManager.locationServicesEnabled()
    if enabled {
      #if os(tvOS)
        return ["network"]
      #else
        return ["gps", "network"]
      #endif
    } else {
      return []
    }
  }
}
