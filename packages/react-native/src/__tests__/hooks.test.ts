import type { DeviceInfo, HeadphonesState, PowerState } from '../index';

type Hooks = typeof import('../hooks');
type HookName = keyof Hooks;

/** Mounts a hook with a one-slot React, so effects run without a renderer. */
function mount(name: HookName, native: Partial<DeviceInfo>, os = 'ios') {
  jest.resetModules();
  const rendered: unknown[] = [];
  let effect: (() => () => void) | undefined;
  jest.doMock('react', () => ({
    useState: (initial: unknown) => {
      rendered.push(initial);
      return [initial, (next: unknown) => rendered.push(next)];
    },
    useEffect: (run: () => () => void) => {
      effect = run;
    },
  }));
  jest.doMock('react-native', () => ({ Platform: { OS: os } }));
  jest.doMock('@nitro-device-info/react-native', () => ({
    DeviceInfoModule: native,
  }));
  (require('../hooks') as Hooks)[name]();
  const first = rendered[0];
  const unmount = effect!();
  return { first, unmount, current: () => rendered[rendered.length - 1] };
}

/** A listener method that records its listener and unsubscribe calls. */
function event<T>() {
  const unsubscribe = jest.fn();
  const add = jest.fn((_listener: (value: T) => void) => unsubscribe);
  return {
    add,
    unsubscribe,
    emit: (value: T) => add.mock.calls[0]![0](value),
  };
}

const power = (batteryLevel: number | undefined): PowerState => ({
  batteryLevel,
  batteryState: 'unplugged',
  lowPowerMode: false,
});

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  jest.dontMock('react');
  jest.dontMock('react-native');
  jest.dontMock('@nitro-device-info/react-native');
});

describe('hooks follow native events', () => {
  it.each([
    ['useBatteryLevel', null, 0.5, 0.5, 0.1, 0.1],
    ['useBatteryLevel', null, 0.5, 0.5, undefined, null],
    ['useBatteryLevelIsLow', null, 0.5, null, 0.1, 0.1],
    ['useBatteryLevelIsLow', null, 0.1, 0.1, undefined, null],
    ['usePowerState', {}, 0.5, power(0.5), 0.1, power(0.1)],
    ['usePowerState', {}, undefined, power(undefined), 0.1, power(0.1)],
  ] as const)('%s: %p, then %p -> %p, then %p -> %p', (name, first, before, valueBefore, after, valueAfter) => {
    const { add, emit, unsubscribe } = event<PowerState>();
    const hook = mount(name, {
      getBatteryLevel: () => before,
      getPowerState: () => power(before),
      addPowerStateListener: add,
    });
    expect(hook.first).toEqual(first);
    expect(hook.current()).toEqual(valueBefore);
    emit(power(after));
    expect(hook.current()).toEqual(valueAfter);
    expect(jest.getTimerCount()).toBe(0);
    hook.unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['useIsHeadphonesConnected', true, true, false],
    ['useIsWiredHeadphonesConnected', true, false, false],
    ['useIsBluetoothHeadphonesConnected', false, true, false],
  ] as const)('%s', (name, onWired, onBluetooth, onNone) => {
    const { add, emit, unsubscribe } = event<HeadphonesState>();
    const hook = mount(name, {
      getIsHeadphonesConnected: () => true,
      getIsWiredHeadphonesConnected: () => true,
      getIsBluetoothHeadphonesConnected: () => true,
      addHeadphonesListener: add,
    });
    expect(hook.first).toBe(false);
    expect(hook.current()).toBe(true);
    emit({ wired: true, bluetooth: false });
    expect(hook.current()).toBe(onWired);
    emit({ wired: false, bluetooth: true });
    expect(hook.current()).toBe(onBluetooth);
    emit({ wired: false, bluetooth: false });
    expect(hook.current()).toBe(onNone);
    expect(jest.getTimerCount()).toBe(0);
    hook.unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('useBrightness follows the event and stays null when there is no value', () => {
    const { add, emit, unsubscribe } = event<number>();
    const native = { getBrightness: () => 0.5, addBrightnessListener: add };
    const ios = mount('useBrightness', native);
    expect(ios.first).toBeNull();
    expect(ios.current()).toBe(0.5);
    emit(0.7);
    expect(ios.current()).toBe(0.7);
    ios.unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
    const android = mount(
      'useBrightness',
      { getBrightness: () => undefined, addBrightnessListener: add },
      'android'
    );
    expect(android.current()).toBeNull();
    expect(jest.getTimerCount()).toBe(0);
  });

  it('subscribes before reading, so a change in between is not lost', () => {
    const order: string[] = [];
    mount('useBatteryLevel', {
      getBatteryLevel: () => (order.push('read'), 0.5),
      addPowerStateListener: () => (order.push('subscribe'), () => {}),
    });
    expect(order).toEqual(['subscribe', 'read']);
  });

  it.each(['subscribe', 'read'])('logs an error thrown on %s instead of throwing', (step) => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const unsubscribe = jest.fn();
    const fail = () => {
      throw new Error('no context');
    };
    const hook = mount('useBatteryLevel', {
      getBatteryLevel: step === 'read' ? fail : () => 0.5,
      addPowerStateListener: step === 'subscribe' ? fail : () => unsubscribe,
    });
    expect(hook.current()).toBeNull();
    expect(log).toHaveBeenCalledTimes(1);
    log.mockRestore();
    hook.unmount?.();
    expect(unsubscribe).toHaveBeenCalledTimes(step === 'read' ? 1 : 0);
  });
});
