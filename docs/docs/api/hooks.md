---
description: "Reference for useBatteryLevel, usePowerState, and the other React hooks, with platform support."
---

# React Hooks

These hooks give a React component the current value and render it again when the value changes. They listen to native events and use no timers.

The first render has no value yet, because a hook reads it after the component mounts. [Update sources and initial values](/guide/react-hooks#update-sources-and-initial-values) lists what each hook returns until then.

This page describes the hooks from `react-native-nitro-device-info`. The headphone hooks from `/compat` return `{ loading, result }` instead of a `boolean`. The hooks work on web from v1.8.0.

## Import

```typescript
import {
  useBatteryLevel,
  useBatteryLevelIsLow,
  usePowerState,
  useIsHeadphonesConnected,
  useIsWiredHeadphonesConnected,
  useIsBluetoothHeadphonesConnected,
  useBrightness,
} from 'react-native-nitro-device-info';
```

---

## Battery Hooks

### `useBatteryLevel()`

<span class="rp-badge rp-badge--tip">Since v1.4.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Follow the battery level.

```typescript
function useBatteryLevel(): number | null
```

**Returns**: The battery level, from `0` to `1`. It is `null` before the first read, **and also when the device cannot tell its battery level**, for example on an iOS simulator or Apple TV. In that case it stays `null`, so show a text such as "unavailable" instead of a loading indicator that never ends.

**Example**:

```tsx
import { Text } from 'react-native';
import { useBatteryLevel } from 'react-native-nitro-device-info';

function BatteryIndicator() {
  const batteryLevel = useBatteryLevel();

  if (batteryLevel === null) {
    return <Text>Battery: unavailable</Text>;
  }

  return <Text>Battery: {Math.round(batteryLevel * 100)}%</Text>;
}
```

---

### `useBatteryLevelIsLow()`

<span class="rp-badge rp-badge--tip">Since v1.4.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get the battery level only while the battery is low. Use it to show a warning.

```typescript
function useBatteryLevelIsLow(): number | null
```

**Returns**: The battery level when it is below the limit. Otherwise `null`, also when the level cannot be read, so such a device never shows the warning.

**Limits**:
- **iOS**: 20%, the level at which iOS offers Low Power Mode
- **Android**: 15%, the level of the Android low battery warning

**Example**:

```tsx
import { Text, View } from 'react-native';
import { useBatteryLevelIsLow } from 'react-native-nitro-device-info';

function LowBatteryWarning() {
  const lowBattery = useBatteryLevelIsLow();

  if (lowBattery !== null) {
    return (
      <View>
        <Text>Low Battery: {Math.round(lowBattery * 100)}%</Text>
      </View>
    );
  }

  return null;
}
```

---

### `usePowerState()`

<span class="rp-badge rp-badge--tip">Since v1.4.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Follow the battery level, the charging status, and low power mode together.

```typescript
function usePowerState(): Partial<PowerState>
```

**Returns**: An object with these properties. On the first render, the object is empty, so all of them are `undefined`.
- `batteryLevel?: number`: The battery level, from `0` to `1`. It is `-1` when the level cannot be read.
- `batteryState?: BatteryState`: The charging status. See [BatteryState](/api/types#batterystate).
- `lowPowerMode?: boolean`: `true` while iOS Low Power Mode or Android Battery Saver is on.

**Example**:

```tsx
import { Text, View } from 'react-native';
import { usePowerState } from 'react-native-nitro-device-info';

function PowerStatus() {
  const powerState = usePowerState();
  const level = powerState.batteryLevel;

  return (
    <View>
      <Text>Level: {level === undefined || level < 0
        ? 'Loading or unavailable'
        : Math.round(level * 100) + '%'}</Text>
      <Text>Status: {powerState.batteryState ?? 'unknown'}</Text>
      <Text>Low Power: {powerState.lowPowerMode ? 'Yes' : 'No'}</Text>
    </View>
  );
}
```

---

## Headphone Hooks

### `useIsHeadphonesConnected()`

<span class="rp-badge rp-badge--tip">Since v1.4.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Follow whether wired or Bluetooth headphones are connected.

```typescript
function useIsHeadphonesConnected(): boolean
```

**Returns**: `true` if any headphones are connected. Otherwise `false`, also on the first render.

**Example**:

```tsx
import { Text } from 'react-native';
import { useIsHeadphonesConnected } from 'react-native-nitro-device-info';

function AudioOutput() {
  const headphonesConnected = useIsHeadphonesConnected();

  return (
    <Text>
      Audio: {headphonesConnected ? 'Headphones' : 'Speaker'}
    </Text>
  );
}
```

---

### `useIsWiredHeadphonesConnected()`

<span class="rp-badge rp-badge--tip">Since v1.4.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Follow whether wired headphones are connected.

```typescript
function useIsWiredHeadphonesConnected(): boolean
```

**Returns**: `true` if wired headphones are connected. Otherwise `false`, also on the first render.

**Example**:

```tsx
import { Text } from 'react-native';
import { useIsWiredHeadphonesConnected } from 'react-native-nitro-device-info';

function WiredAudioStatus() {
  const wiredConnected = useIsWiredHeadphonesConnected();

  return <Text>Wired headphones: {wiredConnected ? 'on' : 'off'}</Text>;
}
```

---

### `useIsBluetoothHeadphonesConnected()`

<span class="rp-badge rp-badge--tip">Since v1.4.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Follow whether Bluetooth headphones are connected. Other Bluetooth audio outputs, such as a speaker, count too.

```typescript
function useIsBluetoothHeadphonesConnected(): boolean
```

**Returns**: `true` if a Bluetooth audio device is connected. Otherwise `false`, also on the first render.

**Example**:

```tsx
import { Text } from 'react-native';
import { useIsBluetoothHeadphonesConnected } from 'react-native-nitro-device-info';

function BluetoothAudioStatus() {
  const bluetoothConnected = useIsBluetoothHeadphonesConnected();

  return <Text>Bluetooth audio: {bluetoothConnected ? 'on' : 'off'}</Text>;
}
```

---

## Display Hooks

### `useBrightness()`

<span class="rp-badge rp-badge--tip">Since v1.4.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Follow the brightness of the screen. Only iOS gives this value.

```typescript
function useBrightness(): number | null
```

**Returns**:
- **iOS**: The brightness, from `0` to `1`. It is `null` on the first render.
- **Android and web**: `-1` after the first render, because the value is not available

**Example**:

```tsx
import { Text } from 'react-native';
import { useBrightness } from 'react-native-nitro-device-info';

function BrightnessIndicator() {
  const brightness = useBrightness();

  if (brightness === null || brightness < 0) {
    return <Text>Brightness: unavailable</Text>;
  }

  return <Text>Brightness: {Math.round(brightness * 100)}%</Text>;
}
```

---

## Platform Support Summary

❌ means that the platform has no such value. After the first render, the hook always returns the value in parentheses.

| Hook | iOS | Android |
|------|-----|---------|
| `useBatteryLevel` | ✅ | ✅ |
| `useBatteryLevelIsLow` | ✅ | ✅ |
| `usePowerState` | ✅ | ✅ |
| `useIsHeadphonesConnected` | ✅ | ✅ |
| `useIsWiredHeadphonesConnected` | ✅ | ✅ |
| `useIsBluetoothHeadphonesConnected` | ✅ | ✅ |
| `useBrightness` | ✅ | ❌ (-1) |

---

## Best Practices

### Handle a missing value {#handle-loading-states}

`null` can mean that the value has not been read yet, or that the device never gives it. The first read follows right after the component mounts, so you do not need a loading indicator. Show nothing, or say that the value is unavailable:

```tsx
const batteryLevel = useBatteryLevel();

if (batteryLevel === null) {
  return null;
}
```

### Memoize Dependent Components

When the value changes, the component that calls the hook renders again with all its children. If a child is slow to render, wrap it in `React.memo` and pass it only the value it needs. `BatteryIcon` below is such a child:

```tsx
import React from 'react';
import { Text } from 'react-native';

const BatteryIcon = React.memo(({ level }: { level: number }) => {
  return <Text>{level > 0.2 ? '🔋' : '🪫'}</Text>;
});

function Parent() {
  const level = useBatteryLevel();
  return level !== null && <BatteryIcon level={level} />;
}
```

### Platform-Specific Handling

Leave out the part of the screen that a platform has no value for. `BrightnessSlider` is a component of your app:

```tsx
import { Platform } from 'react-native';

function BrightnessControl() {
  const brightness = useBrightness();

  if (Platform.OS === 'android') {
    return null; // Not supported on Android
  }

  return <BrightnessSlider value={brightness} />;
}
```

---

## Migration from react-native-device-info

The hooks from `/compat` have the same names and result shapes as in `react-native-device-info`, so you only change the import. Two values differ: when the battery level cannot be read, `react-native-device-info` returns `-1` and `/compat` returns `null`, and `loading` of the headphone hooks is always `false`.

```tsx
// Before (react-native-device-info)
import { useBatteryLevel } from 'react-native-device-info';

// After (compatibility entry point)
import { useBatteryLevel } from 'react-native-nitro-device-info/compat';

// Usage remains identical
const batteryLevel = useBatteryLevel();
```

The [Migration Guide](/api/migration) has the steps for the whole app.
