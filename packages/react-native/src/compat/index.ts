/**
 * `react-native-device-info` (RNDI) drop-in compatibility layer.
 *
 * Exposes the public surface of `react-native-device-info@15.x` backed by this
 * package's native `DeviceInfoModule`, so an RNDI codebase compiles and runs
 * after only its import specifier is changed to
 * `@nitro-device-info/react-native/compat`.
 *
 * Three usage shapes are supported simultaneously:
 * 1. Named function exports — `import { getModel } from '.../compat'`
 * 2. Default object        — `import DeviceInfo from '.../compat'`
 * 3. Named hook exports     — `import { useBatteryLevel } from '.../compat'`
 */

import { useEffect, useState } from 'react';
import { DeviceInfoModule } from '@nitro-device-info/react-native';
import {
  useBatteryLevel,
  useBatteryLevelIsLow,
  useIsHeadphonesConnected as useIsHeadphonesConnectedCore,
  useIsWiredHeadphonesConnected as useIsWiredHeadphonesConnectedCore,
  useIsBluetoothHeadphonesConnected as useIsBluetoothHeadphonesConnectedCore,
} from '../hooks';
import { useNativeEvent } from '../hooks/useNativeEvent';
import { OS } from '../platform';
import type { PowerState as CorePowerState } from '../DeviceInfo.nitro';
import {
  asyncProp,
  syncProp,
  providersArrayToMap,
  toAsyncHookResult,
} from './transforms';
import type {
  AsyncHookResult,
  AppSetIdInfo,
  AvailableCapacityType,
  LocationProviderInfo,
  PowerState,
} from './transforms';

// RNDI's types have no `undefined`, so a missing value keeps the constant that
// existing comparisons in an app already expect on each platform.
const NO_ID = OS === 'web' ? 'unknown' : '';
const NO_MAC_ADDRESS = OS === 'android' ? 'unknown' : '02:00:00:00:00:00';
const NO_NETWORK_NAME = OS === 'android' ? '' : 'unknown';
const NO_NUMBER = OS === 'ios' ? 0 : -1;

const toPowerState = (state: CorePowerState): PowerState => ({
  ...state,
  batteryLevel: state.batteryLevel ?? -1,
});

// 1. Device identity & model

export const getUniqueId = asyncProp(() => DeviceInfoModule.uniqueId ?? NO_ID);
export const getUniqueIdSync = syncProp(() => DeviceInfoModule.uniqueId ?? NO_ID);
export const syncUniqueId = (): Promise<string> =>
  DeviceInfoModule.syncUniqueId().then((value) => value ?? NO_ID);

export const getDeviceId = (): string => DeviceInfoModule.deviceId;
export const getModel = (): string => DeviceInfoModule.model;
export const getBrand = (): string => DeviceInfoModule.brand;

export const getManufacturer = asyncProp(() => DeviceInfoModule.manufacturer);
export const getManufacturerSync = syncProp(
  () => DeviceInfoModule.manufacturer
);

export const getDeviceName = asyncProp(() => DeviceInfoModule.deviceName ?? 'unknown');
export const getDeviceNameSync = syncProp(() => DeviceInfoModule.deviceName ?? 'unknown');

export const getDeviceType = (): string => DeviceInfoModule.deviceType;
export const getDeviceTypeSync = (): string => DeviceInfoModule.deviceType;

export const getSerialNumber = asyncProp(() => DeviceInfoModule.serialNumber ?? 'unknown');
export const getSerialNumberSync = syncProp(
  () => DeviceInfoModule.serialNumber ?? 'unknown'
);

export const getAndroidId = asyncProp(() => DeviceInfoModule.androidId ?? 'unknown');
export const getAndroidIdSync = syncProp(() => DeviceInfoModule.androidId ?? 'unknown');

export const getMacAddress = (): Promise<string> =>
  DeviceInfoModule.getMacAddress().then((value) => value ?? NO_MAC_ADDRESS);
export const getMacAddressSync = (): string =>
  DeviceInfoModule.getMacAddressSync() ?? NO_MAC_ADDRESS;

/**
 * @remarks
 * Stub: this package has no Firebase Instance ID equivalent. Returns `'unknown'`,
 * matching RNDI's value when the deprecated Firebase IID path is unavailable.
 */
