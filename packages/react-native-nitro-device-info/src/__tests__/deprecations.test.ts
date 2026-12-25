/** Development warnings about values that change in 2.x. */
import type * as Api from '../index';

type Fake = Record<string, unknown>;
const globals = globalThis as unknown as {
  __FAKE_DEVICE_INFO__: Fake;
  __DEV__?: boolean;
};
const original = globals.__FAKE_DEVICE_INFO__;
let warn: jest.SpyInstance;

beforeEach(() => {
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
  globals.__FAKE_DEVICE_INFO__ = original;
  globals.__DEV__ = true;
});

const TEXT =
  'serialNumber androidId securityPatch codename incremental board bootloader device display fingerprint hardware host product tags type radioVersion getInstallReferrer baseOs uniqueId syncUniqueId deviceName installerPackageName getUserAgent buildId getIpAddress getIpAddressSync getMacAddress getMacAddressSync getCarrier getCarrierSync carrierIsoCountryCode mobileCountryCode mobileNetworkCode mobileNetworkOperator getWebViewVersion socManufacturer socModel'.split(
    ' '
  );
const NUMBERS =
  'apiLevel apiLevelFull lastUpdateTimeSync getBrightness getBatteryLevel deviceYearClass maxMemory totalDiskCapacityOld getFreeDiskStorageOld getFirstInstallTime firstInstallTimeSync getLastUpdateTime getUsedMemory totalDiskCapacity getFreeDiskStorage getAvailableMemory getThermalHeadroom getRefreshRate getMaxRefreshRate getBatteryCycleCount mediaPerformanceClass'.split(
    ' '
  );
const WINDOWS = [
  'isMouseConnected',
  'isKeyboardConnected',
  'hostNames',
  'isTabletMode',
];
const ONLY = {
  ios: [
    'previewSdkInt',
    'getIsAirplaneMode',
    'getIsDeveloperOptionsEnabled',
  ],
  android: ['carrierAllowsVOIP', 'getHasNotch', 'model', 'deviceId'],
};
const ASYNC = [
  'getInstallReferrer',
  'syncUniqueId',
  'getUserAgent',
  'getIpAddress',
  'getMacAddress',
  'getCarrier',
  'getFirstInstallTime',
  'getLastUpdateTime',
];

/** Every listed API returns `value(name)`; methods keep returning one object. */
function fakeWith(value: (name: string) => unknown): Fake {
  const fake: Fake = { ...original };
  for (const name of [...TEXT, ...NUMBERS]) {
    const result = ASYNC.includes(name)
      ? Promise.resolve(value(name))
      : value(name);
    fake[name] = typeof original[name] === 'function' ? () => result : result;
  }
  const power = { batteryLevel: value('getBatteryLevel') };
  fake.getPowerState = () => power;
  return fake;
}
const missing = (name: string) => (TEXT.includes(name) ? 'unknown' : -1);
const present = (name: string) => (TEXT.includes(name) ? 'value' : 5);

function load(os: string, fake: Fake): typeof Api {
  globals.__FAKE_DEVICE_INFO__ = fake;
  jest.resetModules();
  jest.doMock('../platform', () => ({ OS: os }));
  return require('react-native-nitro-device-info');
}

function readAll(module: object, fake: Fake) {
  return Object.keys(fake)
    .filter((name) => !name.startsWith('add'))
    .map((name) => {
      const value = (module as Fake)[name];
      return [name, typeof value === 'function' ? value() : value];
    });
}

const settle = () => new Promise(setImmediate);
const warnedNames = () =>
  warn.mock.calls.map(([message]) => /`(\w+)`/.exec(message)![1]).sort();

