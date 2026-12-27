// Smoke runner for scripts/smoke.sh. Metro serves this instead of src/App when
// started with NITRO_SMOKE=1 (see metro.config.js); the normal app is unchanged.
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Text } from 'react-native';
import * as DeviceInfo from '@nitro-device-info/react-native';
import Compat from '@nitro-device-info/react-native/compat';
import * as Expo from '@nitro-device-info/react-native/compat/expo';
import {
  createSmoke,
  errorMessage,
  HOOK_WINDOW_MS,
  hookProbes,
  stableJson,
  type HookProbe,
  type HookResult,
} from '../../../../example-shared/smoke';

const { isMacCatalyst } = Platform as { isMacCatalyst?: boolean };

const smoke = createSmoke({
  host: 'rn',
  os: Platform.OS,
  applePlatform: isMacCatalyst ? 'catalyst' : Platform.isTV ? 'tvos' : 'ios',
  device: DeviceInfo.DeviceInfoModule,
  log: (line) => console.log(line),
});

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

const HOOKS: Record<string, HookProbe> = {
  'compat:useBrightness': {
    use: Compat.useBrightness,
    valid: (v) => v === null || typeof v === 'number',
  },
  'compat:usePowerState': {
    use: Compat.usePowerState,
    // Empty until the first read.
    valid: (v) =>
      stableJson(v) === '{}' ||
      typeof (v as { batteryLevel: unknown }).batteryLevel === 'number',
  },
  ...hookProbes(DeviceInfo),
};

// Reads every /compat function, so the values can be compared with 1.x.
async function callCompat(name: keyof typeof Compat) {
  const read = Compat[name] as (...args: unknown[]) => unknown;
  const args: unknown[] = name === 'isLowBatteryLevel' ? [0.2] : [];
  if (name.startsWith('hasSystemFeature')) args.push('android.hardware.camera');
  const start = performance.now();
  try {
    const value = await read(...args);
    smoke.report(
      `compat:${name}`,
      'async',
      value !== undefined,
      performance.now() - start,
      { value }
    );
  } catch (e) {
    smoke.reportError(name, 'async', performance.now() - start, e, 'compat:');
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
    smoke.report(item, 'sync', ok, performance.now() - start, {
      value: member,
    });
    return;
  }
  const expected = EXPO_ERRORS[Platform.OS]?.[name];
  try {
    const value = await member('android.hardware.camera');
    smoke.report(item, 'async', !expected, performance.now() - start, {
      value,
    });
  } catch (e) {
    const code = (e as { code?: unknown }).code;
    // An emulator without a signed-in Play Store has no install referrer.
    const ok = expected
      ? code === expected
      : Platform.OS === 'android' &&
        code === 'ERR_APPLICATION_INSTALL_REFERRER';
    smoke.report(item, 'async', ok, performance.now() - start, {
      error: errorMessage(e),
      code,
      ...(ok ? { expectedError: true } : {}),
    });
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
      smoke.reportHooks(Object.keys(HOOKS), results);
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
      await smoke.callMembers();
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
      setPhase('hooks');
    })();
  }, []);
  useEffect(() => {
    if (phase === 'done') smoke.reportDone();
  }, [phase]);
  return (
    <>
      <Text style={{ marginTop: 80, textAlign: 'center' }}>SMOKE {phase}</Text>
      {phase === 'hooks' && <HookProbes onDone={() => setPhase('done')} />}
    </>
  );
}