export const getInstanceId = asyncProp((): string => 'unknown');

/**
 * @remarks
 * Stub: see {@link getInstanceId}. Returns `'unknown'`.
 */
export const getInstanceIdSync = syncProp((): string => 'unknown');

/**
 * @remarks
 * Stub: this package has no Google Play Services App Set ID equivalent. Returns
 * `{ id: 'unknown', scope: -1 }`, identical to RNDI's value when the optional
 * Play Services App Set dependency is absent.
 */
export const getAppSetId = (): Promise<AppSetIdInfo> =>
  Promise.resolve({ id: 'unknown', scope: -1 });

// 2. OS / system

export const getSystemName = (): string => DeviceInfoModule.systemName;
export const getSystemVersion = (): string => DeviceInfoModule.systemVersion;

export const getApiLevel = asyncProp(() => DeviceInfoModule.apiLevel ?? -1);
export const getApiLevelSync = syncProp(() => DeviceInfoModule.apiLevel ?? -1);

export const getBuildId = asyncProp(() => DeviceInfoModule.buildId ?? 'unknown');
export const getBuildIdSync = syncProp(() => DeviceInfoModule.buildId ?? 'unknown');

export const getBaseOs = asyncProp(() => DeviceInfoModule.baseOs ?? '');
export const getBaseOsSync = syncProp(() => DeviceInfoModule.baseOs ?? '');

export const getBootloader = asyncProp(() => DeviceInfoModule.bootloader ?? 'unknown');
export const getBootloaderSync = syncProp(() => DeviceInfoModule.bootloader ?? 'unknown');

export const getCodename = asyncProp(() => DeviceInfoModule.codename ?? 'unknown');
export const getCodenameSync = syncProp(() => DeviceInfoModule.codename ?? 'unknown');

export const getDevice = asyncProp(() => DeviceInfoModule.device ?? 'unknown');
export const getDeviceSync = syncProp(() => DeviceInfoModule.device ?? 'unknown');

export const getDisplay = asyncProp(() => DeviceInfoModule.display ?? 'unknown');
export const getDisplaySync = syncProp(() => DeviceInfoModule.display ?? 'unknown');

export const getFingerprint = asyncProp(() => DeviceInfoModule.fingerprint ?? 'unknown');
export const getFingerprintSync = syncProp(() => DeviceInfoModule.fingerprint ?? 'unknown');

export const getHardware = asyncProp(() => DeviceInfoModule.hardware ?? 'unknown');
export const getHardwareSync = syncProp(() => DeviceInfoModule.hardware ?? 'unknown');

export const getHost = asyncProp(() => DeviceInfoModule.host ?? 'unknown');
export const getHostSync = syncProp(() => DeviceInfoModule.host ?? 'unknown');

export const getProduct = asyncProp(() => DeviceInfoModule.product ?? 'unknown');
export const getProductSync = syncProp(() => DeviceInfoModule.product ?? 'unknown');

export const getTags = asyncProp(() => DeviceInfoModule.tags ?? 'unknown');
export const getTagsSync = syncProp(() => DeviceInfoModule.tags ?? 'unknown');

export const getType = asyncProp(() => DeviceInfoModule.type ?? 'unknown');
export const getTypeSync = syncProp(() => DeviceInfoModule.type ?? 'unknown');

export const getIncremental = asyncProp(() => DeviceInfoModule.incremental ?? 'unknown');
export const getIncrementalSync = syncProp(() => DeviceInfoModule.incremental ?? 'unknown');

export const getSecurityPatch = asyncProp(() => DeviceInfoModule.securityPatch ?? 'unknown');
export const getSecurityPatchSync = syncProp(
  () => DeviceInfoModule.securityPatch ?? 'unknown'
);

export const getPreviewSdkInt = asyncProp(() => DeviceInfoModule.previewSdkInt ?? 0);
export const getPreviewSdkIntSync = syncProp(
  () => DeviceInfoModule.previewSdkInt ?? 0
);

export const getHostNames = asyncProp((): string[] => []);
export const getHostNamesSync = syncProp((): string[] => []);

// 3. App metadata

