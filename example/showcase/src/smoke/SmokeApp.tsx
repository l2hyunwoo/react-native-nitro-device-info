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
import type { HybridObject } from 'react-native-nitro-modules';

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
  console.log(
    `SMOKE rn ${item} ${mode} ${ok ? 'ok' : 'fail'} ${ms.toFixed(2)} ${json.slice(0, CHUNK)}`
  );
  for (let i = CHUNK; i < json.length; i += CHUNK) {
    console.log(`SMOKE+ rn ${item} ${json.slice(i, i + CHUNK)}`);
  }
}

// First line only: Android errors carry a stack trace.
const errorMessage = (e: unknown) =>
  (e instanceof Error ? e.message : String(e)).split('\n')[0]!;

function reportError(
  name: Member,
  mode: 'sync' | 'async',
  ms: number,
  e: unknown
) {
  const error = errorMessage(e);
  const expected = EXPECTED_ERRORS[name]?.[Platform.OS];
  const ok =
    !!expected && !(e instanceof SmokeTimeout) && expected.pattern.test(error);
  report(name, mode, ok, ms, {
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
  } catch (e) {
    reportError(name, 'sync', performance.now() - start, e);
    return;
  }
  if (!(value instanceof Promise)) {
    report(name, 'sync', true, performance.now() - start, { value });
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
    report(name, 'async', true, performance.now() - start, { value: resolved });
  } catch (e) {
    reportError(name, 'async', performance.now() - start, e);
  } finally {
    clearTimeout(timer);
  }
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
  useEffect(() => {
    (async () => {
      for (const name of Object.keys(MEMBERS).sort() as Member[]) {
        await callMember(name);
      }
      setPhase('hooks');
    })();
  }, []);
  useEffect(() => {
    if (phase === 'done') console.log(`SMOKE DONE pass=${pass} fail=${fail}`);
  }, [phase]);
  return (
    <>
      <Text style={{ marginTop: 80, textAlign: 'center' }}>SMOKE {phase}</Text>
      {phase === 'hooks' && <HookProbes onDone={() => setPhase('done')} />}
    </>
  );
}
