// Device side of scripts/listeners-e2e.mjs. Metro serves this instead of src/App when
// started with NITRO_SMOKE=listeners (see metro.config.js). The script sends commands
// over HTTP, changes the system state from outside, and times the events posted back.
import { useEffect, useState } from 'react';
import { DevSettings, Text, TurboModuleRegistry } from 'react-native';
import {
  createDeviceInfo,
  DeviceInfoModule,
  useBatteryLevel,
  useBatteryLevelIsLow,
  useBrightness,
  useIsBluetoothHeadphonesConnected,
  useIsHeadphonesConnected,
  useIsWiredHeadphonesConnected,
  usePowerState,
} from '@nitro-device-info/react-native';

// The Metro port plus 54, so apps that other checkouts left running on this machine do not
// connect to the script. Also in scripts/listeners-e2e.mjs.
const { scriptURL } = (
  TurboModuleRegistry.getEnforcing('SourceCode') as any
).getConstants() as { scriptURL: string };
const METRO_PORT = Number(scriptURL.match(/^https?:\/\/[^/]+:(\d+)\//)![1]);
const SERVER = `http://localhost:${METRO_PORT + 54}`;

const post = (type: string, name: string, value: unknown) =>
  fetch(`${SERVER}/event`, {
    method: 'POST',
    body: JSON.stringify({ type, name, value }),
  }).catch(() => {});

const HOOKS = {
  useBatteryLevel,
  useBatteryLevelIsLow,
  useBrightness,
  useIsBluetoothHeadphonesConnected,
  useIsHeadphonesConnected,
  useIsWiredHeadphonesConnected,
  usePowerState,
};

function HookProbe({ name }: { name: keyof typeof HOOKS }) {
  const value = HOOKS[name]();
  useEffect(() => {
    post('hook', name, value);
  }, [name, value]);
  return null;
}

function subscribeAll(tag: string, device = DeviceInfoModule) {
  const report = (name: string) => (value: unknown) => post(tag, name, value);
  return [
    device.addPowerStateListener(report('power')),
    device.addChargingStateListener(report('charging')),
    device.addRefreshRateListener(report('refreshRate')),
    device.addLowPowerModeListener(report('lowPower')),
    device.addHeadphonesListener(report('headphones')),
    device.addBrightnessListener(report('brightness')),
    device.addLocationEnabledListener(report('location')),
    device.addThermalStateListener(report('thermal')),
    device.addMemoryPressureListener(report('memoryPressure')),
    device.addFoldPostureListener(report('foldPosture')),
  ];
}

let subscriptions: (() => void)[] = [];
let unsubscribeThrowing = () => {};

const commands: Record<string, () => unknown> = {
  subscribe: () => {
    subscriptions.push(...subscribeAll('event'));
  },
  // Every function runs twice: the second call must do nothing.
  unsubscribe: () => {
    for (const unsubscribe of [...subscriptions, ...subscriptions]) {
      unsubscribe();
    }
    subscriptions = [];
  },
  subscribeThrowing: () => {
    unsubscribeThrowing = DeviceInfoModule.addLowPowerModeListener(() => {
      post('threw', '', null);
      throw new Error('listener failed');
    });
  },
  unsubscribeThrowing: () => unsubscribeThrowing(),
  churn: () => {
    for (let i = 0; i < 50; i++) {
      subscribeAll('churn').forEach((unsubscribe) => unsubscribe());
    }
  },
  dispose: () => {
    const device = createDeviceInfo();
    const unsubscribes = subscribeAll('disposed', device);
    device.dispose();
    unsubscribes.forEach((unsubscribe) => unsubscribe());
  },
  read: () => ({
    power: DeviceInfoModule.getPowerState(),
    charging: DeviceInfoModule.getIsBatteryCharging(),
    location: DeviceInfoModule.getIsLocationEnabled(),
    brightness: DeviceInfoModule.getBrightness(),
    wired: DeviceInfoModule.getIsWiredHeadphonesConnected(),
  }),
  resources: () => ({
    thermal: DeviceInfoModule.getThermalState(),
    headroom: DeviceInfoModule.getThermalHeadroom(0),
    // Android gives no value for a second call within 500 ms.
    headroomTooSoon: DeviceInfoModule.getThermalHeadroom(0),
    available: DeviceInfoModule.getAvailableMemory(),
    total: DeviceInfoModule.totalMemory,
    lowRam: DeviceInfoModule.isLowRamDevice,
  }),
  fold: async () => ({
    posture: await DeviceInfoModule.getFoldPosture(),
    isTablet: DeviceInfoModule.isTablet,
    isTabletSized: DeviceInfoModule.getIsTabletSized(),
  }),
  smallInfo: () => ({
    charging: DeviceInfoModule.getChargingState(),
    cycleCount: DeviceInfoModule.getBatteryCycleCount(),
    refreshRate: DeviceInfoModule.getRefreshRate(),
    maxRefreshRate: DeviceInfoModule.getMaxRefreshRate(),
    performanceClass: DeviceInfoModule.mediaPerformanceClass,
    socManufacturer: DeviceInfoModule.socManufacturer,
    socModel: DeviceInfoModule.socModel,
    developerOptions: DeviceInfoModule.getIsDeveloperOptionsEnabled(),
    webView: DeviceInfoModule.getWebViewVersion(),
  }),
  referrer: () => DeviceInfoModule.getInstallReferrer(),
};

export default function ListenersApp() {
  const [hooks, setHooks] = useState(false);

  useEffect(() => {
    let stopped = false;
    (async () => {
      await post('hello', '', null);
      while (!stopped) {
        // The poll times out when the driver sends nothing for a minute.
        const response = await fetch(`${SERVER}/command`).catch(() => null);
        if (!response) {
          await new Promise((resolve) => setTimeout(resolve, 200));
          continue;
        }
        try {
          const { id, name } = await response.json();
          let value: unknown = null;
          if (name === 'mountHooks') setHooks(true);
          else if (name === 'unmountHooks') setHooks(false);
          else if (name !== 'reload') value = await commands[name]!();
          await post('done', id, value);
          if (name === 'reload') return DevSettings.reload();
        } catch (e) {
          await post('failed', String(e), null);
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
      }
    })();
    return () => {
      stopped = true;
    };
  }, []);

  return (
    <>
      <Text style={{ marginTop: 80, textAlign: 'center' }}>LISTENERS</Text>
      {hooks &&
        (Object.keys(HOOKS) as (keyof typeof HOOKS)[]).map((name) => (
          <HookProbe key={name} name={name} />
        ))}
    </>
  );
}
