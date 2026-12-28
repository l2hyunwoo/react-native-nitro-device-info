---
description: "React Native examples for platform-specific values, caching, adaptive layouts, and error handling."
---

# Advanced Usage Examples

Code for values that differ by platform, for your own hooks, and for errors. If you only need to read a value, start with [Basic Usage](/examples/basic-usage).

## Platform-Specific Code

### Conditional Logic Based on Platform

Many APIs have a real value on only one platform. Check `Platform.OS` before you read them, so that you do not store or show a fallback value:

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getDeviceDetails() {
  if (Platform.OS === 'ios') {
    return {
      hasNotch: DeviceInfoModule.getHasNotch(),
      hasDynamicIsland: DeviceInfoModule.getHasDynamicIsland(),
      isDisplayZoomed: DeviceInfoModule.isDisplayZoomed,
      brightness: DeviceInfoModule.getBrightness(),
    };
  }
  return {
    apiLevel: DeviceInfoModule.apiLevel,
    securityPatch: DeviceInfoModule.securityPatch,
    hasGms: DeviceInfoModule.getHasGms(),
    hasHms: DeviceInfoModule.getHasHms(),
  };
}
```

### Android-Specific Features

`getHasGms()` returns `false` if your app does not contain [`play-services-base`](/api/platform-specific#gethasgms-boolean), even on a device with Google Play Services.

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getAndroidDetails() {
  if (Platform.OS !== 'android') {
    return null;
  }

  return {
    // API Level
    apiLevel: DeviceInfoModule.apiLevel,

    // Build Information
    androidId: DeviceInfoModule.androidId,
    securityPatch: DeviceInfoModule.securityPatch,
    fingerprint: DeviceInfoModule.fingerprint,

    // ABIs (CPU architectures)
    supportedAbis: DeviceInfoModule.supportedAbis,
    supported32BitAbis: DeviceInfoModule.supported32BitAbis,
    supported64BitAbis: DeviceInfoModule.supported64BitAbis,

    // Mobile Services
    hasGooglePlayServices: DeviceInfoModule.getHasGms(),
    hasHuaweiMobileServices: DeviceInfoModule.getHasHms(),

    // Device State
    isAirplaneMode: DeviceInfoModule.getIsAirplaneMode(),
    isLowRamDevice: DeviceInfoModule.isLowRamDevice,

    // System Features
    hasNfc: DeviceInfoModule.hasSystemFeature('android.hardware.nfc'),
    hasBluetooth: DeviceInfoModule.hasSystemFeature('android.hardware.bluetooth'),

    // All Available Features
    availableFeatures: DeviceInfoModule.systemAvailableFeatures,
  };
}
```

### iOS-Specific Features

`getDeviceToken()` rejects when it cannot get a token, so handle that case:

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

async function getIOSDetails() {
  if (Platform.OS !== 'ios') {
    return null;
  }

  return {
    // Display Features
    hasNotch: DeviceInfoModule.getHasNotch(),
    hasDynamicIsland: DeviceInfoModule.getHasDynamicIsland(),
    isDisplayZoomed: DeviceInfoModule.isDisplayZoomed,

    // Screen Brightness
    brightness: DeviceInfoModule.getBrightness(),

    // DeviceCheck Token (async, requires network)
    deviceToken: await DeviceInfoModule.getDeviceToken().catch(() => null),

    // Write the current IDFV to the local app-specific Keychain item
    syncedUniqueId: await DeviceInfoModule.syncUniqueId(),
  };
}
```

## Performance Optimization

### Caching Expensive Operations

The library already keeps some values for a short time. `getIpAddressSync()` and `getCarrierSync()`, for example, reuse a value for 5 seconds. To keep a value longer, store it yourself:

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

let cached: { value: string; time: number } | undefined;

export async function getCachedIpAddress(ttlMs = 60_000): Promise<string> {
  if (cached && Date.now() - cached.time < ttlMs) {
    return cached.value;
  }

  const value = await DeviceInfoModule.getIpAddress();
  cached = { value, time: Date.now() };
  return value;
}
```

A cached address can be out of date after the device changes networks.

### Batch Async Calls

Start the calls together instead of waiting for each one:

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

