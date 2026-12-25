import { DeviceInfo } from './DeviceInfo.nitro';

/** NitroUI installs the Nitro runtime before it loads JavaScript. */
export function createHybridDeviceInfo(): DeviceInfo {
  return new DeviceInfo();
}
