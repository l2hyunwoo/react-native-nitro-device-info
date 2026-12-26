import Foundation
import os.log

extension DeviceInfo {

  // MARK: - System Resources

  public var totalMemory: Double {
    return Double(ProcessInfo.processInfo.physicalMemory)
  }

  public func getUsedMemory() -> Double {
    return physFootprint() ?? 0.0
  }

  /// The app's jetsam limit: current footprint plus the headroom left before termination.
  /// `os_proc_available_memory()` returns 0 when no limit applies (e.g. the Simulator) or the app exceeds its limit.
  var maxMemory: Double {
    let available = os_proc_available_memory()
    guard available > 0, let footprint = physFootprint() else { return -1 }
    return footprint + Double(available)
  }

  func getAvailableMemory() -> Double {
    let available = os_proc_available_memory()
    return available > 0 ? Double(available) : -1
  }

  func getThermalState() -> ThermalState {
    switch ProcessInfo.processInfo.thermalState {
    case .nominal:
      return .nominal
    case .fair:
      return .fair
    case .serious:
      return .serious
    case .critical:
      return .critical
    @unknown default:
      return .unknown
    }
  }

  func getThermalHeadroom(forecastSeconds: Double) -> Double {
    return -1
  }

  /// `phys_footprint` is the value jetsam and Xcode's memory gauge use; `resident_size` excludes compressed memory.
  private func physFootprint() -> Double? {
    var info = task_vm_info_data_t()
    var count = mach_msg_type_number_t(MemoryLayout<task_vm_info_data_t>.size / MemoryLayout<integer_t>.size)

    let kerr: kern_return_t = withUnsafeMutablePointer(to: &info) {
      $0.withMemoryRebound(to: integer_t.self, capacity: Int(count)) {
        task_info(mach_task_self_, task_flavor_t(TASK_VM_INFO), $0, &count)
      }
    }

    return kerr == KERN_SUCCESS ? Double(info.phys_footprint) : nil
  }

  public var totalDiskCapacity: Double {
    do {
      let systemAttributes = try FileManager.default.attributesOfFileSystem(forPath: NSHomeDirectory())
      let space = (systemAttributes[.systemSize] as? NSNumber)?.doubleValue ?? 0
      return space
    } catch {
      os_log(.error, log: logger, "Failed to get total disk capacity: %{public}@", error.localizedDescription)
      return 0.0
    }
  }

  public func getFreeDiskStorage() -> Double {
    do {
      let systemAttributes = try FileManager.default.attributesOfFileSystem(forPath: NSHomeDirectory())
      let freeSpace = (systemAttributes[.systemFreeSize] as? NSNumber)?.doubleValue ?? 0
      return freeSpace
    } catch {
      os_log(.error, log: logger, "Failed to get free disk storage: %{public}@", error.localizedDescription)
      return 0.0
    }
  }

  /// iOS supports this clock only for app-event timing (35F9.1 / 8FFB.1).
  func getUptime() -> Double {
    return ProcessInfo.processInfo.systemUptime * 1000
  }

  /// iOS supports this time base only for absolute app-event timestamps (8FFB.1).
  var startupTime: Double {
    let uptime = ProcessInfo.processInfo.systemUptime
    let bootTime = Date().timeIntervalSince1970 - uptime
    return bootTime * 1000
  }

  // MARK: - Legacy Compatibility

  var totalDiskCapacityOld: Double {
    return totalDiskCapacity
  }

  func getFreeDiskStorageOld() -> Double {
    return getFreeDiskStorage()
  }
}
