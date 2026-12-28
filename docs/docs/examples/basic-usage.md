---
description: "Short React Native examples that read device, battery, storage, app, and network values."
---

# Basic Usage Examples

Copy one of these examples when you need device, battery, storage, app, or network values.

## Getting Started

Every example imports this module. [Install the library](/guide/getting-started) and rebuild your app first.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## Simple Device Information

### Accessing Device Properties

Read a property to get its value. You do not need `await`.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function showDeviceInfo() {
  console.log('Device ID:', DeviceInfoModule.deviceId);
  console.log('Brand:', DeviceInfoModule.brand);
  console.log('Model:', DeviceInfoModule.model);
  console.log('OS:', DeviceInfoModule.systemName);
  console.log('OS Version:', DeviceInfoModule.systemVersion);
}

showDeviceInfo();
// Output on an iPhone 13 Pro:
// Device ID: iPhone14,2
// Brand: Apple
// Model: iPhone 13 Pro
// OS: iOS
// OS Version: 18.0
```

On Android, `model` is the device code name, such as `"panther"`, and `deviceId` is the product name, such as `"Pixel 7"`.

### Basic React Component

These values do not change while the app runs, so the component can read them directly:

```tsx
import { StyleSheet, Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export default function DeviceInfoCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Device Information</Text>
      <Text>Brand: {DeviceInfoModule.brand}</Text>
      <Text>Model: {DeviceInfoModule.model}</Text>
      <Text>Device ID: {DeviceInfoModule.deviceId}</Text>
      <Text>OS: {DeviceInfoModule.systemName} {DeviceInfoModule.systemVersion}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
});
```

## Device Capabilities

### Check Device Type

`isTablet` tells you the type of the device, not the size of your app's window. For the layout, use the window size from `useWindowDimensions()` in React Native.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getDeviceCategory(): string {
  return DeviceInfoModule.isTablet ? 'Tablet' : 'Not a tablet';
}

console.log(getDeviceCategory());
```

### Check for Specific Features

The notch and Dynamic Island checks find a feature only on iPhones. On Android, `getHasNotch()` and `getHasDynamicIsland()` both always return `false`.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

if (DeviceInfoModule.getHasNotch()) {
  console.log('iPhone with a notch');
}

if (DeviceInfoModule.getHasDynamicIsland()) {
  console.log('iPhone with a Dynamic Island');
}

if (DeviceInfoModule.isCameraPresent) {
  console.log('Camera is available');
}

if (DeviceInfoModule.isEmulator) {
  console.log('Running in a simulator or emulator');
}
```

## Battery Information

These examples read the battery once. To follow it while the screen is open, use the [battery hooks](/guide/react-hooks#battery-monitoring).

### Simple Battery Display

The level is a fraction from `0` to `1`, or `-1` when it cannot be read.

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export default function BatteryIndicator() {
  const batteryLevel = DeviceInfoModule.getBatteryLevel();
  const isCharging = DeviceInfoModule.getIsBatteryCharging();

  const batteryText = batteryLevel < 0
    ? 'Unavailable'
    : `${(batteryLevel * 100).toFixed(0)}%`;

  return (
    <View>
      <Text>Battery: {batteryText}</Text>
      {isCharging && <Text>⚡ Charging</Text>}
    </View>
  );
}
```

`getIsBatteryCharging()` is also `true` when the battery is full and the device is connected to power.

### Battery Level Warning

Check for a missing level first, because `-1` is also less than `0.2`. The limits here are only an example:

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function checkBatteryStatus() {
  const batteryLevel = DeviceInfoModule.getBatteryLevel();

  if (batteryLevel < 0) {
    return 'unavailable';
  }
  if (batteryLevel < 0.2) {
    return 'low';
  }
  if (batteryLevel < 0.5) {
    return 'moderate';
  }
  return 'good';
}