async function fetchAllNetworkInfo() {
  const [ipAddress, macAddress, carrier, locationEnabled, headphones] =
    await Promise.all([
      DeviceInfoModule.getIpAddress(),
      DeviceInfoModule.getMacAddress(),
      DeviceInfoModule.getCarrier(),
      DeviceInfoModule.isLocationEnabled(),
      DeviceInfoModule.isHeadphonesConnected(),
    ]);

  return {
    ipAddress,
    macAddress,
    carrier,
    locationEnabled,
    headphones,
  };
}
```

### Use Synchronous Variants

Some Promise methods also have a synchronous version. It saves you the `await`, but the thread that calls it waits for the result:

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getNetworkInfoSync() {
  return {
    // Reused for 5 seconds
    ipAddress: DeviceInfoModule.getIpAddressSync(),
    carrier: DeviceInfoModule.getCarrierSync(),

    // Install times
    firstInstallTime: DeviceInfoModule.firstInstallTimeSync,
    lastUpdateTime: DeviceInfoModule.lastUpdateTimeSync, // -1 on iOS

    // Read from the system on each call
    isLocationEnabled: DeviceInfoModule.getIsLocationEnabled(),
    isHeadphonesConnected: DeviceInfoModule.getIsHeadphonesConnected(),
  };
}
```

## React Hooks

### Built-in Hooks (Recommended)

Use the built-in hooks before you write your own. They follow native events and clean up after themselves:

```tsx
import { Text, View } from 'react-native';
import {
  useBatteryLevel,
  useBatteryLevelIsLow,
  useBrightness,
  useIsHeadphonesConnected,
  usePowerState,
} from 'react-native-nitro-device-info';

export function DeviceMonitor() {
  const batteryLevel = useBatteryLevel();        // 0.0 - 1.0, or null
  const lowBattery = useBatteryLevelIsLow();     // the level when low, otherwise null
  const powerState = usePowerState();            // { batteryLevel, batteryState, lowPowerMode }
  const headphones = useIsHeadphonesConnected(); // boolean
  const brightness = useBrightness();            // 0.0 - 1.0 on iOS, -1 on Android

  return (
    <View>
      <Text>
        Battery: {batteryLevel !== null
          ? `${Math.round(batteryLevel * 100)}%`
          : 'Loading or unavailable'}
      </Text>
      <Text>Charging: {powerState.batteryState === 'charging' ? 'Yes' : 'No'}</Text>
      <Text>Headphones: {headphones ? 'Connected' : 'Disconnected'}</Text>
      {brightness !== null && brightness >= 0 && (
        <Text>Brightness: {Math.round(brightness * 100)}%</Text>
      )}
      {lowBattery !== null && <Text>⚠️ Low Battery Warning!</Text>}
    </View>
  );
}
```

The [React Hooks Guide](/guide/react-hooks) covers all of the hooks and when each one updates.

### Custom Hooks for Extended Functionality

If no built-in hook fits, write your own.

#### Custom Device Info Hook

This hook puts the values that a screen needs into one object. The IP address is `undefined` until it is loaded.

```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { DeviceInfoModule, useBatteryLevel } from 'react-native-nitro-device-info';

type DeviceSummary = {
  brand: string;
  model: string;
  systemVersion: string;
  batteryLevel: number | null;
  ipAddress: string | undefined;
};

export function useDeviceSummary(): DeviceSummary {
  const [ipAddress, setIpAddress] = useState<string>();
  const batteryLevel = useBatteryLevel();

  useEffect(() => {
    DeviceInfoModule.getIpAddress()
      .then(setIpAddress)
      .catch(() => setIpAddress(undefined));
  }, []);

  return {
    brand: DeviceInfoModule.brand,
    model: DeviceInfoModule.model,
    systemVersion: DeviceInfoModule.systemVersion,
    batteryLevel,
    ipAddress,
  };
}

// Usage
export function DeviceLabel() {
  const device = useDeviceSummary();

  return <Text>Running on {device.brand} {device.model}</Text>;
}
```

#### Custom Battery Monitoring Hook

If you need to do something else when a value changes, such as writing a log, subscribe to the event listener yourself. Return the unsubscribe function from the effect so that the listener is removed.

```tsx
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { PowerState } from 'react-native-nitro-device-info';

// Custom hook that also logs each change
export function useBatteryMonitor() {
  const [powerState, setPowerState] = useState<PowerState>(() =>
    DeviceInfoModule.getPowerState()
  );

  useEffect(() => {
    const unsubscribe = DeviceInfoModule.addPowerStateListener((state) => {
      console.log('Power state changed', state);
      setPowerState(state);
    });
    // Read again, because the state can change before the listener is added.
    setPowerState(DeviceInfoModule.getPowerState());

    return unsubscribe;
  }, []);

  return powerState;
}

// Usage
export function BatteryMonitor() {
  const { batteryLevel, batteryState, lowPowerMode } = useBatteryMonitor();

  return (
    <View>
      <Text>
        Battery: {batteryLevel < 0
          ? 'Unavailable'
          : `${(batteryLevel * 100).toFixed(0)}%`}
      </Text>
      <Text>Status: {batteryState}</Text>
      {lowPowerMode && <Text>Low Power Mode Active</Text>}
    </View>
  );
}
```

