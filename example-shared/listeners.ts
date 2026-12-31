// Commands of both listeners apps. scripts/listeners-e2e.mjs sends them over HTTP, changes the
// system state from outside, and times the events posted back.
// Only type imports: each app resolves its own copy of React and the host package.
import type { DeviceInfo } from '../packages/nitro-ui/src/DeviceInfo.nitro';
import type { HybridObject } from 'nitro-core';

type Device = Pick<DeviceInfo, Exclude<keyof DeviceInfo, keyof HybridObject>>;

export const HOOK_NAMES = [
  'useBatteryLevel',
  'useBatteryLevelIsLow',
  'useBrightness',
  'useIsBluetoothHeadphonesConnected',
  'useIsHeadphonesConnected',
  'useIsWiredHeadphonesConnected',
  'usePowerState',
] as const;

export function createListeners({
  devServerPort,
  device,
  createDeviceInfo,
}: {
  devServerPort: number;
  device: Device;
  createDeviceInfo: () => Device & { dispose(): void };
}) {
  // The dev server port plus 54, so apps that other checkouts left running on this machine do not
  // connect to the script. Also in scripts/listeners-e2e.mjs.
  const server = `http://localhost:${devServerPort + 54}`;

  const post = (type: string, name: string, value: unknown) =>
    fetch(`${server}/event`, {
      method: 'POST',
      body: JSON.stringify({ type, name, value }),
    }).catch(() => {});

  function subscribeAll(tag: string, target = device) {
    const report = (name: string) => (value: unknown) => post(tag, name, value);
    return [
      target.addPowerStateListener(report('power')),
      target.addChargingStateListener(report('charging')),
      target.addRefreshRateListener(report('refreshRate')),
      target.addLowPowerModeListener(report('lowPower')),
      target.addHeadphonesListener(report('headphones')),
      target.addBrightnessListener(report('brightness')),
      target.addLocationEnabledListener(report('location')),
      target.addThermalStateListener(report('thermal')),
      target.addMemoryPressureListener(report('memoryPressure')),
      target.addFoldPostureListener(report('foldPosture')),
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
      unsubscribeThrowing = device.addLowPowerModeListener(() => {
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
      const disposable = createDeviceInfo();
      const unsubscribes = subscribeAll('disposed', disposable);
      disposable.dispose();
      unsubscribes.forEach((unsubscribe) => unsubscribe());
    },
    read: () => ({
      power: device.getPowerState(),
      charging: device.getIsBatteryCharging(),
      location: device.getIsLocationEnabled(),
      brightness: device.getBrightness(),
      wired: device.getIsWiredHeadphonesConnected(),
    }),
    resources: () => ({
      thermal: device.getThermalState(),
      headroom: device.getThermalHeadroom(0),
      // Android gives no value for a second call within 500 ms.
      headroomTooSoon: device.getThermalHeadroom(0),
      available: device.getAvailableMemory(),
      total: device.totalMemory,
      lowRam: device.isLowRamDevice,
    }),
    fold: async () => ({
      posture: await device.getFoldPosture(),
      isTablet: device.isTablet,
      isTabletSized: device.getIsTabletSized(),
    }),
    smallInfo: () => ({
      charging: device.getChargingState(),
      cycleCount: device.getBatteryCycleCount(),
      refreshRate: device.getRefreshRate(),
      maxRefreshRate: device.getMaxRefreshRate(),
      performanceClass: device.mediaPerformanceClass,
      socManufacturer: device.socManufacturer,
      socModel: device.socModel,
      developerOptions: device.getIsDeveloperOptionsEnabled(),
      webView: device.getWebViewVersion(),
    }),
    referrer: () => device.getInstallReferrer(),
  };

  /** Runs the commands of the script until the returned function is called. */
  function serve(setHooks: (mounted: boolean) => void, reload: () => void) {
    let stopped = false;
    (async () => {
      await post('hello', '', null);
      while (!stopped) {
        // The poll times out when the driver sends nothing for a minute.
        const response = await fetch(`${server}/command`).catch(() => null);
        if (!response) {
          await new Promise<void>((resolve) =>
            setTimeout(() => resolve(), 200)
          );
          continue;
        }
        try {
          const { id, name } = (await response.json()) as unknown as {
            id: string;
            name: string;
          };
          let value: unknown = null;
          if (name === 'mountHooks') setHooks(true);
          else if (name === 'unmountHooks') setHooks(false);
          else if (name !== 'reload') value = await commands[name]!();
          await post('done', id, value);
          if (name === 'reload') return reload();
        } catch (e) {
          await post('failed', String(e), null);
          await new Promise<void>((resolve) =>
            setTimeout(() => resolve(), 200)
          );
        }
      }
    })();
    return () => {
      stopped = true;
    };
  }

  return { post, serve };
}