export const getVersion = (): string => DeviceInfoModule.version;
export const getBuildNumber = (): string => DeviceInfoModule.buildNumber;
export const getBundleId = (): string => DeviceInfoModule.bundleId;
export const getApplicationName = (): string =>
  DeviceInfoModule.applicationName;
export const getReadableVersion = (): string =>
  DeviceInfoModule.readableVersion;

export const getInstallerPackageName = asyncProp(
  () => DeviceInfoModule.installerPackageName ?? 'unknown'
);
export const getInstallerPackageNameSync = syncProp(
  () => DeviceInfoModule.installerPackageName ?? 'unknown'
);

export const getInstallReferrer = (): Promise<string> =>
  DeviceInfoModule.getInstallReferrer().then((value) => value ?? 'unknown');

/**
 * @remarks
 * The install referrer is only available asynchronously on this package (Play
 * Services API). The sync variant returns `'unknown'`; use {@link getInstallReferrer}
 * for the real value.
 */
export const getInstallReferrerSync = syncProp((): string => 'unknown');

export const getFirstInstallTime = (): Promise<number> =>
  DeviceInfoModule.getFirstInstallTime().then((value) => value ?? NO_NUMBER);
export const getFirstInstallTimeSync = syncProp(
  () => DeviceInfoModule.firstInstallTimeSync ?? NO_NUMBER
);

export const getLastUpdateTime = (): Promise<number> =>
  DeviceInfoModule.getLastUpdateTime().then((value) => value ?? NO_NUMBER);
export const getLastUpdateTimeSync = syncProp(
  () => DeviceInfoModule.lastUpdateTimeSync ?? -1
);

/**
 * On iOS, use only to calculate absolute app-event timestamps (`8FFB.1`).
 * Do not display, collect, or transmit the raw boot timestamp as device information.
 */
export const getStartupTime = asyncProp(() => DeviceInfoModule.startupTime);
/** See {@link getStartupTime} for the iOS usage restriction. */
export const getStartupTimeSync = syncProp(() => DeviceInfoModule.startupTime);

// 4. Capabilities & flags

export const isEmulator = asyncProp(() => DeviceInfoModule.isEmulator);
export const isEmulatorSync = syncProp(() => DeviceInfoModule.isEmulator);

export const isTablet = (): boolean => DeviceInfoModule.isTablet;
export const isLowRamDevice = (): boolean => DeviceInfoModule.isLowRamDevice;
export const isDisplayZoomed = (): boolean => DeviceInfoModule.isDisplayZoomed;

export const isPinOrFingerprintSet = asyncProp(
  () => DeviceInfoModule.isPinOrFingerprintSet
);
export const isPinOrFingerprintSetSync = syncProp(
  () => DeviceInfoModule.isPinOrFingerprintSet
);

export const isCameraPresent = asyncProp(
  () => DeviceInfoModule.isCameraPresent
);
export const isCameraPresentSync = syncProp(
  () => DeviceInfoModule.isCameraPresent
);

export const hasNotch = (): boolean => DeviceInfoModule.getHasNotch() ?? false;
export const hasDynamicIsland = (): boolean =>
  DeviceInfoModule.getHasDynamicIsland();

export const hasGms = asyncProp(() => DeviceInfoModule.getHasGms());
export const hasGmsSync = syncProp(() => DeviceInfoModule.getHasGms());

export const hasHms = asyncProp(() => DeviceInfoModule.getHasHms());
export const hasHmsSync = syncProp(() => DeviceInfoModule.getHasHms());

export const hasSystemFeature = (feature: string): Promise<boolean> =>
  Promise.resolve(DeviceInfoModule.hasSystemFeature(feature));
export const hasSystemFeatureSync = (feature: string): boolean =>
  DeviceInfoModule.hasSystemFeature(feature);

export const getSystemAvailableFeatures = asyncProp(
  () => DeviceInfoModule.systemAvailableFeatures
);
export const getSystemAvailableFeaturesSync = syncProp(
  () => DeviceInfoModule.systemAvailableFeatures
);

export const getSupportedMediaTypeList = asyncProp(
  () => DeviceInfoModule.supportedMediaTypeList
);
export const getSupportedMediaTypeListSync = syncProp(
  () => DeviceInfoModule.supportedMediaTypeList
);

