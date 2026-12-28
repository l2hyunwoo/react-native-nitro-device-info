# React Hooks Guide

Use these hooks when a component has to change along with the battery, headphones, or screen brightness.

## Overview

A hook reads the value after the component mounts, then updates it when the system sends an event. The hooks do not poll, and they remove their listeners when the component unmounts.

If you need a value only once, read it from [`DeviceInfoModule`](/guide/quick-start) instead.

## Installation

The hooks are part of `@nitro-device-info/react-native`, so there is nothing else to install. If you have not installed the library yet, follow [Getting Started](/guide/getting-started).

## Update sources and initial values

| Hook | Updates when | Initial or unavailable value |
| --- | --- | --- |
| `useBatteryLevel()` | The system reports a new battery level | `null` |
| `useBatteryLevelIsLow()` | The system reports a new battery level | `null`; also returned when the battery is not low |
| `usePowerState()` | Battery level, charging state, or low power mode changes | Initially `{}`; `batteryLevel` can be `undefined` |
| `useIsHeadphonesConnected()`, `useIsWiredHeadphonesConnected()`, `useIsBluetoothHeadphonesConnected()` | Headphones connect or disconnect | Initially `false` |
| `useBrightness()` | Screen brightness changes (iOS) | Initially `null`; always `null` on Android |

The battery is low when its level is **below 20% on iOS and web** or **below 15% on Android**. `useBatteryLevelIsLow()` then returns the level. To use a different limit, compare the value of `useBatteryLevel()` yourself.

