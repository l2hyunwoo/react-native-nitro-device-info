/**
 * Parity tests for the Expo compatibility layer. Export names come from the real
 * `expo-device` and `expo-application` packages, so an upstream addition fails here.
 */

import type * as Expo from '../compat/expo';

type Overrides = Record<string, unknown>;

jest.mock(
  'expo',
  () => ({
    Platform: { OS: 'ios' },
    UnavailabilityError: Error,
    requireNativeModule: () => ({}),
    requireOptionalNativeModule: () => ({}),
  }),
  { virtual: true }
);

const globals = globalThis as unknown as { __FAKE_DEVICE_INFO__: object };
const fakeDeviceInfo = globals.__FAKE_DEVICE_INFO__;

afterEach(() => {
  globals.__FAKE_DEVICE_INFO__ = fakeDeviceInfo;
});

/** Constants are read at import, so each platform needs a fresh module. */
function load(os: string, overrides: Overrides = {}): typeof Expo {
  globals.__FAKE_DEVICE_INFO__ = Object.defineProperties(
    { ...fakeDeviceInfo },
    Object.getOwnPropertyDescriptors(overrides)
  );
  let loaded: typeof Expo | undefined;
  jest.isolateModules(() => {
    jest.doMock('../platform', () => ({ OS: os }));
    loaded = require('../compat/expo');
  });
  return loaded!;
}

const android = (overrides: Overrides = {}) =>
  load('android', {
    deviceId: 'tokay_board',
    model: 'Pixel 9',
    device: 'tokay',
    product: 'tokay_beta',
    display: 'BP2A.250605.031',
    buildId: 'BP2A',
    fingerprint: 'google/tokay',
    apiLevel: 36,
    systemName: 'Android',
    ...overrides,
  });

const installedAs = (environment: string, isEmulator = false) =>
  load('ios', {
    isEmulator,
    getInstallEnvironment: () => Promise.resolve(environment),
  });

describe('compat/expo: export parity', () => {
  it.each(['expo-device', 'expo-application'])('covers %s', (name) => {
    const expected = Object.keys(require(name));
    expect(expected.length).toBeGreaterThan(10);
    const actual = Object.keys(load('ios'));
    expect(expected.filter((key) => !actual.includes(key))).toEqual([]);
  });

  it('exports nothing that Expo does not', () => {
    const expected = ['expo-device', 'expo-application'].flatMap((name) =>
      Object.keys(require(name))
    );
    expect(Object.keys(load('ios')).sort()).toEqual(expected.sort());
  });

  it('uses the same enum values', () => {
    const expo = load('ios');
    expect(expo.DeviceType).toEqual(require('expo-device').DeviceType);
    expect(expo.ApplicationReleaseType).toEqual(
      require('expo-application').ApplicationReleaseType
    );
  });
});

describe('compat/expo: constants', () => {
  it('maps iOS values and nulls the Android-only ones', () => {
    expect(load('ios', { buildId: '23F77' })).toMatchObject({
      isDevice: false,
      brand: 'Apple',
      modelId: 'iPhone14,2',
      modelName: 'iPhone 13 Pro',
      designName: null,
      productName: null,
      deviceType: 1,
      osName: 'iOS',
      osBuildId: '23F77',
      osInternalBuildId: '23F77',
      osBuildFingerprint: null,
      platformApiLevel: null,
      nativeApplicationVersion: '1.2.3',
      nativeBuildVersion: '42',
      applicationId: 'com.example.app',
    });
  });

  it('maps Android values from the Build fields Expo uses', () => {
    expect(android()).toMatchObject({
      modelId: null,
      modelName: 'Pixel 9',
      designName: 'tokay',
      productName: 'tokay_beta',
      osName: 'Android',
      osBuildId: 'BP2A.250605.031',
      osInternalBuildId: 'BP2A',
      osBuildFingerprint: 'google/tokay',
      platformApiLevel: 36,
    });
    expect(android({ baseOs: 'vendor/build' }).osName).toBe('vendor/build');
  });

  it('detects Fire TV by its system feature', () => {
    const tv = android({
      hasSystemFeature: (feature: string) =>
        feature === 'amazon.hardware.fire_tv',
    });
    expect(tv.deviceType).toBe(tv.DeviceType.TV);
  });

  it('converts every core sentinel to null', () => {
    const expo = load('ios', {
      deviceName: 'unknown',
      version: '',
      totalMemory: -1,
      supportedAbis: [],
    });
    expect(expo.deviceName).toBeNull();
    expect(expo.nativeApplicationVersion).toBeNull();
    expect(expo.totalMemory).toBeNull();
    expect(expo.supportedCpuArchitectures).toBeNull();
  });

  it('imports without bindings on web but not on native', () => {
    const missing = {
      get isEmulator() {
        throw new Error('no bindings');
      },
    };
    expect(load('web', missing).isDevice).toBe(true);
    expect(load('web').brand).toBeNull();
    expect(() => load('ios', missing)).toThrow('no bindings');
  });
});

