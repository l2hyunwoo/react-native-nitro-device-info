import type { DeviceInfo } from './DeviceInfo.nitro';
import { OS } from './platform';

const GUIDE =
  'https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/prepare-for-v2';

interface Notice {
  /** Whether 2.x returns something else for this value on this platform. */
  applies: (value: unknown) => boolean;
  /** What 2.x does. */
  change: string;
  /** Code that is correct in both versions. */
  advice: string;
}

const isUndefined = 'In 2.x this value is undefined.';

const text: Notice = {
  applies: (value) => value === 'unknown' || value === '',
  change: isUndefined,
  advice: 'Use the value only if `value && value !== "unknown"`.',
};
const macAddress: Notice = {
  applies: (value) => text.applies(value) || value === '02:00:00:00:00:00',
  change: isUndefined,
  advice:
    'Use the value only if `value && value !== "unknown" && value !== "02:00:00:00:00:00"`.',
};
// iOS replaces carrier data with these placeholders.
const carrier: Notice = {
  applies: (value) =>
    text.applies(value) ||
    (OS === 'ios' && (value === '--' || value === '65535')),
  change: isUndefined,
  advice:
    'Use the value only if `value && !["unknown", "--", "65535"].includes(value)`.',
};
const number: Notice = {
  applies: (value) => value === -1,
  change: isUndefined,
  advice: 'Use the value only if `value != null && value >= 0`.',
};
const positiveNumber: Notice = {
  applies: (value) => value === -1 || (OS === 'ios' && value === 0),
  change: isUndefined,
  advice: 'Use the value only if `value != null && value > 0`.',
};
const only = (platform: string, change: string, advice: string): Notice => ({
  applies: () => OS === platform,
  change,
  advice,
});
const windows: Notice = {
  applies: () => true,
  change: '2.x removes it.',
  advice: 'Remove this read; the value never changes.',
};

const each = (notice: Notice, names: (keyof DeviceInfo)[]) =>
  names.map((name): [string, Notice] => [name, notice]);

/** Reads that 2.x answers differently. The guide lists the same names. */
export const NOTICES: ReadonlyMap<string, Notice> = new Map([
  ...each(text, [
    'serialNumber',
    'androidId',
    'securityPatch',
    'codename',
    'incremental',
    'board',
    'bootloader',
    'device',
    'display',
    'fingerprint',
    'hardware',
    'host',
    'product',
    'tags',
    'type',
    'radioVersion',
    'getInstallReferrer',
    'baseOs',
    'uniqueId',
    'syncUniqueId',
    'deviceName',
    'installerPackageName',
    'getUserAgent',
    'buildId',
    'getIpAddress',
    'getIpAddressSync',
    'getWebViewVersion',
    'socManufacturer',
    'socModel',
  ]),
  ...each(macAddress, ['getMacAddress', 'getMacAddressSync']),
  ...each(carrier, [
    'getCarrier',
    'getCarrierSync',
    'carrierIsoCountryCode',
    'mobileCountryCode',
    'mobileNetworkCode',
    'mobileNetworkOperator',
  ]),
  ...each(number, [
    'apiLevel',
    'apiLevelFull',
    'lastUpdateTimeSync',
    'getBrightness',
    'getBatteryLevel',
    'deviceYearClass',
    'maxMemory',
    'getAvailableMemory',
    'getThermalHeadroom',
    'getRefreshRate',
    'getMaxRefreshRate',
    'getBatteryCycleCount',
    'mediaPerformanceClass',
  ]),
  ...each(positiveNumber, [
    'totalDiskCapacityOld',
    'getFreeDiskStorageOld',
    'getFirstInstallTime',
    'firstInstallTimeSync',
    'getLastUpdateTime',
    'getUsedMemory',
    'totalDiskCapacity',
    'getFreeDiskStorage',
  ]),
  ...each(only('ios', isUndefined, 'Read it only on Android.'), [
    'previewSdkInt',
  ]),
  ...each(
    {
      applies: (value) =>
        number.applies((value as { batteryLevel: number }).batteryLevel),
      change: 'In 2.x its `batteryLevel` is undefined.',
      advice:
        'Use `batteryLevel` only if `batteryLevel != null && batteryLevel >= 0`.',
    },
    ['getPowerState']
  ),
  ...each(only('ios', isUndefined, 'Read it only on Android.'), [
    'getIsAirplaneMode',
    'getIsDeveloperOptionsEnabled',
  ]),
  ...each(only('android', isUndefined, 'Read it only on iOS.'), [
    'carrierAllowsVOIP',
    'getHasNotch',
  ]),
  ...each(windows, [
    'isMouseConnected',
    'isKeyboardConnected',
    'hostNames',
    'isTabletMode',
  ]),
  ...each(
    only(
      'android',
      'In 2.x it is `Build.MODEL` instead of `Build.DEVICE`.',
      'Read `device` to keep this value.'
    ),
    ['model']
  ),
  ...each(
    only(
      'android',
      'In 2.x it is `Build.BOARD` instead of `Build.MODEL`.',
      'Call `getModel()` from `react-native-nitro-device-info/compat` to keep this value.'
    ),
    ['deviceId']
  ),
]);

const warned = new Set<string>();
let quietReads = 0;

function check(name: string, value: unknown) {
  const notice = NOTICES.get(name)!;
  if (warned.has(name) || !notice.applies(value)) return;
  warned.add(name);
  console.warn(
    `[react-native-nitro-device-info] You read \`${name}\`. ${notice.change} ${notice.advice} See ${GUIDE}`
  );
}

/**
 * Warn once per API when 2.x changes what the app just read. Call it only in
 * development. The app always gets the original value and the original promise.
 *
 * @param value The property value, or the bound method
 */
export function withNotice<T>(name: PropertyKey, value: T): T {
  if (
    quietReads > 0 ||
    OS === 'web' ||
    typeof name !== 'string' ||
    !NOTICES.has(name)
  ) {
    return value;
  }
  if (typeof value !== 'function') {
    check(name, value);
    return value;
  }
  return ((...args: unknown[]) => {
    const result: unknown = value(...args);
    if (result instanceof Promise) {
      // The app handles a rejection on its own promise.
      result.then(
        (resolved) => check(name, resolved),
        () => {}
      );
    } else {
      check(name, result);
    }
    return result;
  }) as T;
}

/** Read `DeviceInfoModule` without warnings: `compat` and the hooks keep their values in 2.x. */
export function quietly<T>(read: () => T): T {
  quietReads++;
  try {
    return read();
  } finally {
    quietReads--;
  }
}

/** The same module for code that must never warn. */
export function quiet(module: DeviceInfo): DeviceInfo {
  if (typeof __DEV__ === 'undefined' || !__DEV__ || OS === 'web') return module;
  return new Proxy(module, {
    get: (_target, prop) => quietly(() => module[prop as keyof DeviceInfo]),
  });
}