The operating system decides when to send an event. For example, iOS reports battery level changes [at most once a minute](https://developer.apple.com/documentation/uikit/uidevice/batteryleveldidchangenotification). On web, only the battery hooks update.

To get the same events outside React, use the [event listeners](/api/events#event-listeners-10-apis). Refresh rate, thermal state, memory pressure, and fold posture have no hook, so use event listeners for them in components too.

Import the hooks from the package root, as in the examples below. The headphone hooks in `/compat` are different: they return `{ loading, result }`. See the [Migration Guide](/api/migration).

## Quick Examples

### Battery Monitoring

Show the battery level and whether the device is charging:

```tsx
import { Text, View } from 'react-native';
import { useBatteryLevel, usePowerState } from '@nitro-device-info/react-native';

export function BatteryWidget() {
  const batteryLevel = useBatteryLevel();
  const powerState = usePowerState();

  return (
    <View>
      <Text>Battery</Text>
      <Text>
        {batteryLevel !== null
          ? `${Math.round(batteryLevel * 100)}%`
          : 'Loading or unavailable'}
      </Text>
      <Text>
        {powerState.batteryState === 'charging' ? '⚡ Charging' : '🔋 Not charging'}
      </Text>
    </View>
  );
}
```

### Low Battery Alerts

Show a warning only while the battery is low:

```tsx
import { Text, View } from 'react-native';
import { useBatteryLevelIsLow } from '@nitro-device-info/react-native';

export function LowBatteryAlert() {
  const lowBattery = useBatteryLevelIsLow();

  // null: the battery is not low, or the level cannot be read
  if (lowBattery === null) {
    return null;
  }

  return (
    <View>
      <Text>⚠️ Low Battery: {Math.round(lowBattery * 100)}%</Text>
      <Text>Please connect your charger</Text>
    </View>
  );
}
```

### Headphone Detection

Show which kind of headphones is connected:

```tsx
import { Text } from 'react-native';
import {
  useIsWiredHeadphonesConnected,
  useIsBluetoothHeadphonesConnected,
} from '@nitro-device-info/react-native';

export function AudioOutputIndicator() {
  const wiredHeadphones = useIsWiredHeadphonesConnected();
  const bluetoothHeadphones = useIsBluetoothHeadphonesConnected();

  if (bluetoothHeadphones) return <Text>🎧 Bluetooth</Text>;
  if (wiredHeadphones) return <Text>🔌 Wired</Text>;
  return <Text>🔊 No headphones</Text>;
}
```

If the kind does not matter, use `useIsHeadphonesConnected()`.

### Brightness Monitoring (iOS)

Show the screen brightness:

```tsx
import { Text } from 'react-native';
import { useBrightness } from '@nitro-device-info/react-native';

export function BrightnessDisplay() {
  const brightness = useBrightness();

  if (brightness === null) {
    return <Text>Brightness is not available</Text>;
  }

  return <Text>Brightness: {Math.round(brightness * 100)}%</Text>;
}
```

## Complete Example: Device Monitor Dashboard

This screen uses all of the hooks, with styles included:

```tsx
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import {
  useBatteryLevel,
  usePowerState,
  useBatteryLevelIsLow,
  useIsHeadphonesConnected,
  useIsWiredHeadphonesConnected,
  useIsBluetoothHeadphonesConnected,
  useBrightness,
} from '@nitro-device-info/react-native';

export function DeviceMonitorDashboard() {
  // Battery hooks
  const batteryLevel = useBatteryLevel();
  const powerState = usePowerState();
  const lowBattery = useBatteryLevelIsLow();

  // Headphone hooks
  const headphones = useIsHeadphonesConnected();
  const wiredHeadphones = useIsWiredHeadphonesConnected();
  const bluetoothHeadphones = useIsBluetoothHeadphonesConnected();

  // Display hooks
  const brightness = useBrightness();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Device Monitor</Text>

      {/* Battery Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔋 Battery</Text>
        <Row label="Level" value={formatPercent(batteryLevel)} />
        <Row label="State" value={powerState.batteryState ?? 'unknown'} />
        <Row label="Low Power Mode" value={powerState.lowPowerMode ? 'Yes' : 'No'} />
        {lowBattery !== null && (
          <View style={styles.warning}>
            <Text style={styles.warningText}>⚠️ Low Battery!</Text>
          </View>
        )}
      </View>

      {/* Audio Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎧 Audio Output</Text>
        <Row label="Any Headphones" value={headphones ? 'Connected' : 'Disconnected'} />
        <Row label="Wired" value={wiredHeadphones ? 'Yes' : 'No'} />
        <Row label="Bluetooth" value={bluetoothHeadphones ? 'Yes' : 'No'} />
      </View>

      {/* Display Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📱 Display</Text>
        <Row
          label="Brightness"
          value={brightness !== null
            ? formatPercent(brightness)
            : 'N/A'
          }
        />
      </View>
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function formatPercent(value: number | null): string {
  if (value === null) return 'Loading or unavailable';
  return `${Math.round(value * 100)}%`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  label: {
    fontWeight: '500',
  },
  value: {
    color: '#666',
  },
  warning: {
    backgroundColor: '#fff3cd',
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  warningText: {
    color: '#856404',
  },
});
```

## Troubleshooting

### Hook returns null indefinitely

First check that the hook is supposed to return a value. `useBatteryLevelIsLow()` stays `null` while the battery is not low, and `useBrightness()` is always `null` on Android.

If `useBatteryLevel()` stays `null`, read the level directly:

```tsx
import { DeviceInfoModule } from '@nitro-device-info/react-native';

console.log('Battery level:', DeviceInfoModule.getBatteryLevel());
```

- **`undefined`**: The device does not report a battery level. This is always the case on tvOS and in browsers without the Battery Status API.
- **An error**: The native module is not in the app that you are running. Rebuild and install the native app, because restarting Metro does not add native code. The hooks print this error to the console and keep their initial value.

### Updates not received

Check that the app is in the foreground. Also give it time: the operating system decides when to report a change.

### Brightness returns null

This is expected on Android. Brightness monitoring works only on iOS.

## See Also

- [Hooks API Reference](/api/hooks): signatures and types of all hooks
- [Migration Guide](/api/migration): move from `react-native-device-info`
- [Basic Usage Examples](/examples/basic-usage): read values without hooks
