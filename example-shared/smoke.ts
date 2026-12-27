// Members, verdict rules, and report format of both smoke apps (see scripts/smoke.sh).
// Packages are type imports only: each app resolves its own copy of React and the host package.
import type { DeviceInfo } from '../packages/nitro-ui/src/DeviceInfo.nitro';
import type { HybridObject } from 'nitro-core';
import support from '../packages/core/platform-support.json';

type Member = Exclude<keyof DeviceInfo, keyof HybridObject>;
type Mode = 'sync' | 'async';

const CALL_TIMEOUT_MS = 5000;
export const HOOK_WINDOW_MS = 12000;
// Keeps each log line below the iOS unified-log and logcat truncation limits.
const CHUNK = 800;

// null = property read; array = method call with these fixed arguments.
// Record<Member, ...> makes TypeScript reject a missing or unknown member.
const MEMBERS: Record<Member, readonly unknown[] | null> = {
  addBrightnessListener: [() => {}],
  addChargingStateListener: [() => {}],
  addHeadphonesListener: [() => {}],
  addLocationEnabledListener: [() => {}],
  addLowPowerModeListener: [() => {}],
  addMemoryPressureListener: [() => {}],
  addPowerStateListener: [() => {}],
  addFoldPostureListener: [() => {}],
  addRefreshRateListener: [() => {}],
  addThermalStateListener: [() => {}],
  androidId: null,
  apiLevel: null,
  apiLevelFull: null,
  applicationName: null,
  baseOs: null,
  board: null,
  bootloader: null,
  brand: null,
  buildId: null,
  buildNumber: null,
  bundleId: null,
  carrierAllowsVOIP: null,
  carrierIsoCountryCode: null,
  codename: null,
  device: null,
  deviceId: null,
  deviceName: null,
  deviceType: null,
  deviceYearClass: null,
  display: null,
  fingerprint: null,
  firstInstallTimeSync: null,
  getAvailableLocationProviders: [],
  getAvailableMemory: [],
  getBatteryLevel: [],
  getBatteryCycleCount: [],
  getBrightness: [],
  getCarrier: [],
  getCarrierSync: [],
  getChargingState: [],
  getDeviceToken: [],
  getFirstInstallTime: [],
  getFontScale: [],
  getFreeDiskStorage: [],
  getFreeDiskStorageOld: [],
  getHasDynamicIsland: [],
  getHasGms: [],
  getHasHms: [],
  getHasNotch: [],
  getInstallEnvironment: [],
  getInstallReferrer: [],
  getIpAddress: [],
  getIpAddressSync: [],
  getIsAirplaneMode: [],
  getIsBatteryCharging: [],
  getIsBluetoothHeadphonesConnected: [],
  getIsDeveloperOptionsEnabled: [],
  getIsHeadphonesConnected: [],
  getIsLandscape: [],
  getIsLocationEnabled: [],
  getIsWiredHeadphonesConnected: [],
  getLastUpdateTime: [],
  getMacAddress: [],
  getMacAddressSync: [],
  getMaxRefreshRate: [],
  getPowerState: [],
  getFoldPosture: [],
  getIsTabletSized: [],
  getRefreshRate: [],
  getThermalHeadroom: [0],
  getThermalState: [],
  getUptime: [],
  getUsedMemory: [],
  getUserAgent: [],
  getWebViewVersion: [],
  hardware: null,
  hasSystemFeature: ['android.hardware.camera'],
  host: null,
  incremental: null,
  installerPackageName: null,
  isCameraPresent: null,
  isDeviceCompromised: [],
  isDisplayZoomed: null,
  isEmulator: null,
  isHardwareKeyStoreAvailable: null,
  isHeadphonesConnected: [],
  isLiquidGlassAvailable: null,
  isLocationEnabled: [],
  isLowBatteryLevel: [0.2],
  isLowRamDevice: null,
  isPinOrFingerprintSet: null,
  isSideLoadingEnabled: [],
  isTablet: null,
  isiOSAppOnMac: null,
  lastUpdateTimeSync: null,
  manufacturer: null,
  maxMemory: null,
  mediaPerformanceClass: null,
  mobileCountryCode: null,
  mobileNetworkCode: null,
  mobileNetworkOperator: null,
  model: null,
  navigationMode: null,
  previewSdkInt: null,
  product: null,
  radioVersion: null,
  readableVersion: null,
  securityPatch: null,
  serialNumber: null,
  socManufacturer: null,
  socModel: null,
  startupTime: null,
  supported32BitAbis: null,
  supported64BitAbis: null,
  supportedAbis: null,
  supportedMediaTypeList: null,
  syncUniqueId: [],
  systemAvailableFeatures: null,
  systemLanguage: null,
  systemName: null,
  systemVersion: null,
  tags: null,
  totalDiskCapacity: null,
  totalDiskCapacityOld: null,
  totalMemory: null,
  type: null,
  uniqueId: null,
  verifyDeviceIntegrity: [],
  version: null,
};

