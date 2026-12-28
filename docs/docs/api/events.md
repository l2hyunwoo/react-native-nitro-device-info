---
description: "Run code when the battery, headphones, or another device value changes, without polling."
---

# Event listeners

Run code when a value changes. In React components, use [hooks](/api/hooks).

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## Event Listeners {#event-listeners-10-apis}

A listener tells you about a change, so you do not need to read a getter again and again. Each `add…Listener()` method returns a function that stops the listener.

```typescript
const unsubscribe = DeviceInfoModule.addPowerStateListener((state) => {
  console.log(state.batteryLevel, state.batteryState, state.lowPowerMode);
});
const current = DeviceInfoModule.getPowerState();

unsubscribe();
```

All listeners follow the same rules:

- The listener runs on the JavaScript thread, and only when the value changed. `addMemoryPressureListener()` is the exception: it reports every request.
- The listener does not receive the current value when you subscribe. Subscribe first, then read the getter.
- Each call adds its own subscription, even with the same function.
- The returned function removes that subscription. You can call it more than once. A call that is already queued can still arrive after it.
- The library registers a system observer only while at least one listener is subscribed. A JavaScript reload removes all listeners.
- An error thrown in a listener is reported like any other uncaught JavaScript error. React Native then drops JavaScript work that is already queued, which can include calls to other listeners. All subscriptions stay active for the next change.

### `addPowerStateListener(listener: (state: PowerState) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.10.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Called when the battery level, charging state, or low power mode changes. Receives the same value as `getPowerState()`. iOS reports battery level changes at most once a minute. On web, it needs the Battery Status API.

### `addChargingStateListener(listener: (state: ChargingState) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Called when the charging status or the power source changes, but not when only the battery level changes. Receives the same value as `getChargingState()`. On web, it needs the Battery Status API.

### `addLowPowerModeListener(listener: (enabled: boolean) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.10.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when iOS Low Power Mode or Android Battery Saver is turned on or off. Never called on web.

### `addHeadphonesListener(listener: (state: HeadphonesState) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.10.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when wired or Bluetooth headphones connect or disconnect. Never called on web.

```typescript
const unsubscribe = DeviceInfoModule.addHeadphonesListener(({ wired, bluetooth }) => {
  console.log(wired, bluetooth);
});
```

### `addBrightnessListener(listener: (brightness: number) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.10.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when the screen brightness changes. Receives the same value as `getBrightness()`. Never called on Android or web.

### `addRefreshRateListener(listener: (refreshRate: number) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when the refresh rate of the main display changes. Receives the same value as `getRefreshRate()`. Never called on iOS or web.

### `addLocationEnabledListener(listener: (enabled: boolean) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.10.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when the system location services are turned on or off. This is not the app's location permission. On iOS, the change can arrive when the app returns from Settings. Never called on web.

### `addThermalStateListener(listener: (state: ThermalState) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 29+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when the thermal state changes. Receives the same value as `getThermalState()`. An Android change between two steps with the same value, such as `LIGHT` to `MODERATE`, is not reported. Never called below Android 10 (API 29) or on web.

### `addMemoryPressureListener(listener: (level: MemoryPressureLevel) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+: limited</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when the system asks the app to free memory. This is a request, not a state, so there is no getter, and the listener is called every time, even with the same level. Never called on web.

```typescript
const unsubscribe = DeviceInfoModule.addMemoryPressureListener((level) => {
  imageCache.trim();
  if (level === 'critical') {
    imageCache.clear();
  }
});
```

| Level | iOS | Android |
| --- | --- | --- |
| `moderate` | Not used | `TRIM_MEMORY_RUNNING_MODERATE`, `RUNNING_LOW`, `BACKGROUND`, `MODERATE` |
| `critical` | Memory warning | `TRIM_MEMORY_RUNNING_CRITICAL`, `COMPLETE`, `onLowMemory()` |

:::warning
Since Android 14 (API 34), the system sends only `TRIM_MEMORY_BACKGROUND`, to apps in the background. An app on screen gets no request. To check memory there, read `getAvailableMemory()` before heavy work.
:::

### `addFoldPostureListener(listener: (posture: FoldPosture) => void): () => void`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 27.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when a foldable device is opened or closed. Receives the same value as [`getFoldPosture()`](/api/device#getfoldposture-promisefoldposture). While the device moves, you can also get the postures in between, such as `halfOpen` before `closed`.

While the app is in the background, the listener is not called. If Android locks the device when it closes, you get `closed` after the user unlocks it and returns to the app.

```typescript
const unsubscribe = DeviceInfoModule.addFoldPostureListener((posture) => {
  setTabletop(posture === 'halfOpen');
});
```

The screen size can change a moment after the posture. For layout, use `useWindowDimensions()` from React Native.
