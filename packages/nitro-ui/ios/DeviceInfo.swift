import AVFoundation
import Foundation
import NitroModules
import UIKit
import os.log

final class DeviceInfo: HybridDeviceInfoSpec {

  // MARK: - Event Sources

  lazy var powerEvents = EventSource<PowerState>(
    read: { [weak self] in self?.getPowerState() },
    observe: observeNotifications(
      UIDevice.batteryLevelDidChangeNotification,
      UIDevice.batteryStateDidChangeNotification,
      .NSProcessInfoPowerStateDidChange
    )
  )

  lazy var chargingStateEvents = EventSource<ChargingState>(
    read: { [weak self] in self?.getChargingState() },
    observe: observeNotifications(UIDevice.batteryStateDidChangeNotification)
  )

  lazy var lowPowerModeEvents = EventSource(
    read: { ProcessInfo.processInfo.isLowPowerModeEnabled },
    observe: observeNotifications(.NSProcessInfoPowerStateDidChange)
  )

  lazy var headphonesEvents = EventSource<HeadphonesState>(
    read: { [weak self] in
      self.map {
        HeadphonesState(
          wired: $0.getIsWiredHeadphonesConnected(),
          bluetooth: $0.getIsBluetoothHeadphonesConnected()
        )
      }
    },
    observe: observeNotifications(AVAudioSession.routeChangeNotification)
  )

  lazy var brightnessEvents = EventSource<Double>(
    read: { [weak self] in self?.getBrightness() },
    observe: observeNotifications(UIScreen.brightnessDidChangeNotification)
  )

  lazy var locationEnabledEvents = EventSource(
    readMayBlock: true,
    read: { [weak self] in self?.getIsLocationEnabled() },
    observe: observeLocationServices()
  )

  lazy var thermalStateEvents = EventSource(
    read: { [weak self] in self?.getThermalState() },
    observe: observeThermalState()
  )

  /// A request, not a state: every warning is reported, so no two values count as equal.
  lazy var memoryPressureEvents = EventSource<MemoryPressureLevel>(
    read: { .critical },
    isEqual: { _, _ in false },
    observe: observeNotifications(UIApplication.didReceiveMemoryWarningNotification)
  )

  private let foldPostureObserver = FoldPostureObserver()

  lazy var foldPostureEvents = EventSource(
    read: { [foldPostureObserver] in foldPostureObserver.posture },
    observe: { [foldPostureObserver] in foldPostureObserver.observe($0) }
  )

  // MARK: - Private Properties & Caches

  lazy var cachedDeviceModelIdentifier: String = {
    return getDeviceModelIdentifier()
  }()

  /// Enable battery monitoring once and keep it enabled
  let batteryMonitoringInitializer: Void = {
    UIDevice.current.isBatteryMonitoringEnabled = true
  }()

  let logger = OSLog(subsystem: "com.nitro.deviceinfo", category: "DeviceInfo")

  var cachedUserAgent: String?
  var cachedIpAddress: String?
  var ipAddressCacheTime: TimeInterval = 0
  var cachedCarrier: String?
  var carrierCacheTime: TimeInterval = 0
  let IP_CACHE_DURATION: TimeInterval = 5.0
  let CARRIER_CACHE_DURATION: TimeInterval = 5.0

  lazy var cachedFirstInstallTime: Double? = {
    if let documentsURL = FileManager.default.urls(
      for: .documentDirectory,
      in: .userDomainMask
    ).first {
      do {
        let attributes = try FileManager.default.attributesOfItem(
          atPath: documentsURL.path
        )
        if let creationDate = attributes[.creationDate] as? Date {
          return creationDate.timeIntervalSince1970 * 1000
        }
      } catch {
      }
    }
    return nil
  }()

  lazy var cachedDeviceYearClass: Double = {
    let totalRam = Double(ProcessInfo.processInfo.physicalMemory)
    let MB: Double = 1024 * 1024

    if totalRam <= 512 * MB {
      return 2010 // iPhone 4 and earlier
    } else if totalRam <= 1024 * MB {
      return 2012 // iPhone 5, 5c
    } else if totalRam <= 2048 * MB {
      return 2014 // iPhone 6, 6s
    } else if totalRam <= 3072 * MB {
      return 2016 // iPhone 7, 8
    } else if totalRam <= 4096 * MB {
      return 2018 // iPhone XS, 11
    } else if totalRam <= 6144 * MB {
      return 2020 // iPhone 12, 13
    } else if totalRam <= 8192 * MB {
      return 2022 // iPhone 14 Pro, 15 Pro
    } else {
      return 2024 // 8GB+ (iPhone 16 Pro, future devices)
    }
  }()
}
