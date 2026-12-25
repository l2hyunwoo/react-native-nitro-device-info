/**
 * `expo-device` and `expo-application` drop-in compatibility layer.
 *
 * The two packages share no export name, so one module covers both:
 *
 * - `import * as Device from 'react-native-nitro-device-info/compat/expo'`
 * - `import * as Application from 'react-native-nitro-device-info/compat/expo'`
 *
 * Unavailable values are `null`, as in Expo, not the core sentinels.
 */

import { DeviceInfoModule as publicModule } from 'react-native-nitro-device-info';
import { quiet } from '../deprecations';
import type { NitroDeviceType } from '../DeviceInfo.nitro';
import { OS } from '../platform';

const DeviceInfoModule = quiet(publicModule);
const isAndroid = OS === 'android';
const isIOS = OS === 'ios';
const isNative = isAndroid || isIOS;

/**
 * Expo exports constants, so they are read at import. Server rendering can load
 * this module without Nitro's bindings; only there is a failed read `null`.
 */
function constant<T>(read: () => T): T | null {
  try {
    return known(read());
  } catch (error) {
    if (isNative) throw error;
    return null;
  }
}

/** Convert a core sentinel to Expo's `null`. */
function known<T>(value: T): T | null {
  return value === 'unknown' || value === '' || value === -1 ? null : value;
}

function codedError(code: string, message: string): Error {
  return Object.assign(new Error(message), { code });
}

function unavailable(moduleName: string, name: string): Error {
  return codedError(
    'ERR_UNAVAILABLE',
    `The method or property ${moduleName}.${name} is not available on ${OS}.`
  );
}

// 1. expo-device

export enum DeviceType {
  UNKNOWN = 0,
  PHONE = 1,
  TABLET = 2,
  DESKTOP = 3,
  TV = 4,
}

const DEVICE_TYPES: Record<NitroDeviceType, DeviceType> = {
  Handset: DeviceType.PHONE,
  Tablet: DeviceType.TABLET,
  Tv: DeviceType.TV,
  Desktop: DeviceType.DESKTOP,
  GamingConsole: DeviceType.UNKNOWN,
  unknown: DeviceType.UNKNOWN,
};

function readDeviceType(): DeviceType {
  // Fire TV does not always report the television UI mode.
  return isAndroid &&
    DeviceInfoModule.hasSystemFeature('amazon.hardware.fire_tv')
    ? DeviceType.TV
    : DEVICE_TYPES[DeviceInfoModule.deviceType];
}

export const isDevice: boolean =
  constant(() => !DeviceInfoModule.isEmulator) ?? true;

// The web fallback reports the browser vendor here, not the device's.
export const brand: string | null = isNative
  ? constant(() => DeviceInfoModule.brand)
  : null;
export const manufacturer: string | null = isNative
  ? constant(() => DeviceInfoModule.manufacturer)
  : null;

export const modelId: string | null = isIOS
  ? constant(() => DeviceInfoModule.deviceId)
  : null;

/** On Android the core `model` is `Build.DEVICE`; Expo returns `Build.MODEL`. */
export const modelName: string | null = constant(() =>
  isAndroid ? DeviceInfoModule.deviceId : DeviceInfoModule.model
);

export const designName: string | null = isAndroid
  ? constant(() => DeviceInfoModule.device)
  : null;
export const productName: string | null = isAndroid
  ? constant(() => DeviceInfoModule.product)
  : null;

export const deviceType: DeviceType | null = constant(readDeviceType);

/** Estimated from RAM; the value can differ from Expo's model table. */
export const deviceYearClass: number | null = constant(
  () => DeviceInfoModule.deviceYearClass
);
export const totalMemory: number | null = constant(
  () => DeviceInfoModule.totalMemory
);
export const supportedCpuArchitectures: string[] | null = constant(() => {
  const abis = DeviceInfoModule.supportedAbis;
  return abis.length > 0 ? abis : null;
});

export const osName: string | null = constant(
  () => (isAndroid && DeviceInfoModule.baseOs) || DeviceInfoModule.systemName
);
export const osVersion: string | null = constant(
  () => DeviceInfoModule.systemVersion
);
export const osBuildId: string | null = constant(() =>
  isAndroid ? DeviceInfoModule.display : DeviceInfoModule.buildId
);
export const osInternalBuildId: string | null = constant(
  () => DeviceInfoModule.buildId
);
export const osBuildFingerprint: string | null = constant(
  () => DeviceInfoModule.fingerprint
);
export const platformApiLevel: number | null = constant(
  () => DeviceInfoModule.apiLevel
);
export const deviceName: string | null = constant(
  () => DeviceInfoModule.deviceName
);

export async function getDeviceTypeAsync(): Promise<DeviceType> {
  return readDeviceType();
}

export async function getUptimeAsync(): Promise<number> {
  if (!isNative) throw unavailable('expo-device', 'getUptimeAsync');
  return DeviceInfoModule.getUptime();
}

export async function getMaxMemoryAsync(): Promise<number> {
  if (!isAndroid) throw unavailable('expo-device', 'getMaxMemoryAsync');
  return Math.min(DeviceInfoModule.maxMemory, Number.MAX_SAFE_INTEGER);
}

