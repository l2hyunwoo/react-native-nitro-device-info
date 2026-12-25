import type { webDeviceInfo as WebDeviceInfo } from '../DeviceInfo.web';

describe('web battery readings', () => {
  const originalNavigator = Object.getOwnPropertyDescriptor(
    globalThis,
    'navigator'
  );

  beforeEach(() => jest.resetModules());

  afterEach(() => {
    if (originalNavigator) {
      Object.defineProperty(globalThis, 'navigator', originalNavigator);
    } else {
      Reflect.deleteProperty(globalThis, 'navigator');
    }
  });

  function load(navigator: unknown): typeof WebDeviceInfo {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: navigator,
    });
    return require('../DeviceInfo.web').webDeviceInfo;
  }

  function expectUnavailable(device: typeof WebDeviceInfo) {
    expect(device.getBatteryLevel()).toBeUndefined();
    expect(device.getIsBatteryCharging()).toBe(false);
    expect(device.getPowerState()).toEqual({
      batteryLevel: undefined,
      batteryState: 'unknown',
      lowPowerMode: false,
    });
    expect(device.isLowBatteryLevel(0.2)).toBe(false);
  }

  it('reads later level and charging changes from the resolved BatteryManager', async () => {
    const battery = { level: 0.8, charging: false };
    const getBattery = jest.fn(() => Promise.resolve(battery));
    const nav = { getBattery };
    const device = load(nav);
    expectUnavailable(device);
    await Promise.resolve();

    expect(device.getBatteryLevel()).toBe(0.8);
    expect(device.getIsBatteryCharging()).toBe(false);
    expect(device.getPowerState().batteryState).toBe('unplugged');
    expect(device.isLowBatteryLevel(0.2)).toBe(false);

    battery.level = 0.1;
    expect(device.getBatteryLevel()).toBe(0.1);
    expect(device.getPowerState().batteryLevel).toBe(0.1);
    expect(device.isLowBatteryLevel(0.2)).toBe(true);
    expect(device.isLowBatteryLevel(0.1)).toBe(false);

    battery.charging = true;
    expect(device.getIsBatteryCharging()).toBe(true);
    expect(device.getPowerState().batteryState).toBe('charging');

    battery.level = 1;
    expect(device.getPowerState()).toEqual({
      batteryLevel: 1,
      batteryState: 'full',
      lowPowerMode: false,
    });
    expect(device.isLowBatteryLevel(0.2)).toBe(false);

    battery.charging = false;
    expect(device.getIsBatteryCharging()).toBe(false);
    expect(device.getPowerState().batteryState).toBe('unplugged');
    expect(getBattery).toHaveBeenCalledTimes(1);
    expect(getBattery.mock.contexts[0]).toBe(nav);
  });

  function fakeBattery() {
    const listeners: [string, () => void][] = [];
    return {
      level: 0.8,
      charging: false,
      listeners,
      addEventListener: (type: string, fn: () => void) => {
        listeners.push([type, fn]);
      },
      removeEventListener: (type: string, fn: () => void) => {
        const i = listeners.findIndex(([t, f]) => t === type && f === fn);
        if (i >= 0) listeners.splice(i, 1);
      },
    };
  }

  it('reports the first reading and later changes until unsubscribed', async () => {
    const battery = fakeBattery();
    const device = load({ getBattery: () => Promise.resolve(battery) });
    const early = jest.fn();
    const removeEarly = device.addPowerStateListener(early);
    await new Promise(resolve => setImmediate(resolve));
    expect(early).toHaveBeenCalledTimes(1);
    expect(early.mock.calls[0][0].batteryLevel).toBe(0.8);

    const late = jest.fn();
    const removeLate = device.addPowerStateListener(late);
    expect(late).not.toHaveBeenCalled();

    battery.level = 0.1;
    battery.listeners
      .filter(([type]) => type === 'levelchange')
      .forEach(([, fn]) => fn());
    expect(early.mock.calls[1][0].batteryLevel).toBe(0.1);
    expect(late.mock.calls[0][0].batteryLevel).toBe(0.1);

    removeEarly();
    removeEarly();
    expect(battery.listeners).toHaveLength(2);
    removeLate();
    expect(battery.listeners).toHaveLength(0);
  });

  it('reports charging changes but not level changes', async () => {
    const battery = fakeBattery();
    const device = load({ getBattery: () => Promise.resolve(battery) });
    const early = jest.fn();
    const removeEarly = device.addChargingStateListener(early);
    await new Promise(resolve => setImmediate(resolve));
    const onBattery = { status: 'discharging', powerSource: 'battery' };
    expect(early.mock.calls).toEqual([[onBattery]]);
    expect(device.getChargingState()).toEqual(onBattery);
    removeEarly();

    const listener = jest.fn();
    const remove = device.addChargingStateListener(listener);
    const change = (type: string, values: object) => {
      Object.assign(battery, values);
      battery.listeners.filter(([t]) => t === type).forEach(([, fn]) => fn());
    };
    change('levelchange', { level: 0.5 });
    expect(listener).not.toHaveBeenCalled();
    change('chargingchange', { charging: true });
    change('levelchange', { level: 0.6 });
    change('levelchange', { level: 1 });
    change('chargingchange', { charging: false });
    expect(listener.mock.calls).toEqual([
      [{ status: 'charging', powerSource: 'external' }],
      [{ status: 'full', powerSource: 'external' }],
      [onBattery],
    ]);

    remove();
    remove();
    expect(battery.listeners).toHaveLength(0);
  });

  it('does not connect when unsubscribed before the battery is ready', async () => {
    const battery = fakeBattery();
    const device = load({ getBattery: () => Promise.resolve(battery) });
    const listener = jest.fn();
    device.addPowerStateListener(listener)();
    await new Promise(resolve => setImmediate(resolve));
    expect(listener).not.toHaveBeenCalled();
    expect(battery.listeners).toHaveLength(0);
  });

  it.each([undefined, {}, { getBattery: false }])(
    'uses fallback values for an unavailable API (%p)',
    async nav => {
      const device = load(nav);
      await Promise.resolve();
      expectUnavailable(device);
    }
  );

  it('uses fallback values when the request rejects', async () => {
    const device = load({
      getBattery: () => Promise.reject(new Error('denied')),
    });
    await Promise.resolve();
    await Promise.resolve();
    expectUnavailable(device);
  });

  it('uses fallback values when the request throws synchronously', () => {
    const device = load({
      getBattery: () => {
        throw new Error('unsupported');
      },
    });
    expectUnavailable(device);
  });
});
