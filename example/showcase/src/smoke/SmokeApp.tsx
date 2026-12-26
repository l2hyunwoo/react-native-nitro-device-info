// Smoke runner for scripts/smoke.sh. Metro serves this instead of src/App when
// started with NITRO_SMOKE=1 (see metro.config.js); the normal app is unchanged.
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Text } from 'react-native';
import {
  DeviceInfoModule,
  useBatteryLevel,
  useBatteryLevelIsLow,
  useBrightness,
  useIsBluetoothHeadphonesConnected,
  useIsHeadphonesConnected,
  useIsWiredHeadphonesConnected,
  usePowerState,
  type DeviceInfo,
} from 'react-native-nitro-device-info';
import Compat from 'react-native-nitro-device-info/compat';
import * as Expo from 'react-native-nitro-device-info/compat/expo';
import type { HybridObject } from 'react-native-nitro-modules';
import support from '../../../../packages/react-native-nitro-device-info/platform-support.json';

type Member = Exclude<keyof DeviceInfo, keyof HybridObject<{}>>;

const CALL_TIMEOUT_MS = 5000;
const HOOK_WINDOW_MS = 12000;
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
  hostNames: null,
  incremental: null,
  installerPackageName: null,
  isCameraPresent: null,
  isDeviceCompromised: [],
  isDisplayZoomed: null,
  isEmulator: null,
  isHardwareKeyStoreAvailable: null,
  isHeadphonesConnected: [],
  isKeyboardConnected: null,
  isLiquidGlassAvailable: null,
  isLocationEnabled: [],
  isLowBatteryLevel: [0.2],
  isLowRamDevice: null,
  isMouseConnected: null,
  isPinOrFingerprintSet: null,
  isSideLoadingEnabled: [],
  isTablet: null,
  isiOSAppOnMac: null,
  isTabletMode: null,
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

// The /compat/expo methods that must fail on each platform, with the error code.
const EXPO_ERRORS: Record<
  string,
  Partial<Record<keyof typeof Expo, string>>
> = {
  ios: {
    getAndroidId: 'ERR_UNAVAILABLE',
    getInstallReferrerAsync: 'ERR_UNAVAILABLE',
    getLastUpdateTimeAsync: 'ERR_UNAVAILABLE',
    getMaxMemoryAsync: 'ERR_UNAVAILABLE',
    isSideLoadingEnabledAsync: 'ERR_UNAVAILABLE',
  },
  android: {
    getAppleStoreEnvironmentAsync: 'ERR_UNAVAILABLE',
    getIosApplicationReleaseTypeAsync: 'ERR_UNAVAILABLE',
    getIosIdForVendorAsync: 'ERR_UNAVAILABLE',
    getIosPushNotificationServiceEnvironmentAsync: 'ERR_UNAVAILABLE',
  },
};

const { isMacCatalyst } = Platform as { isMacCatalyst?: boolean };
const applePlatform = isMacCatalyst
  ? 'catalyst'
  : Platform.isTV
    ? 'tvos'
    : 'ios';

// The value differs from the fallback of platform-support.json. An object lists
// only the fields that fall back.
function wrongFallback(name: Member, value: unknown): boolean {
  if (Platform.OS !== 'ios') return false;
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
  return stableJson(actual) !== stableJson(fallback);
}

function reportMember(
  name: Member,
  mode: 'sync' | 'async',
  ms: number,
  value: unknown
) {
  if (wrongFallback(name, value)) {
    report(name, mode, false, ms, { error: 'not the fallback', value });
  } else {
    report(name, mode, true, ms, { value });
  }
}