type Value<T> = T extends (...args: never[]) => infer R ? Awaited<R> : T;
type OptionalMember = {
  [K in Member]: undefined extends Value<DeviceInfo[K]> ? K : never;
}[Member];

// Members that can be undefined, with the platforms where they always are.
const UNDEFINED_ON: Record<OptionalMember, readonly string[]> = {
  androidId: ['ios'],
  apiLevel: ['ios'],
  apiLevelFull: ['ios'],
  baseOs: ['ios'],
  board: ['ios'],
  bootloader: ['ios'],
  buildId: [],
  carrierAllowsVOIP: ['android'],
  carrierIsoCountryCode: [],
  codename: ['ios'],
  device: ['ios'],
  deviceName: [],
  deviceYearClass: [],
  display: ['ios'],
  fingerprint: ['ios'],
  firstInstallTimeSync: [],
  getAvailableMemory: [],
  getBatteryCycleCount: ['ios'],
  getBatteryLevel: [],
  getBrightness: ['android'],
  getCarrier: [],
  getCarrierSync: [],
  getFirstInstallTime: [],
  getFreeDiskStorage: [],
  getFreeDiskStorageOld: [],
  getHasNotch: ['android'],
  getInstallReferrer: ['ios'],
  getIpAddress: [],
  getIpAddressSync: [],
  getIsAirplaneMode: ['ios'],
  getIsDeveloperOptionsEnabled: ['ios'],
  getLastUpdateTime: [],
  getMacAddress: ['ios'],
  getMacAddressSync: ['ios'],
  getMaxRefreshRate: [],
  getRefreshRate: ['ios'],
  getThermalHeadroom: ['ios'],
  getUsedMemory: [],
  getUserAgent: [],
  getWebViewVersion: [],
  hardware: ['ios'],
  host: ['ios'],
  incremental: ['ios'],
  installerPackageName: [],
  lastUpdateTimeSync: ['ios'],
  maxMemory: [],
  mediaPerformanceClass: ['ios'],
  mobileCountryCode: [],
  mobileNetworkCode: [],
  mobileNetworkOperator: [],
  previewSdkInt: ['ios'],
  product: ['ios'],
  radioVersion: ['ios'],
  securityPatch: ['ios'],
  serialNumber: ['ios'],
  socManufacturer: ['ios'],
  socModel: ['ios'],
  syncUniqueId: [],
  tags: ['ios'],
  totalDiskCapacity: [],
  totalDiskCapacityOld: [],
  type: ['ios'],
  uniqueId: [],
};
const PLACEHOLDERS: unknown[] = [
  'unknown',
  '',
  '--',
  '65535',
  '02:00:00:00:00:00',
  -1,
];

// Errors that count as ok, per platform. getDeviceToken: documented to throw on
// Android; DeviceCheck reports featureUnsupported (code 1) on the iOS simulator.
const EXPECTED_ERRORS: Partial<
  Record<Member, Partial<Record<string, { pattern: RegExp }>>>
> = {
  getDeviceToken: {
    android: { pattern: /getDeviceToken\(\) is only available on iOS/ },
    ios: { pattern: /com\.apple\.devicecheck\.error Code=1\b/ },
  },
};

export type HookProbe = {
  use: () => unknown;
  valid: (v: unknown) => boolean;
};
const isNumberOrNull = (v: unknown) =>
  v === null || (typeof v === 'number' && v >= 0);
const isBoolean = (v: unknown) => typeof v === 'boolean';
const HOOKS = {
  useBatteryLevel: isNumberOrNull,
  useBatteryLevelIsLow: isNumberOrNull,
  useBrightness: isNumberOrNull,
  useIsBluetoothHeadphonesConnected: isBoolean,
  useIsHeadphonesConnected: isBoolean,
  useIsWiredHeadphonesConnected: isBoolean,
  usePowerState: (v: unknown) =>
    typeof v === 'object' &&
    v !== null &&
    (v as { batteryLevel?: number }).batteryLevel !== -1,
};

/** Pairs the hooks of a host package with their checks. */
export const hookProbes = (
  hooks: Record<keyof typeof HOOKS, () => unknown>
): Record<string, HookProbe> =>
  Object.fromEntries(
    (Object.keys(HOOKS) as (keyof typeof HOOKS)[]).map((name) => [
      name,
      { use: hooks[name], valid: HOOKS[name] },
    ])
  );

export type HookResult = {
  first?: { value: unknown; ms: number };
  last?: unknown;
  invalid?: { value: unknown };
  error?: unknown;
};

export function stableJson(value: unknown): string {
  return (
    JSON.stringify(value, (_key, v) =>
      v && typeof v === 'object' && !Array.isArray(v)
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((k) => [k, v[k]])
          )
        : v === undefined
          ? '<undefined>'
          : v
    ) ?? 'null'
  );
}