console.log('Battery:', checkBatteryStatus());
```

### Complete Power State

`getPowerState()` returns the level, the charging state, and the low power mode in one call. On Android, low power mode is Battery Saver.

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { PowerState } from 'react-native-nitro-device-info';

export default function PowerStateDisplay() {
  const powerState: PowerState = DeviceInfoModule.getPowerState();

  const batteryText = powerState.batteryLevel < 0
    ? 'Unavailable'
    : `${(powerState.batteryLevel * 100).toFixed(0)}%`;

  return (
    <View>
      <Text>Battery: {batteryText}</Text>
      <Text>Status: {powerState.batteryState}</Text>
      {powerState.lowPowerMode && <Text>🔋 Low Power Mode</Text>}
    </View>
  );
}
```

## System Resources

Memory and storage values are in bytes. When a value cannot be read, you get `-1`, or `0` for some values on iOS. The examples show these as unavailable. On Android, `0` bytes of free storage is a real value: the disk is full.

### Memory Usage Display

`getUsedMemory()` is the memory that your app uses, not the whole device.

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const MB = 1024 ** 2;
const GB = 1024 ** 3;

export default function MemoryInfo() {
  const totalMemory = DeviceInfoModule.totalMemory;
  const usedMemory = DeviceInfoModule.getUsedMemory();

  return (
    <View>
      <Text>
        Total RAM: {totalMemory > 0
          ? `${(totalMemory / GB).toFixed(1)} GB`
          : 'Unavailable'}
      </Text>
      <Text>
        App Memory Usage: {usedMemory > 0
          ? `${(usedMemory / MB).toFixed(0)} MB`
          : 'Unavailable'}
      </Text>
    </View>
  );
}
```

### Storage Information

```tsx
import { Platform, Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

// On Android, 0 bytes means that the disk is full. On iOS, it can mean that the value could not be read.
function formatGB(bytes: number): string {
  const known = Platform.OS === 'android' ? bytes >= 0 : bytes > 0;
  return known ? `${(bytes / 1024 ** 3).toFixed(1)} GB` : 'Unavailable';
}

export default function StorageInfo() {
  return (
    <View>
      <Text>Total Storage: {formatGB(DeviceInfoModule.totalDiskCapacity)}</Text>
      <Text>Free Space: {formatGB(DeviceInfoModule.getFreeDiskStorage())}</Text>
    </View>
  );
}
```

On iOS, Apple allows disk space only for certain uses. See the [privacy manifest section](/guide/getting-started#ios-privacy-manifest).

## Application Information

### App Version Display

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export default function AppVersionInfo() {
  return (
    <View>
      <Text>{DeviceInfoModule.applicationName}</Text>
      <Text>Version: {DeviceInfoModule.version}</Text>
      <Text>Build: {DeviceInfoModule.buildNumber}</Text>
      <Text>Bundle ID: {DeviceInfoModule.bundleId}</Text>
    </View>
  );
}
```

### Readable Version String

`readableVersion` joins the version and the build number, for example to show in a settings screen:

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const version = DeviceInfoModule.readableVersion;
console.log(`App version: ${version}`); // "1.2.3.42"
```

## Network Information (Async)

These methods return a Promise. If the device has no IP address or carrier name, the Promise does not reject. It resolves to `"unknown"` on iOS and `""` on Android, so check the value itself.

### Get IP Address

```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export default function NetworkInfo() {
  const [ipAddress, setIpAddress] = useState('Loading...');

  useEffect(() => {
    DeviceInfoModule.getIpAddress()
      .then((ip) => setIpAddress(ip && ip !== 'unknown' ? ip : 'Unavailable'))
      .catch(() => setIpAddress('Unavailable'));
  }, []);

  return <Text>IP Address: {ipAddress}</Text>;
}
```

### Get Carrier Information

iOS can also give `"--"` in place of a carrier name, so treat it as missing:

```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const MISSING = ['', 'unknown', '--'];

export default function CarrierInfo() {
  const [carrier, setCarrier] = useState('Loading...');

  useEffect(() => {
    DeviceInfoModule.getCarrier()
      .then((name) => setCarrier(MISSING.includes(name) ? 'Unavailable' : name))
      .catch(() => setCarrier('Unavailable'));
  }, []);

  return <Text>Carrier: {carrier}</Text>;
}
```

### Multiple Async Calls

Use `Promise.all` to start the calls together instead of one after another:

```tsx
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

type NetworkState = {
  ipAddress: string;
  carrier: string;
  locationEnabled: boolean;
};

function orUnavailable(value: string): string {
  return ['', 'unknown', '--'].includes(value) ? 'Unavailable' : value;
}

export default function CompleteNetworkInfo() {
  const [networkState, setNetworkState] = useState<NetworkState | null>(null);

  useEffect(() => {
    Promise.all([
      DeviceInfoModule.getIpAddress(),
      DeviceInfoModule.getCarrier(),
      DeviceInfoModule.isLocationEnabled(),
    ])
      .then(([ipAddress, carrier, locationEnabled]) => {
        setNetworkState({
          ipAddress: orUnavailable(ipAddress),
          carrier: orUnavailable(carrier),
          locationEnabled,
        });
      })
      .catch((error) => {
        console.error('Failed to fetch network info:', error);
      });
  }, []);

  if (networkState === null) {
    return <Text>Loading...</Text>;
  }

  return (
    <View>
      <Text>IP: {networkState.ipAddress}</Text>
      <Text>Carrier: {networkState.carrier}</Text>
      <Text>Location: {networkState.locationEnabled ? 'Enabled' : 'Disabled'}</Text>
    </View>
  );
}
```

## Complete Example App

This screen shows the device and storage values right away, follows the battery with a hook, and loads the IP address after it opens:

```tsx
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DeviceInfoModule, useBatteryLevel } from 'react-native-nitro-device-info';