export const isLandscape = asyncProp(() => DeviceInfoModule.getIsLandscape());
export const isLandscapeSync = syncProp(() =>
  DeviceInfoModule.getIsLandscape()
);

export const isTabletMode = asyncProp((): boolean => false);

export const isMouseConnected = asyncProp((): boolean => false);
export const isMouseConnectedSync = syncProp((): boolean => false);

export const isKeyboardConnected = asyncProp((): boolean => false);
export const isKeyboardConnectedSync = syncProp((): boolean => false);

// 5. CPU / ABIs

export const supportedAbis = asyncProp(() => DeviceInfoModule.supportedAbis);
export const supportedAbisSync = syncProp(
  () => DeviceInfoModule.supportedAbis
);

export const supported32BitAbis = asyncProp(
  () => DeviceInfoModule.supported32BitAbis
);
export const supported32BitAbisSync = syncProp(
  () => DeviceInfoModule.supported32BitAbis
);

export const supported64BitAbis = asyncProp(
  () => DeviceInfoModule.supported64BitAbis
);
export const supported64BitAbisSync = syncProp(
  () => DeviceInfoModule.supported64BitAbis
);

// 6. Memory & storage

export const getTotalMemory = asyncProp(() => DeviceInfoModule.totalMemory);
export const getTotalMemorySync = syncProp(() => DeviceInfoModule.totalMemory);

export const getUsedMemory = asyncProp(() => DeviceInfoModule.getUsedMemory() ?? NO_NUMBER);
export const getUsedMemorySync = syncProp(() =>
  DeviceInfoModule.getUsedMemory() ?? NO_NUMBER
);

export const getMaxMemory = asyncProp(() => DeviceInfoModule.maxMemory ?? -1);
export const getMaxMemorySync = syncProp(() => DeviceInfoModule.maxMemory ?? -1);

export const getTotalDiskCapacity = asyncProp(
  () => DeviceInfoModule.totalDiskCapacity ?? NO_NUMBER
);
export const getTotalDiskCapacitySync = syncProp(
  () => DeviceInfoModule.totalDiskCapacity ?? NO_NUMBER
);

export const getTotalDiskCapacityOld = asyncProp(
  () => DeviceInfoModule.totalDiskCapacityOld ?? NO_NUMBER
);
export const getTotalDiskCapacityOldSync = syncProp(
  () => DeviceInfoModule.totalDiskCapacityOld ?? NO_NUMBER
);

/**
 * @remarks
 * The `storageType` argument is accepted for RNDI signature parity but ignored;
 * this package has no per-bucket (iOS) storage query.
 */
export const getFreeDiskStorage = (
  _storageType?: AvailableCapacityType
): Promise<number> => Promise.resolve(DeviceInfoModule.getFreeDiskStorage() ?? NO_NUMBER);

/**
 * @remarks
 * See {@link getFreeDiskStorage}: `storageType` is accepted and ignored.
 */
export const getFreeDiskStorageSync = (
  _storageType?: AvailableCapacityType
): number => DeviceInfoModule.getFreeDiskStorage() ?? NO_NUMBER;

export const getFreeDiskStorageOld = asyncProp(() =>
  DeviceInfoModule.getFreeDiskStorageOld() ?? NO_NUMBER
);
export const getFreeDiskStorageOldSync = syncProp(() =>
  DeviceInfoModule.getFreeDiskStorageOld() ?? NO_NUMBER
);

// 7. Battery & power

export const getBatteryLevel = asyncProp(() =>
  DeviceInfoModule.getBatteryLevel() ?? -1
);
export const getBatteryLevelSync = syncProp(() =>
  DeviceInfoModule.getBatteryLevel() ?? -1
);

export const getPowerState = asyncProp(
  (): Partial<PowerState> => toPowerState(DeviceInfoModule.getPowerState())
);
export const getPowerStateSync = syncProp(
  (): Partial<PowerState> => toPowerState(DeviceInfoModule.getPowerState())
);

export const isBatteryCharging = asyncProp(() =>
  DeviceInfoModule.getIsBatteryCharging()
);
export const isBatteryChargingSync = syncProp(() =>
  DeviceInfoModule.getIsBatteryCharging()
);