type HookProbe = { use: () => unknown; valid: (v: unknown) => boolean };
const isNumberOrNull = (v: unknown) => v === null || typeof v === 'number';
const isBoolean = (v: unknown) => typeof v === 'boolean';
const HOOKS: Record<string, HookProbe> = {
  useBatteryLevel: { use: useBatteryLevel, valid: isNumberOrNull },
  useBatteryLevelIsLow: { use: useBatteryLevelIsLow, valid: isNumberOrNull },
  useBrightness: { use: useBrightness, valid: isNumberOrNull },
  useIsBluetoothHeadphonesConnected: {
    use: useIsBluetoothHeadphonesConnected,
    valid: isBoolean,
  },
  useIsHeadphonesConnected: { use: useIsHeadphonesConnected, valid: isBoolean },
  useIsWiredHeadphonesConnected: {
    use: useIsWiredHeadphonesConnected,
    valid: isBoolean,
  },
  usePowerState: {
    use: usePowerState,
    valid: (v) => typeof v === 'object' && v !== null,
  },
};

function stableJson(value: unknown): string {
  return (
    JSON.stringify(value, (_key, v) =>
      v && typeof v === 'object' && !Array.isArray(v)
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((k) => [k, v[k]])
          )
        : v
    ) ?? 'null'
  );
}

// iOS release builds only log errors.
const log = __DEV__ ? console.log : console.error;

let pass = 0;
let fail = 0;

function report(
  item: string,
  mode: 'sync' | 'async',
  ok: boolean,
  ms: number,
  payload: unknown
) {
  if (ok) pass++;
  else fail++;
  const json = stableJson(payload);
  log(
    `SMOKE rn ${item} ${mode} ${ok ? 'ok' : 'fail'} ${ms.toFixed(2)} ${json.slice(0, CHUNK)}`
  );
  for (let i = CHUNK; i < json.length; i += CHUNK) {
    log(`SMOKE+ rn ${item} ${json.slice(i, i + CHUNK)}`);
  }
}

// First line only: Android errors carry a stack trace.
const errorMessage = (e: unknown) =>
  (e instanceof Error ? e.message : String(e)).split('\n')[0]!;

function reportError(
  name: Member,
  mode: 'sync' | 'async',
  ms: number,
  e: unknown,
  prefix = ''
) {
  const error = errorMessage(e);
  const expected = EXPECTED_ERRORS[name]?.[Platform.OS];
  const ok =
    !!expected && !(e instanceof SmokeTimeout) && expected.pattern.test(error);
  report(prefix + name, mode, ok, ms, {
    error,
    ...(ok ? { expectedError: true } : {}),
  });
}

class SmokeTimeout extends Error {}

async function callMember(name: Member) {
  const args = MEMBERS[name];
  const target = DeviceInfoModule as unknown as Record<string, unknown>;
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
    reportMember(name, 'sync', performance.now() - start, value);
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
    reportMember(name, 'async', performance.now() - start, resolved);
  } catch (e) {
    reportError(name, 'async', performance.now() - start, e);
  } finally {
    clearTimeout(timer);
  }
}

// Reads every /compat function, so the values can be compared between versions.
async function callCompat(name: keyof typeof Compat) {
  const read = Compat[name] as (...args: unknown[]) => unknown;
  const args = name === 'isLowBatteryLevel' ? [0.2] : [];
  if (name.startsWith('hasSystemFeature')) args.push('android.hardware.camera');
  const start = performance.now();
  try {
    const value = await read(...args);
    report(`compat:${name}`, 'async', true, performance.now() - start, {
      value,
    });
  } catch (e) {
    reportError(
      name as Member,
      'async',
      performance.now() - start,
      e,
      'compat:'
    );
  }
}

// Reads every /compat/expo constant and calls every method. A constant fails when
// it exposes a core sentinel instead of Expo's null.
async function callExpo(name: keyof typeof Expo) {
  const item = `compat/expo:${name}`;
  const start = performance.now();
  const member: unknown = Expo[name];
  if (typeof member !== 'function') {
    const ok = !['unknown', '', -1, undefined].includes(member as string);
    report(item, 'sync', ok, performance.now() - start, { value: member });
    return;
  }
  const expected = EXPO_ERRORS[Platform.OS]?.[name];
  try {
    const value = await member('android.hardware.camera');
    report(item, 'async', !expected, performance.now() - start, { value });
  } catch (e) {
    const code = (e as { code?: unknown }).code;
    // An emulator without a signed-in Play Store has no install referrer.
    const ok = expected
      ? code === expected
      : Platform.OS === 'android' &&
        code === 'ERR_APPLICATION_INSTALL_REFERRER';
    report(item, 'async', ok, performance.now() - start, {
      error: errorMessage(e),
      code,
      ...(ok ? { expectedError: true } : {}),
    });
  }
}