export async function isRootedExperimentalAsync(): Promise<boolean> {
  return DeviceInfoModule.isDeviceCompromised();
}

/**
 * @remarks
 * Without the `REQUEST_INSTALL_PACKAGES` permission Expo rejects on Android 8+;
 * this resolves to `false`.
 */
export async function isSideLoadingEnabledAsync(): Promise<boolean> {
  if (!isAndroid) throw unavailable('expo-device', 'isSideLoadingEnabledAsync');
  return DeviceInfoModule.isSideLoadingEnabled();
}

export async function getPlatformFeaturesAsync(): Promise<string[]> {
  return DeviceInfoModule.systemAvailableFeatures;
}

export async function hasPlatformFeatureAsync(
  feature: string
): Promise<boolean> {
  return DeviceInfoModule.hasSystemFeature(feature);
}

// 2. expo-application

export enum ApplicationReleaseType {
  UNKNOWN = 0,
  SIMULATOR = 1,
  ENTERPRISE = 2,
  DEVELOPMENT = 3,
  AD_HOC = 4,
  APP_STORE = 5,
}

export type PushNotificationServiceEnvironment =
  | 'development'
  | 'production'
  | null;

export type AppleAppStoreEnvironment =
  | 'production'
  | 'sandbox'
  | 'xcode'
  | null;

export const nativeApplicationVersion: string | null = constant(
  () => DeviceInfoModule.version
);
export const nativeBuildVersion: string | null = constant(
  () => DeviceInfoModule.buildNumber
);
export const applicationName: string | null = constant(
  () => DeviceInfoModule.applicationName
);
export const applicationId: string | null = constant(
  () => DeviceInfoModule.bundleId
);

export function getAndroidId(): string {
  if (!isAndroid) throw unavailable('expo-application', 'androidId');
  return DeviceInfoModule.androidId;
}

export async function getInstallReferrerAsync(): Promise<string> {
  if (!isAndroid) {
    throw unavailable('expo-application', 'getInstallReferrerAsync');
  }
  const referrer = known(await DeviceInfoModule.getInstallReferrer());
  if (referrer === null) {
    throw codedError(
      'ERR_APPLICATION_INSTALL_REFERRER',
      'The install referrer is not available.'
    );
  }
  return referrer;
}

export async function getIosIdForVendorAsync(): Promise<string | null> {
  if (!isIOS) throw unavailable('expo-application', 'getIosIdForVendorAsync');
  return known(DeviceInfoModule.uniqueId);
}

export async function getIosApplicationReleaseTypeAsync(): Promise<ApplicationReleaseType> {
  if (!isIOS) {
    throw unavailable('expo-application', 'getApplicationReleaseTypeAsync');
  }
  if (DeviceInfoModule.isEmulator) return ApplicationReleaseType.SIMULATOR;
  switch (await DeviceInfoModule.getInstallEnvironment()) {
    case 'appStore':
    case 'testFlight':
      return ApplicationReleaseType.APP_STORE;
    case 'enterprise':
      return ApplicationReleaseType.ENTERPRISE;
    case 'adHoc':
      return ApplicationReleaseType.AD_HOC;
    case 'development':
    case 'xcode':
      return ApplicationReleaseType.DEVELOPMENT;
    default:
      return ApplicationReleaseType.UNKNOWN;
  }
}

/**
 * @remarks
 * When StoreKit has no verified transaction Expo returns `null`; this returns the
 * environment found from the provisioning profile or receipt.
 */
export async function getAppleStoreEnvironmentAsync(): Promise<AppleAppStoreEnvironment> {
  if (!isIOS) throw unavailable('expo-application', 'getStoreEnvironmentAsync');
  const environment = await DeviceInfoModule.getInstallEnvironment();
  switch (environment) {
    case 'appStore':
      return 'production';
    case 'testFlight':
    case 'development':
    case 'adHoc':
    case 'enterprise':
      return 'sandbox';
    case 'xcode':
      return 'xcode';
    default:
      return null;
  }
}

/**
 * @remarks
 * Derived from the signing type, so it does not tell whether the app has the push
 * entitlement. App Store and TestFlight builds return `null`, as in Expo.
 */
export async function getIosPushNotificationServiceEnvironmentAsync(): Promise<PushNotificationServiceEnvironment> {
  if (!isIOS) {
    throw unavailable(
      'expo-application',
      'getPushNotificationServiceEnvironmentAsync'
    );
  }
  switch (await getIosApplicationReleaseTypeAsync()) {
    case ApplicationReleaseType.DEVELOPMENT:
      return 'development';
    case ApplicationReleaseType.AD_HOC:
    case ApplicationReleaseType.ENTERPRISE:
      return 'production';
    default:
      return null;
  }
}

export async function getInstallationTimeAsync(): Promise<Date> {
  // Expo's web build resolves `new Date(null)`.
  return new Date(isNative ? await DeviceInfoModule.getFirstInstallTime() : 0);
}

export async function getLastUpdateTimeAsync(): Promise<Date> {
  if (!isAndroid)
    throw unavailable('expo-application', 'getLastUpdateTimeAsync');
  return new Date(await DeviceInfoModule.getLastUpdateTime());
}
