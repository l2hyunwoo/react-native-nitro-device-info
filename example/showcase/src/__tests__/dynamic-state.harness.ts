/**
 * E2E Tests: Dynamic Device State APIs
 *
 * Tests for dynamic APIs that return runtime values (battery, memory, storage).
 * These values change over time but should always be within valid ranges.
 */

import { describe, test, expect } from 'react-native-harness';
import { Platform } from 'react-native';
import { DeviceInfoModule } from '@nitro-device-info/react-native';
import { isValidPowerState, isValidBcp47 } from './types';

describe('Dynamic State APIs - Battery', () => {
  test('getBatteryLevel returns a valid reading or the unavailable sentinel', () => {
    const level = DeviceInfoModule.getBatteryLevel();
    expect(typeof level).toBe('number');
    expect(level === -1 || (level >= 0 && level <= 1)).toBe(true);
  });

  test('getPowerState returns valid PowerState object', () => {
    const state = DeviceInfoModule.getPowerState();

    expect(state).toBeDefined();
    expect(typeof state).toBe('object');
    expect(isValidPowerState(state)).toBe(true);

    expect(typeof state.batteryLevel).toBe('number');
    expect(
      state.batteryLevel === -1 ||
        (state.batteryLevel >= 0 && state.batteryLevel <= 1)
    ).toBe(true);

    expect(['unknown', 'unplugged', 'charging', 'full']).toContain(
      state.batteryState
    );

    expect(typeof state.lowPowerMode).toBe('boolean');
  });
});

describe('Dynamic State APIs - Memory', () => {
  test('getUsedMemory returns positive number', () => {
    const memory = DeviceInfoModule.getUsedMemory();
    expect(typeof memory).toBe('number');
    expect(memory).toBeGreaterThan(0);

    // Memory should be at least 1MB (reasonable minimum for any app)
    expect(memory).toBeGreaterThan(1024 * 1024);
  });

  test('totalMemory returns positive number', () => {
    const totalMemory = DeviceInfoModule.totalMemory;
    expect(typeof totalMemory).toBe('number');
    expect(totalMemory).toBeGreaterThan(0);

    // Total memory should be at least 512MB (minimum reasonable device)
    expect(totalMemory).toBeGreaterThan(512 * 1024 * 1024);
  });

  test('usedMemory is less than or equal to totalMemory', () => {
    const usedMemory = DeviceInfoModule.getUsedMemory();
    const totalMemory = DeviceInfoModule.totalMemory;

    expect(usedMemory).toBeLessThanOrEqual(totalMemory);
  });

  test('maxMemory is a valid limit for the platform', () => {
    const maxMemory = DeviceInfoModule.maxMemory;
    expect(typeof maxMemory).toBe('number');

    if (Platform.OS === 'ios') {
      // Jetsam limit: footprint plus remaining headroom, or -1 when unavailable.
      expect(
        maxMemory === -1 || maxMemory > DeviceInfoModule.getUsedMemory()
      ).toBe(true);
    } else {
      // Java heap limit; process PSS from getUsedMemory() can exceed it.
      expect(maxMemory).toBeGreaterThan(0);
    }
  });
});

describe('Dynamic State APIs - Storage', () => {
  test('getFreeDiskStorage returns positive number', () => {
    const freeStorage = DeviceInfoModule.getFreeDiskStorage();
    expect(typeof freeStorage).toBe('number');
    expect(freeStorage).toBeGreaterThan(0);

    // Free storage should be at least 100MB (simulators usually have plenty)
    expect(freeStorage).toBeGreaterThan(100 * 1024 * 1024);
  });

  test('totalDiskCapacity returns positive number', () => {
    const totalCapacity = DeviceInfoModule.totalDiskCapacity;
    expect(typeof totalCapacity).toBe('number');
    expect(totalCapacity).toBeGreaterThan(0);

    // Total capacity should be at least 1GB (minimum simulator storage)
    expect(totalCapacity).toBeGreaterThan(1024 * 1024 * 1024);
  });

  test('freeDiskStorage is less than or equal to totalDiskCapacity', () => {
    const freeStorage = DeviceInfoModule.getFreeDiskStorage();
    const totalCapacity = DeviceInfoModule.totalDiskCapacity;

    expect(freeStorage).toBeLessThanOrEqual(totalCapacity);
  });
});

describe('Dynamic State APIs - Localization', () => {
  test('systemLanguage returns BCP 47 format string', () => {
    const language = DeviceInfoModule.systemLanguage;
    expect(typeof language).toBe('string');
    expect(language.length).toBeGreaterThan(0);

    // Should be valid BCP 47 format (e.g., "en", "en-US", "ko-KR")
    expect(isValidBcp47(language)).toBe(true);
  });
});
