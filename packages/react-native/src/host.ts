import type { DeviceInfo } from './DeviceInfo.nitro';

/**
 * Nitro throws at import when its native bindings are missing, as in server rendering.
 * Load it with the first HybridObject so that importing this package is always safe.
 */
export function createHybridDeviceInfo(): DeviceInfo {
  // Installs the Nitro runtime; the generated module needs it.
  require('react-native-nitro-modules');
  const nitro =
    require('./DeviceInfo.nitro') as typeof import('./DeviceInfo.nitro');
  return new nitro.DeviceInfo();
}
