/**
 * E2E Tests: expo-device and expo-application compatibility layer
 *
 * Runs `@nitro-device-info/react-native/compat/expo` against the real native module.
 * `EXPO_COMPAT` prints every value so it can be compared with the values the OS
 * reports (`adb shell getprop`, `simctl`).
 */

import { describe, test, expect } from 'react-native-harness';
import { Platform } from 'react-native';
import { DeviceInfoModule } from '@nitro-device-info/react-native';
import * as Expo from '@nitro-device-info/react-native/compat/expo';

const describeIOS = Platform.OS === 'ios' ? describe : describe.skip;
const describeAndroid = Platform.OS === 'android' ? describe : describe.skip;

async function codeOf(call: () => unknown): Promise<unknown> {
  try {
    await call();
  } catch (error) {
    return (error as { code?: unknown }).code;
  }
  return 'resolved';
}

describe('compat/expo', () => {
  test('constants never expose a core sentinel', () => {
    const constants = Object.fromEntries(
      Object.entries(Expo).filter(([, value]) => typeof value !== 'function')
    );
    console.log(`EXPO_COMPAT ${JSON.stringify(constants)}`);
    for (const value of Object.values(constants)) {
      expect(['unknown', '', -1]).not.toContain(value);
    }
    expect(Expo.isDevice).toBe(!DeviceInfoModule.isEmulator);
    expect(Expo.totalMemory).toBeGreaterThan(0);
  });

  test('getInstallationTimeAsync resolves to a past date', async () => {
    const time = (await Expo.getInstallationTimeAsync()).getTime();
    expect(time).toBeGreaterThan(new Date('2020-01-01').getTime());
    expect(time).toBeLessThanOrEqual(Date.now());
  });

  test('getUptimeAsync resolves to a positive number', async () => {
    expect(await Expo.getUptimeAsync()).toBeGreaterThan(0);
  });
});

describeIOS('compat/expo on iOS', () => {
  test('a simulator has no store environment', async () => {
    if (!DeviceInfoModule.isEmulator) return;
    expect(await DeviceInfoModule.getInstallEnvironment()).toBe('simulator');
    expect(await Expo.getAppleStoreEnvironmentAsync()).toBeNull();
    expect(await Expo.getIosApplicationReleaseTypeAsync()).toBe(
      Expo.ApplicationReleaseType.SIMULATOR
    );
    expect(await Expo.getIosPushNotificationServiceEnvironmentAsync()).toBeNull();
  });

  test('Android-only values are null and methods are unavailable', async () => {
    expect(Expo.designName).toBeNull();
    expect(Expo.platformApiLevel).toBeNull();
    expect(await codeOf(Expo.getMaxMemoryAsync)).toBe('ERR_UNAVAILABLE');
    expect(await codeOf(Expo.getAndroidId)).toBe('ERR_UNAVAILABLE');
  });
});

describeAndroid('compat/expo on Android', () => {
  test('the install environment is unknown', async () => {
    expect(await DeviceInfoModule.getInstallEnvironment()).toBe('unknown');
  });

  test('Android values match core', async () => {
    expect(Expo.platformApiLevel).toBe(DeviceInfoModule.apiLevel);
    expect(Expo.getAndroidId()).toBe(DeviceInfoModule.androidId);
    expect(await Expo.getMaxMemoryAsync()).toBe(DeviceInfoModule.maxMemory);
    expect(
      await Expo.hasPlatformFeatureAsync('android.hardware.touchscreen')
    ).toBe(true);
  });

  test('iOS-only methods are unavailable', async () => {
    expect(Expo.modelId).toBeNull();
    expect(await codeOf(Expo.getAppleStoreEnvironmentAsync)).toBe(
      'ERR_UNAVAILABLE'
    );
  });
});