export const isLowBatteryLevel = (level: number): boolean =>
  DeviceInfoModule.isLowBatteryLevel(level);

// 8. Network & carrier

export const getIpAddress = (): Promise<string> =>
  DeviceInfoModule.getIpAddress().then((value) => value ?? NO_NETWORK_NAME);
export const getIpAddressSync = (): string =>
  DeviceInfoModule.getIpAddressSync() ?? 'unknown';

export const getCarrier = (): Promise<string> => DeviceInfoModule.getCarrier().then((value) => value ?? NO_NETWORK_NAME);
export const getCarrierSync = (): string => DeviceInfoModule.getCarrierSync() ?? NO_NETWORK_NAME;

export const isAirplaneMode = asyncProp(() =>
  DeviceInfoModule.getIsAirplaneMode() ?? false
);
export const isAirplaneModeSync = syncProp(() =>
  DeviceInfoModule.getIsAirplaneMode() ?? false
);

export const getUserAgent = (): Promise<string> =>
  DeviceInfoModule.getUserAgent().then((value) => value ?? 'unknown');

/**
 * @remarks
 * The user agent is only available asynchronously on this package (iOS WebView
 * init). The sync variant returns `''`; use {@link getUserAgent} for the real value.
 */
export const getUserAgentSync = syncProp((): string => '');

// 9. Audio accessories

export const isHeadphonesConnected = (): Promise<boolean> =>
  DeviceInfoModule.isHeadphonesConnected();
export const isHeadphonesConnectedSync = syncProp(() =>
  DeviceInfoModule.getIsHeadphonesConnected()
);

export const isWiredHeadphonesConnected = asyncProp(() =>
  DeviceInfoModule.getIsWiredHeadphonesConnected()
);
export const isWiredHeadphonesConnectedSync = syncProp(() =>
  DeviceInfoModule.getIsWiredHeadphonesConnected()
);

export const isBluetoothHeadphonesConnected = asyncProp(() =>
  DeviceInfoModule.getIsBluetoothHeadphonesConnected()
);
export const isBluetoothHeadphonesConnectedSync = syncProp(() =>
  DeviceInfoModule.getIsBluetoothHeadphonesConnected()
);

// 10. Location & display

export const isLocationEnabled = (): Promise<boolean> =>
  DeviceInfoModule.isLocationEnabled();
export const isLocationEnabledSync = syncProp(() =>
  DeviceInfoModule.getIsLocationEnabled()
);

export const getAvailableLocationProviders = (): Promise<LocationProviderInfo> =>
  Promise.resolve(
    providersArrayToMap(DeviceInfoModule.getAvailableLocationProviders())
  );
export const getAvailableLocationProvidersSync = (): LocationProviderInfo =>
  providersArrayToMap(DeviceInfoModule.getAvailableLocationProviders());

export const getFontScale = asyncProp(() => DeviceInfoModule.getFontScale());
export const getFontScaleSync = syncProp(() =>
  DeviceInfoModule.getFontScale()
);

export const getBrightness = asyncProp(() => DeviceInfoModule.getBrightness() ?? -1);
export const getBrightnessSync = syncProp(() =>
  DeviceInfoModule.getBrightness() ?? -1
);

// 11. iOS-specific

export const getDeviceToken = (): Promise<string> =>
  DeviceInfoModule.getDeviceToken();

// 12. Hooks

export {
  useBatteryLevel,
  useBatteryLevelIsLow,
};

/** Unlike the core hook, `batteryLevel` is `-1` when unavailable, as in RNDI. */
export function usePowerState(): Partial<PowerState> {
  return useNativeEvent<Partial<PowerState>>(
    {},
    getPowerStateSync,
    (onChange) =>
      DeviceInfoModule.addPowerStateListener((state) =>
        onChange(toPowerState(state))
      )
  );
}

/** Unlike the core hook, the value is `-1` when unavailable, as in RNDI. */
export function useBrightness(): number | null {
  return useNativeEvent<number | null>(null, getBrightnessSync, (onChange) =>
    DeviceInfoModule.addBrightnessListener(onChange)
  );
}