describe.each(['ios', 'android'] as const)('on %s', (os) => {
  const always = [...WINDOWS, ...ONLY[os]];

  it('warns once per API in development and returns the same values', async () => {
    const fake = fakeWith(missing);
    const { DeviceInfoModule } = load(os, fake);
    const first = readAll(DeviceInfoModule, fake);
    readAll(DeviceInfoModule, fake);
    await settle();
    readAll(DeviceInfoModule, fake);
    await settle();
    expect(warnedNames()).toEqual(
      [...TEXT, ...NUMBERS, 'getPowerState', ...always].sort()
    );
    for (const [name, value] of first) {
      const source = fake[name as string];
      const expected = typeof source === 'function' ? source() : source;
      // Promises too: the app must get the original object.
      if (ASYNC.includes(name as string)) expect(value).toBe(expected);
      else expect(value).toEqual(expected);
    }
  });

  it('does not warn about real values', async () => {
    const fake = fakeWith(present);
    readAll(load(os, fake).DeviceInfoModule, fake);
    await settle();
    expect(warnedNames()).toEqual([...always].sort());
  });

  it.each([
    ['a release build', false],
    ['no __DEV__', undefined],
  ] as const)('never warns in %s', async (_label, dev) => {
    if (dev === undefined) delete globals.__DEV__;
    else globals.__DEV__ = dev;
    const fake = fakeWith(missing);
    const { DeviceInfoModule } = load(os, fake);
    const { NOTICES } = require('../deprecations');
    const lookup = jest.spyOn(NOTICES, 'has');
    readAll(DeviceInfoModule, fake);
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(lookup).not.toHaveBeenCalled();
  });

  it('stays quiet for compat, and a direct read still warns afterwards', async () => {
    const fake = fakeWith(missing);
    const { DeviceInfoModule } = load(os, fake);
    const compat = require('../compat') as Record<string, unknown>;
    for (const [name, value] of Object.entries(compat)) {
      if (typeof value === 'function' && !/^(use|add)/.test(name)) {
        await Promise.resolve(value('x')).catch(() => {});
      }
    }
    const expo = require('../compat/expo') as Record<string, unknown>;
    for (const [name, value] of Object.entries(expo)) {
      if (typeof value === 'function' && name.startsWith('get')) {
        await Promise.resolve()
          .then(() => value())
          .catch(() => {});
      }
    }
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(DeviceInfoModule.androidId).toBe('unknown');
    expect(warnedNames()).toEqual(['androidId']);
  });
});

it('stays quiet for hooks', () => {
  jest.resetModules();
  jest.doMock('react', () => ({
    useState: (value: unknown) => [value, () => {}],
    useEffect: (effect: () => void) => effect(),
  }));
  try {
    const api = load('ios', fakeWith(missing)) as unknown as Record<
      string,
      () => unknown
    >;
    for (const name of Object.keys(api).filter((key) => /^use/.test(key))) {
      api[name]!();
    }
    expect(warn).not.toHaveBeenCalled();
  } finally {
    jest.dontMock('react');
  }
});

it('leaves a rejection to the caller', async () => {
  const unhandled = jest.fn();
  process.on('unhandledRejection', unhandled);
  const error = new Error('no network');
  const promise = Promise.reject(error);
  const fake = { ...original, getIpAddress: () => promise };
  const result = load('ios', fake).DeviceInfoModule.getIpAddress();
  expect(result).toBe(promise);
  await expect(result).rejects.toBe(error);
  await settle();
  process.off('unhandledRejection', unhandled);
  expect(unhandled).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
});

it('recognizes platform placeholders', () => {
  const ios = load('ios', {
    ...original,
    getCarrierSync: () => '--',
    mobileCountryCode: '65535',
    getUsedMemory: () => 0,
  }).DeviceInfoModule;
  void [ios.getCarrierSync(), ios.mobileCountryCode, ios.getUsedMemory()];
  expect(warnedNames()).toEqual([
    'getCarrierSync',
    'getUsedMemory',
    'mobileCountryCode',
  ]);
  warn.mockClear();
  // Android reports 0 only as a real value.
  load('android', {
    ...original,
    getUsedMemory: () => 0,
  }).DeviceInfoModule.getUsedMemory();
  expect(warn).not.toHaveBeenCalled();
});

it('names the change, safe code, and the guide', () => {
  void load('android', { ...original }).DeviceInfoModule.serialNumber;
  expect(warn.mock.calls[0][0]).toBe(
    '[react-native-nitro-device-info] You read `serialNumber`. In 2.x this value is undefined. Use the value only if `value && value !== "unknown"`. See https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/prepare-for-v2'
  );
});

it.each(['', 'ko/'])('is documented in docs/%sguide', (locale) => {
  const { readFileSync } = jest.requireActual('node:fs');
  const page: string = readFileSync(
    `${__dirname}/../../../../docs/docs/${locale}guide/prepare-for-v2.md`,
    'utf8'
  );
  const documented = page
    .split('\n')
    .filter((line) => line.startsWith('| '))
    .flatMap((line) => line.split(' | ')[1]!.match(/`\w+`/g) ?? [])
    .map((name) => name.slice(1, -1));
  load('ios', original);
  const { NOTICES } = require('../deprecations');
  expect(documented.sort()).toEqual([...NOTICES.keys()].sort());
});