// On Android, 0 bytes means that the disk is full. On iOS, it can mean that the value could not be read.
function formatGB(bytes: number): string {
  const known = Platform.OS === 'android' ? bytes >= 0 : bytes > 0;
  return known ? `${(bytes / 1024 ** 3).toFixed(1)} GB` : 'Unavailable';
}

export default function DeviceInfoScreen() {
  const [ipAddress, setIpAddress] = useState('Loading...');
  const batteryLevel = useBatteryLevel();

  useEffect(() => {
    DeviceInfoModule.getIpAddress()
      .then((ip) => setIpAddress(ip && ip !== 'unknown' ? ip : 'Unavailable'))
      .catch(() => setIpAddress('Unavailable'));
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Device Information</Text>
        <Text>Brand: {DeviceInfoModule.brand}</Text>
        <Text>Model: {DeviceInfoModule.model}</Text>
        <Text>Device ID: {DeviceInfoModule.deviceId}</Text>
        <Text>OS Version: {DeviceInfoModule.systemVersion}</Text>
        <Text>Tablet: {DeviceInfoModule.isTablet ? 'Yes' : 'No'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Status</Text>
        <Text>
          Battery: {batteryLevel === null
            ? 'Loading or unavailable'
            : `${(batteryLevel * 100).toFixed(0)}%`}
        </Text>
        <Text>RAM: {formatGB(DeviceInfoModule.totalMemory)}</Text>
        <Text>Free Storage: {formatGB(DeviceInfoModule.getFreeDiskStorage())}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Network</Text>
        <Text>IP Address: {ipAddress}</Text>
      </View>
    </ScrollView>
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
});
```

## Next Steps

- [Advanced Usage](/examples/advanced-usage): platform-specific values, custom hooks, and errors
- [React Hooks](/guide/react-hooks): follow values that change
- [API Reference](/api/device-info): all properties and methods
- [Type Definitions](/api/types): the TypeScript types