/**
 * RNDI returns `AsyncHookResult<boolean>`; the core hook returns a bare boolean.
 */
export function useIsHeadphonesConnected(): AsyncHookResult<boolean> {
  return toAsyncHookResult(useIsHeadphonesConnectedCore());
}

/**
 * RNDI returns `AsyncHookResult<boolean>`; the core hook returns a bare boolean.
 */
export function useIsWiredHeadphonesConnected(): AsyncHookResult<boolean> {
  return toAsyncHookResult(useIsWiredHeadphonesConnectedCore());
}

/**
 * RNDI returns `AsyncHookResult<boolean>`; the core hook returns a bare boolean.
 */
export function useIsBluetoothHeadphonesConnected(): AsyncHookResult<boolean> {
  return toAsyncHookResult(useIsBluetoothHeadphonesConnectedCore());
}

/**
 * Built in JS over `DeviceInfoModule.getFirstInstallTime()` (no core hook exists).
 */
export function useFirstInstallTime(): AsyncHookResult<number> {
  const [state, setState] = useState<AsyncHookResult<number>>({
    loading: true,
    result: -1,
  });

  useEffect(() => {
    let mounted = true;
    getFirstInstallTime()
      .then(result => {
        if (mounted) {
          setState({ loading: false, result });
        }
      })
      .catch(() => {
        if (mounted) {
          setState({ loading: false, result: -1 });
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  return state;
}

/**
 * Built in JS over `DeviceInfoModule.deviceName` (no core hook exists).
 */
export function useDeviceName(): AsyncHookResult<string> {
  const [state, setState] = useState<AsyncHookResult<string>>({
    loading: true,
    result: 'unknown',
  });

  useEffect(() => {
    setState({ loading: false, result: getDeviceNameSync() });
  }, []);

  return state;
}

/**
 * Built in JS over `DeviceInfoModule.hasSystemFeature()` (no core hook exists).
 */
export function useHasSystemFeature(
  feature: string
): AsyncHookResult<boolean> {
  const [state, setState] = useState<AsyncHookResult<boolean>>({
    loading: true,
    result: false,
  });

  useEffect(() => {
    setState({
      loading: false,
      result: DeviceInfoModule.hasSystemFeature(feature),
    });
  }, [feature]);

  return state;
}

/**
 * Built in JS over `DeviceInfoModule.isEmulator` (no core hook exists).
 */
export function useIsEmulator(): AsyncHookResult<boolean> {
  const [state, setState] = useState<AsyncHookResult<boolean>>({
    loading: true,
    result: false,
  });

  useEffect(() => {
    setState({ loading: false, result: DeviceInfoModule.isEmulator });
  }, []);

  return state;
}

/**
 * Built in JS over `DeviceInfoModule.manufacturer` (no core hook exists).
 */
export function useManufacturer(): AsyncHookResult<string> {
  const [state, setState] = useState<AsyncHookResult<string>>({
    loading: true,
    result: 'unknown',
  });

  useEffect(() => {
    setState({ loading: false, result: DeviceInfoModule.manufacturer });
  }, []);

  return state;
}

/**
 * Aggregate object matching RNDI's default `DeviceInfo` export. Every named
 * function plus every hook is reachable as a method, e.g. `DeviceInfo.getModel()`.
 */
const DeviceInfo = {
  getUniqueId,
  getUniqueIdSync,
  syncUniqueId,
  getDeviceId,
  getModel,
  getBrand,
  getManufacturer,
  getManufacturerSync,
  getDeviceName,
  getDeviceNameSync,
  getDeviceType,
  getDeviceTypeSync,
  getSerialNumber,
  getSerialNumberSync,
  getAndroidId,
  getAndroidIdSync,
  getMacAddress,
  getMacAddressSync,
  getInstanceId,
  getInstanceIdSync,
  getAppSetId,
  getSystemName,
  getSystemVersion,
  getApiLevel,
  getApiLevelSync,
  getBuildId,
  getBuildIdSync,
  getBaseOs,
  getBaseOsSync,
  getBootloader,
  getBootloaderSync,
  getCodename,
  getCodenameSync,
  getDevice,
  getDeviceSync,
  getDisplay,
  getDisplaySync,
  getFingerprint,
  getFingerprintSync,
  getHardware,
  getHardwareSync,
  getHost,
  getHostSync,
  getProduct,
  getProductSync,
  getTags,
  getTagsSync,
  getType,
  getTypeSync,
  getIncremental,
  getIncrementalSync,
  getSecurityPatch,
  getSecurityPatchSync,
  getPreviewSdkInt,
  getPreviewSdkIntSync,
  getHostNames,
  getHostNamesSync,
  getVersion,
  getBuildNumber,
  getBundleId,
  getApplicationName,
  getReadableVersion,
  getInstallerPackageName,
  getInstallerPackageNameSync,
  getInstallReferrer,
  getInstallReferrerSync,
  getFirstInstallTime,
  getFirstInstallTimeSync,
  getLastUpdateTime,
  getLastUpdateTimeSync,
  getStartupTime,
  getStartupTimeSync,
  isEmulator,
  isEmulatorSync,
  isTablet,
  isLowRamDevice,
  isDisplayZoomed,
  isPinOrFingerprintSet,
  isPinOrFingerprintSetSync,
  isCameraPresent,
  isCameraPresentSync,
  hasNotch,
  hasDynamicIsland,
  hasGms,
  hasGmsSync,
  hasHms,
  hasHmsSync,
  hasSystemFeature,
  hasSystemFeatureSync,
  getSystemAvailableFeatures,
  getSystemAvailableFeaturesSync,
  getSupportedMediaTypeList,
  getSupportedMediaTypeListSync,
  isLandscape,
  isLandscapeSync,
  isTabletMode,
  isMouseConnected,
  isMouseConnectedSync,
  isKeyboardConnected,
  isKeyboardConnectedSync,
  supportedAbis,
  supportedAbisSync,
  supported32BitAbis,
  supported32BitAbisSync,
  supported64BitAbis,
  supported64BitAbisSync,
  getTotalMemory,
  getTotalMemorySync,
  getUsedMemory,
  getUsedMemorySync,
  getMaxMemory,
  getMaxMemorySync,
  getTotalDiskCapacity,
  getTotalDiskCapacitySync,
  getTotalDiskCapacityOld,
  getTotalDiskCapacityOldSync,
  getFreeDiskStorage,
  getFreeDiskStorageSync,
  getFreeDiskStorageOld,
  getFreeDiskStorageOldSync,
  getBatteryLevel,
  getBatteryLevelSync,
  getPowerState,
  getPowerStateSync,
  isBatteryCharging,
  isBatteryChargingSync,
  isLowBatteryLevel,
  getIpAddress,
  getIpAddressSync,
  getCarrier,
  getCarrierSync,
  isAirplaneMode,
  isAirplaneModeSync,
  getUserAgent,
  getUserAgentSync,
  isHeadphonesConnected,
  isHeadphonesConnectedSync,
  isWiredHeadphonesConnected,
  isWiredHeadphonesConnectedSync,
  isBluetoothHeadphonesConnected,
  isBluetoothHeadphonesConnectedSync,
  isLocationEnabled,
  isLocationEnabledSync,
  getAvailableLocationProviders,
  getAvailableLocationProvidersSync,
  getFontScale,
  getFontScaleSync,
  getBrightness,
  getBrightnessSync,
  getDeviceToken,
  // Hooks (RNDI re-exposes these as methods on the default object)
  useBatteryLevel,
  useBatteryLevelIsLow,
  usePowerState,
  useBrightness,
  useIsHeadphonesConnected,
  useIsWiredHeadphonesConnected,
  useIsBluetoothHeadphonesConnected,
  useFirstInstallTime,
  useDeviceName,
  useHasSystemFeature,
  useIsEmulator,
  useManufacturer,
};

export type {
  AsyncHookResult,
  AppSetIdInfo,
  AvailableCapacityType,
  LocationProviderInfo,
  PowerState,
};

/**
 * Named alias of the aggregate object. RNDI exports `DeviceInfo` both as the
 * default and as a named const, so `import { DeviceInfo } from '.../compat'`
 * also resolves.
 */
export { DeviceInfo };

export default DeviceInfo;