The [event listeners](/api/events#event-listeners-10-apis) page lists the other events.

#### Memory Monitoring Hook

No event reports how much memory your app uses, so this hook reads it on a timer. Choose an interval that is as long as your screen allows.

```tsx
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function readMemory() {
  const total = DeviceInfoModule.totalMemory;
  const used = DeviceInfoModule.getUsedMemory();
  if (total <= 0 || used <= 0) {
    return null; // Not available on this platform
  }
  return { total, used, usedPercentage: (used / total) * 100 };
}

export function useMemoryMonitor(intervalMs = 1000) {
  const [memory, setMemory] = useState(readMemory);

  useEffect(() => {
    const interval = setInterval(() => setMemory(readMemory()), intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);

  return memory;
}

// Usage
export function MemoryMonitor() {
  const memory = useMemoryMonitor(1000); // Update every second

  if (memory === null) {
    return <Text>Memory: unavailable</Text>;
  }

  return (
    <View>
      <Text>Used: {(memory.used / 1024 / 1024).toFixed(0)} MB</Text>
      <Text>Total: {(memory.total / 1024 / 1024).toFixed(0)} MB</Text>
      <Text>Usage: {memory.usedPercentage.toFixed(1)}%</Text>
    </View>
  );
}
```

## Adaptive UI Based on Device

### Responsive Layout

This layout has wider margins on tablets:

```tsx
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export function AdaptiveLayout({ children }: { children: ReactNode }) {
  return (
    <View style={[
      styles.container,
      DeviceInfoModule.isTablet && styles.tabletContainer,
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  tabletContainer: {
    padding: 32,
    maxWidth: 768,
    alignSelf: 'center',
  },
});
```

Do not use `isTablet` to follow the window size, for example in split screen. Use `useWindowDimensions()` from React Native.

Do not add a fixed padding for the notch. Use safe area insets, for example from `react-native-safe-area-context`, because `getHasNotch()` finds only iPhones and does not tell the size of the notch.

### Feature Detection UI

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export function FeatureAwareUI() {
  return (
    <View>
      {DeviceInfoModule.getHasDynamicIsland() && (
        <Text>🏝️ Dynamic Island Detected</Text>
      )}
      {DeviceInfoModule.getHasNotch() && <Text>📱 Notch Detected</Text>}
      {!DeviceInfoModule.isCameraPresent && (
        <Text>⚠️ No Camera Available</Text>
      )}
    </View>
  );
}
```

`getHasNotch()` is `false` on an iPhone with a Dynamic Island, so only one of the two lines appears.

## Error Handling

### Graceful Async Error Handling

A missing value and an error are not the same. `getIpAddress()` and `getCarrier()` resolve even when there is no value, so check the result. The example also catches errors from these calls, so that one failed call does not lose the other values. `getDeviceToken()` rejects on Android and web, and on iOS when it cannot get a token, so catch the error.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function orNull(value: string): string | null {
  return ['', 'unknown', '--'].includes(value) ? null : value;
}

async function readDeviceToken(): Promise<string | null> {
  try {
    return await DeviceInfoModule.getDeviceToken();
  } catch (error) {
    console.log('DeviceCheck not available:', error);
    return null;
  }
}

async function getDeviceInfoSafely() {
  const [ipAddress, carrier, deviceToken] = await Promise.all([
    DeviceInfoModule.getIpAddress().then(orNull).catch(() => null),
    DeviceInfoModule.getCarrier().then(orNull).catch(() => null),
    readDeviceToken(),
  ]);

  return {
    brand: DeviceInfoModule.brand,
    model: DeviceInfoModule.model,
    ipAddress,
    carrier,
    deviceToken,
  };
}
```

### TypeScript Type Guards

`BatteryState` is one of four strings. With the `never` line, TypeScript reports an error if a case is missing.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { BatteryState } from 'react-native-nitro-device-info';

function getBatteryStatusMessage(state: BatteryState): string {
  switch (state) {
    case 'charging':
      return '⚡ Charging';
    case 'full':
      return '✅ Fully Charged';
    case 'unplugged':
      return '🔋 On Battery';
    case 'unknown':
      return '❓ Unknown';
    default: {
      const unhandled: never = state;
      return unhandled;
    }
  }
}

function checkBattery() {
  const powerState = DeviceInfoModule.getPowerState();
  console.log(getBatteryStatusMessage(powerState.batteryState));
}
```

## Advanced Android Features

### Check System Features

Pass an Android feature name to `hasSystemFeature()`. It returns `false` on other platforms.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getAndroidCapabilities() {
  return {
    hasNfc: DeviceInfoModule.hasSystemFeature('android.hardware.nfc'),
    hasBluetooth: DeviceInfoModule.hasSystemFeature('android.hardware.bluetooth'),
    hasWifi: DeviceInfoModule.hasSystemFeature('android.hardware.wifi'),
    hasCamera: DeviceInfoModule.hasSystemFeature('android.hardware.camera'),
    hasCameraFlash: DeviceInfoModule.hasSystemFeature('android.hardware.camera.flash'),
    hasFingerprint: DeviceInfoModule.hasSystemFeature('android.hardware.fingerprint'),
    hasGps: DeviceInfoModule.hasSystemFeature('android.hardware.location.gps'),
  };
}
```

### Location Providers

The list has only the providers that are turned on:

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getLocationCapabilities() {
  const providers = DeviceInfoModule.getAvailableLocationProviders();

  return {
    hasGps: providers.includes('gps'),
    hasNetwork: providers.includes('network'),
    hasFused: providers.includes('fused'),
  };
}
```

## Complete Advanced Example

This screen combines direct reads, a hook for the battery, calls that load after the screen opens, and values that differ by platform. The memory value changes only when the screen renders again. To refresh it at an interval, use the `useMemoryMonitor` hook in [Custom Hooks for Extended Functionality](#custom-hooks-for-extended-functionality):

```tsx
import { useEffect, useState, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DeviceInfoModule, usePowerState } from 'react-native-nitro-device-info';

const MB = 1024 ** 2;
const GB = 1024 ** 3;

function orUnavailable(value: string): string {
  return ['', 'unknown', '--'].includes(value) ? 'Unavailable' : value;
}

export default function AdvancedDeviceInfo() {
  const [network, setNetwork] = useState({
    ipAddress: 'Loading...',
    carrier: 'Loading...',
  });

  // Updates when the system reports a change
  const { batteryLevel, batteryState, lowPowerMode } = usePowerState();

  // Fetch async data on mount
  useEffect(() => {
    Promise.all([
      DeviceInfoModule.getIpAddress(),
      DeviceInfoModule.getCarrier(),
    ])
      .then(([ipAddress, carrier]) => {
        setNetwork({
          ipAddress: orUnavailable(ipAddress),
          carrier: orUnavailable(carrier),
        });
      })
      .catch((error) => {
        console.error('Failed to fetch async data:', error);
      });
  }, []);

  const totalMemory = DeviceInfoModule.totalMemory;
  const usedMemory = DeviceInfoModule.getUsedMemory();

  const platformInfo = Platform.OS === 'ios' ? {
    hasNotch: DeviceInfoModule.getHasNotch(),
    hasDynamicIsland: DeviceInfoModule.getHasDynamicIsland(),
    brightness: DeviceInfoModule.getBrightness(),
  } : {
    apiLevel: DeviceInfoModule.apiLevel,
    hasGms: DeviceInfoModule.getHasGms(),
    isAirplaneMode: DeviceInfoModule.getIsAirplaneMode(),
  };

  return (
    <ScrollView style={styles.container}>
      <Section title="Device">
        <Info label="Brand" value={DeviceInfoModule.brand} />
        <Info label="Model" value={DeviceInfoModule.model} />
        <Info label="Device ID" value={DeviceInfoModule.deviceId} />
        <Info label="Tablet" value={DeviceInfoModule.isTablet ? 'Yes' : 'No'} />
      </Section>

      <Section title="Power">
        <Info
          label="Battery"
          value={batteryLevel === undefined || batteryLevel < 0
            ? 'Loading or unavailable'
            : `${(batteryLevel * 100).toFixed(0)}%`}
        />
        <Info label="Status" value={batteryState ?? 'unknown'} />
        {lowPowerMode && <Info label="Low Power Mode" value="Active" />}
      </Section>

      <Section title="Memory">
        <Info
          label="Total RAM"
          value={totalMemory > 0
            ? `${(totalMemory / GB).toFixed(1)} GB`
            : 'Unavailable'}
        />
        <Info
          label="Used by this app"
          value={usedMemory > 0
            ? `${(usedMemory / MB).toFixed(0)} MB`
            : 'Unavailable'}
        />
      </Section>

      <Section title="Network">
        <Info label="IP Address" value={network.ipAddress} />
        <Info label="Carrier" value={network.carrier} />
      </Section>

      <Section title={`${Platform.OS} Specific`}>
        {Object.entries(platformInfo).map(([key, value]) => (
          <Info key={key} label={key} value={String(value)} />
        ))}
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}:</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontWeight: '600',
    marginRight: 8,
  },
  value: {
    flex: 1,
  },
});
```

## Next Steps

- [React Hooks](/guide/react-hooks): follow values that change
- [API Reference](/api/device-info): all properties and methods
- [Type Definitions](/api/types): the TypeScript types
- [Migration Guide](/api/migration): move from another library
