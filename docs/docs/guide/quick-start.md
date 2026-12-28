---
description: "Read a property, call a method, and await a Promise with react-native-nitro-device-info."
---

# Quick Start

Install the library with [Getting Started](/guide/getting-started) or [Expo Setup](/guide/expo-setup) and rebuild your native app first.

The examples import from the package root. If you want functions in the style of `react-native-device-info`, use the [`/compat` entry point](/api/migration).

## Read a property, call a method, await a Promise

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

// Properties: no parentheses and no await.
const model = DeviceInfoModule.model;
const isTablet = DeviceInfoModule.isTablet;

// Synchronous methods: parentheses, no await.
const batteryLevel = DeviceInfoModule.getBatteryLevel();
const hasGms = DeviceInfoModule.getHasGms();

// Promise-based methods: await inside an async function.
async function readNetworkInfo() {
  try {
    const [ipAddress, carrier] = await Promise.all([
      DeviceInfoModule.getIpAddress(),
      DeviceInfoModule.getCarrier(),
    ]);
    console.log({ ipAddress, carrier });
  } catch (error) {
    console.error('Could not read network information', error);
  }
}

console.log({ model, isTablet, hasGms });
console.log(batteryLevel < 0
  ? 'Battery: unavailable'
  : `Battery: ${Math.round(batteryLevel * 100)}%`);
void readNetworkInfo();
```

`getBatteryLevel()` returns `-1` when the level cannot be read. `getHasGms()` tells whether Google Play Services is available. It returns `false` on iOS, and also on Android if your app does not contain [`play-services-base`](/api/platform-specific#gethasgms-boolean).

A Promise can take a while to settle, so show a loading state if the screen depends on it.

## Display changing values in React

Calling a getter gives you the value at that moment. If the component has to change along with the value, use a hook.

```tsx
import { Text, View } from 'react-native';
import {
  DeviceInfoModule,
  useBatteryLevel,
} from 'react-native-nitro-device-info';

export default function DeviceInfoScreen() {
  const batteryLevel = useBatteryLevel();

  return (
    <View>
      <Text>Model: {DeviceInfoModule.model}</Text>
      <Text>OS: {DeviceInfoModule.systemVersion}</Text>
      <Text>Battery: {batteryLevel === null
        ? 'Loading or unavailable'
        : `${Math.round(batteryLevel * 100)}%`}</Text>
    </View>
  );
}
```

`useBatteryLevel()` reads the level after the component mounts and updates it when the system reports a change. It returns `null` before the first reading, and when the level cannot be read. The [React Hooks Guide](/guide/react-hooks) covers the other hooks.

## Check units and unsupported values

| Value | Unit or meaning | Check before use |
| --- | --- | --- |
| `totalMemory`, `getUsedMemory()` | Bytes. The RAM of the device, and the memory that your app uses now | Not available on every platform |
| `getBatteryLevel()` | Fraction from `0` to `1` | `-1` when it cannot be read |
| `getBrightness()` | Fraction from `0` to `1` on iOS | `-1` on Android |
| `apiLevel` | Android API level | `-1` on iOS |
| `uniqueId` | `identifierForVendor` (IDFV) on iOS, `ANDROID_ID` on Android | It can change, so do not use it as an account or a permanent device ID |

The [DeviceInfo Module](/api/device-info) page has the signatures, caching, permissions, and platform behavior. On the web, you get [the values that a browser can provide](/guide/web-support).

## Next steps

- [Basic Usage](/examples/basic-usage): examples grouped by task
- [API Reference](/api/): all properties, methods, hooks, and types
- [Migration Guide](/api/migration): move from `react-native-device-info`