// First line only: Android errors carry a stack trace.
export const errorMessage = (e: unknown) =>
  (e instanceof Error ? e.message : String(e)).split('\n')[0]!;

class SmokeTimeout extends Error {}

export function createSmoke({
  host,
  os,
  applePlatform,
  device,
  log,
}: {
  host: 'rn' | 'nitro-ui';
  os: string;
  applePlatform: 'ios' | 'tvos' | 'catalyst';
  device: Pick<DeviceInfo, Member>;
  log: (line: string) => void;
}) {
  let pass = 0;
  let fail = 0;

  function report(
    item: string,
    mode: Mode,
    ok: boolean,
    ms: number,
    payload: unknown
  ) {
    if (ok) pass++;
    else fail++;
    const json = stableJson(payload);
    log(
      `SMOKE ${host} ${item} ${mode} ${ok ? 'ok' : 'fail'} ${ms.toFixed(2)} ${json.slice(0, CHUNK)}`
    );
    for (let i = CHUNK; i < json.length; i += CHUNK) {
      log(`SMOKE+ ${host} ${item} ${json.slice(i, i + CHUNK)}`);
    }
  }

  // The value differs from the fallback of platform-support.json, where null means
  // undefined. An object lists only the fields that fall back.
  function isWrongFallback(name: Member, value: unknown): boolean {
    if (os !== 'ios') return false;
    const entry: { supported: string[]; fallback?: unknown } =
      support.members[name];
    if (entry.supported.includes(applePlatform) || !('fallback' in entry)) {
      return false;
    }
    const { fallback } = entry;
    const actual =
      fallback && typeof fallback === 'object' && !Array.isArray(fallback)
        ? Object.fromEntries(
            Object.keys(fallback).map((key) => [
              key,
              (value as Record<string, unknown>)[key],
            ])
          )
        : value;
    return (
      stableJson(actual) !==
      stableJson(fallback).replaceAll('null', '"<undefined>"')
    );
  }

  function isValid(name: Member, value: unknown) {
    if (isWrongFallback(name, value)) return false;
    if (name === 'getPowerState') {
      return (value as { batteryLevel: unknown }).batteryLevel !== -1;
    }
    if (!(name in UNDEFINED_ON)) return true;
    return UNDEFINED_ON[name as OptionalMember].includes(os)
      ? value === undefined
      : !PLACEHOLDERS.includes(value);
  }

  function reportError(
    name: string,
    mode: Mode,
    ms: number,
    e: unknown,
    prefix = ''
  ) {
    const error = errorMessage(e);
    const expected = EXPECTED_ERRORS[name as Member]?.[os];
    const ok =
      !!expected &&
      !(e instanceof SmokeTimeout) &&
      expected.pattern.test(error);
    report(prefix + name, mode, ok, ms, {
      error,
      ...(ok ? { expectedError: true } : {}),
    });
  }

  async function callMember(name: Member) {
    const args = MEMBERS[name];
    const target = device as unknown as Record<string, unknown>;
    const start = performance.now();
    let value: unknown;
    try {
      value =
        args === null
          ? target[name]
          : (target[name] as (...a: unknown[]) => unknown)(...args);
      if (/^add\w+Listener$/.test(name)) {
        const unsubscribe = value as () => void;
        unsubscribe();
        unsubscribe();
      }
    } catch (e) {
      reportError(name, 'sync', performance.now() - start, e);
      return;
    }
    if (!(value instanceof Promise)) {
      report(name, 'sync', isValid(name, value), performance.now() - start, {
        value,
      });
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new SmokeTimeout(`timeout after ${CALL_TIMEOUT_MS}ms`)),
        CALL_TIMEOUT_MS
      );
    });
    try {
      const resolved = await Promise.race([value, timeout]);
      report(
        name,
        'async',
        isValid(name, resolved),
        performance.now() - start,
        { value: resolved }
      );
    } catch (e) {
      reportError(name, 'async', performance.now() - start, e);
    } finally {
      clearTimeout(timer);
    }
  }

  function reportHooks(names: string[], results: Record<string, HookResult>) {
    for (const name of names) {
      const r = results[name]!;
      const ms = r.first?.ms ?? HOOK_WINDOW_MS;
      if (r.error !== undefined) {
        report(`hook:${name}`, 'sync', false, ms, {
          error: errorMessage(r.error),
        });
      } else if (!r.first || r.invalid) {
        report(`hook:${name}`, 'sync', false, ms, {
          error: 'unexpected value type',
          value: r.invalid?.value,
        });
      } else {
        report(`hook:${name}`, 'sync', true, ms, {
          value: r.first.value,
          last: r.last,
        });
      }
    }
  }

  async function callMembers() {
    for (const name of Object.keys(MEMBERS).sort() as Member[]) {
      await callMember(name);
    }
  }

  const reportDone = () => log(`SMOKE DONE pass=${pass} fail=${fail}`);

  return { report, reportError, callMembers, reportHooks, reportDone };
}