describe('compat/expo: install environment', () => {
  it.each([
    ['appStore', 'production', 5, null],
    ['testFlight', 'sandbox', 5, null],
    ['development', 'sandbox', 3, 'development'],
    ['adHoc', 'sandbox', 4, 'production'],
    ['enterprise', 'sandbox', 2, 'production'],
    ['xcode', 'xcode', 3, 'development'],
    ['unknown', null, 0, null],
  ])('%s', async (environment, store, release, push) => {
    const expo = installedAs(environment);
    await expect(expo.getAppleStoreEnvironmentAsync()).resolves.toBe(store);
    await expect(expo.getIosApplicationReleaseTypeAsync()).resolves.toBe(
      release
    );
    await expect(
      expo.getIosPushNotificationServiceEnvironmentAsync()
    ).resolves.toBe(push);
  });

  it.each([
    ['simulator', null],
    ['xcode', 'xcode'],
  ])('%s on a simulator', async (environment, store) => {
    const expo = installedAs(environment, true);
    await expect(expo.getAppleStoreEnvironmentAsync()).resolves.toBe(store);
    await expect(expo.getIosApplicationReleaseTypeAsync()).resolves.toBe(1);
    await expect(
      expo.getIosPushNotificationServiceEnvironmentAsync()
    ).resolves.toBeNull();
  });
});

describe('compat/expo: methods', () => {
  const unavailable = { code: 'ERR_UNAVAILABLE' };

  it('rejects Android-only methods on iOS', async () => {
    const expo = load('ios');
    for (const call of [
      expo.getMaxMemoryAsync,
      expo.isSideLoadingEnabledAsync,
      expo.getInstallReferrerAsync,
      expo.getLastUpdateTimeAsync,
    ]) {
      await expect(call()).rejects.toMatchObject(unavailable);
    }
    expect(() => expo.getAndroidId()).toThrow(
      expect.objectContaining(unavailable)
    );
  });

  it('rejects iOS-only methods on Android', async () => {
    const expo = android();
    for (const call of [
      expo.getIosIdForVendorAsync,
      expo.getIosApplicationReleaseTypeAsync,
      expo.getAppleStoreEnvironmentAsync,
      expo.getIosPushNotificationServiceEnvironmentAsync,
    ]) {
      await expect(call()).rejects.toMatchObject(unavailable);
    }
  });

  it('caps an unlimited heap at MAX_SAFE_INTEGER', async () => {
    await expect(
      android({ maxMemory: 2 ** 63 }).getMaxMemoryAsync()
    ).resolves.toBe(Number.MAX_SAFE_INTEGER);
  });

  it('rejects when the install referrer is unavailable', async () => {
    await expect(android().getInstallReferrerAsync()).resolves.toBe(
      'utm_source=test'
    );
    await expect(
      android({
        getInstallReferrer: () => Promise.resolve('unknown'),
      }).getInstallReferrerAsync()
    ).rejects.toMatchObject({ code: 'ERR_APPLICATION_INSTALL_REFERRER' });
  });

  it('resolves dates', async () => {
    const expo = android();
    await expect(expo.getInstallationTimeAsync()).resolves.toEqual(
      new Date(1698249600000)
    );
    await expect(expo.getLastUpdateTimeAsync()).resolves.toEqual(
      new Date(1698336000000)
    );
  });
});
