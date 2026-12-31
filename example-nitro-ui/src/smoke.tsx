// Smoke runner for scripts/smoke.sh nitro-ui. The checks are in example-shared/smoke.ts.
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'nitro-ui-core';
import { Text, View } from 'nitro-ui-renderer';
import * as DeviceInfo from '@nitro-device-info/nitro-ui';
import {
  createSmoke,
  HOOK_WINDOW_MS,
  hookProbes,
  type HookProbe,
  type HookResult,
} from '../../example-shared/smoke';

const smoke = createSmoke({
  host: 'nitro-ui',
  os: Platform.OS,
  applePlatform: 'ios',
  device: DeviceInfo.DeviceInfoModule,
  log: (line) => console.info(line),
});

const HOOKS = hookProbes(DeviceInfo);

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
      setPhase('hooks');
    })();
  }, []);
  useEffect(() => {
    if (phase === 'done') smoke.reportDone();
  }, [phase]);
  return (
    <View layout={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>SMOKE {phase}</Text>
      {phase === 'hooks' && <HookProbes onDone={() => setPhase('done')} />}
    </View>
  );
}