// Names in the 2.x warnings, in order. Only direct reads in development may add one.
const notices: string[] = [];
const originalWarn = console.warn;
console.warn = (...args: unknown[]) => {
  const name = /^\[react-native-nitro-device-info\] You read `(\w+)`/.exec(
    String(args[0])
  )?.[1];
  if (name) notices.push(name);
  else originalWarn(...args);
};

async function readAgain(name: Member) {
  const args = MEMBERS[name];
  const target = DeviceInfoModule as unknown as Record<string, unknown>;
  try {
    await (args === null
      ? target[name]
      : (target[name] as (...a: unknown[]) => unknown)(...args));
  } catch {
    // The first read reported it.
  }
}

function reportNotices(beforeDirectReads: number, afterDirectReads: number) {
  const names = [...notices].sort();
  const ok =
    beforeDirectReads === 0 &&
    notices.length === afterDirectReads &&
    new Set(names).size === names.length &&
    names.length > 0 === __DEV__;
  report('notices', 'sync', ok, 0, { beforeDirectReads, value: names });
}

class Boundary extends Component<
  { children: ReactNode; onError: (e: unknown) => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    this.props.onError(e);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type HookResult = {
  first?: { value: unknown; ms: number };
  last?: unknown;
  invalid?: { value: unknown };
  error?: unknown;
};

function HookProbeView({
  probe,
  result,
  mountedAt,
}: {
  probe: HookProbe;
  result: HookResult;
  mountedAt: number;
}) {
  const value = probe.use();
  result.first ??= { value, ms: performance.now() - mountedAt };
  result.last = value;
  if (!result.invalid && !probe.valid(value)) result.invalid = { value };
  return null;
}

function HookProbes({ onDone }: { onDone: () => void }) {
  const results = useRef(
    Object.fromEntries(
      Object.keys(HOOKS).map((name) => [name, {} as HookResult])
    )
  ).current;
  const mountedAt = useRef(performance.now()).current;
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const name of Object.keys(HOOKS)) {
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
      onDone();
    }, HOOK_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [onDone, results]);
  return (
    <>
      {Object.entries(HOOKS).map(([name, probe]) => (
        <Boundary
          key={name}
          onError={(e) => {
            results[name]!.error = e;
          }}
        >
          <HookProbeView
            probe={probe}
            result={results[name]!}
            mountedAt={mountedAt}
          />
        </Boundary>
      ))}
    </>
  );
}

export default function SmokeApp() {
  const [phase, setPhase] = useState<'members' | 'hooks' | 'done'>('members');
  const noticesBefore = useRef(0);
  const noticesAfter = useRef(0);
  useEffect(() => {
    (async () => {
      for (const name of Object.keys(
        Compat
      ).sort() as (keyof typeof Compat)[]) {
        if (!name.startsWith('use')) await callCompat(name);
      }
      for (const name of Object.keys(Expo).sort() as (keyof typeof Expo)[]) {
        if (name === 'DeviceType' || name === 'ApplicationReleaseType')
          continue;
        await callExpo(name);
      }
      noticesBefore.current = notices.length;
      const names = Object.keys(MEMBERS).sort() as Member[];
      for (const name of names) await callMember(name);
      for (const name of names) await readAgain(name);
      noticesAfter.current = notices.length;
      setPhase('hooks');
    })();
  }, []);
  useEffect(() => {
    if (phase !== 'done') return;
    reportNotices(noticesBefore.current, noticesAfter.current);
    log(`SMOKE DONE pass=${pass} fail=${fail}`);
  }, [phase]);
  return (
    <>
      <Text style={{ marginTop: 80, textAlign: 'center' }}>SMOKE {phase}</Text>
      {phase === 'hooks' && <HookProbes onDone={() => setPhase('done')} />}
    </>
  );
}
