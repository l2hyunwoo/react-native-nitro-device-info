# System, battery, and CPU

Read memory, storage, heat, battery, and CPU information.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## System Resources {#system-resources-10-apis}

Read the memory, storage, temperature, and running time of the device.

### `totalMemory: number`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get the total memory (RAM) of the device in bytes.

```typescript
const totalMemory = DeviceInfoModule.totalMemory;
// Example: 6442450944 (6 GB)
console.log(`Total RAM: ${(totalMemory / 1024 / 1024 / 1024).toFixed(1)}GB`);
```

### `getUsedMemory(): number | undefined` {#getusedmemory-number}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how much memory your app uses now, in bytes. On iOS, it is the same number as in the Xcode memory gauge (`phys_footprint`). On Android, it is the PSS of the app: its own memory plus its part of the memory that it shares with other apps.

```typescript
const usedMemory = DeviceInfoModule.getUsedMemory();
// Example: 134217728 (128 MB)
if (usedMemory !== undefined) {
  console.log(`Used Memory: ${(usedMemory / 1024 / 1024).toFixed(0)}MB`);
}
```

### `maxMemory: number | undefined` {#maxmemory-number}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how much memory your app can use at most, in bytes.

```typescript
const maxMemory = DeviceInfoModule.maxMemory;
// Android: max Java heap size
// iOS: memory limit before the system ends the app (jetsam)
//      (getUsedMemory() + os_proc_available_memory())
```

On iOS, `maxMemory` is `undefined` when `os_proc_available_memory()` returns 0: no limit applies (e.g. the Simulator) or the app has already exceeded its limit.

On Android, `maxMemory` and `getUsedMemory()` are not comparable: `maxMemory` is the Java heap limit, while `getUsedMemory()` is the PSS of the whole process, including native memory. `getUsedMemory() / maxMemory` is only meaningful on iOS.

### `totalDiskCapacity: number | undefined` {#totaldiskcapacity-number}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get total internal storage size in bytes.

```typescript
const totalDisk = DeviceInfoModule.totalDiskCapacity;
// Example: 128849018880 (120 GB)
if (totalDisk !== undefined) {
  console.log(`Total Storage: ${(totalDisk / 1024 / 1024 / 1024).toFixed(0)}GB`);
}
```

### `getFreeDiskStorage(): number | undefined` {#getfreediskstorage-number}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the free storage space in bytes.

```typescript
const freeDisk = DeviceInfoModule.getFreeDiskStorage();
// Example: 51539607552 (48 GB)
if (freeDisk !== undefined) {
  console.log(`Free Storage: ${(freeDisk / 1024 / 1024 / 1024).toFixed(1)}GB`);
}
```

### `getAvailableMemory(): number | undefined` {#getavailablememory-number}

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get available memory in bytes. The two platforms measure different things:

- **Android**: free memory of the whole device (`MemoryInfo.availMem`).
- **iOS**: memory this app can still use before the system ends it (`os_proc_available_memory()`). Returns `undefined` when no limit applies (e.g. the Simulator) or the app has already exceeded its limit.

```typescript
const available = DeviceInfoModule.getAvailableMemory();
if (available !== undefined) {
  console.log(`Available: ${(available / 1024 / 1024).toFixed(0)}MB`);
}
```

### `getThermalState(): ThermalState`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 29+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how hot the device is. Below Android 10 (API 29) and on web, it returns `"unknown"`.

| Value | iOS | Android | What to do |
| --- | --- | --- | --- |
| `nominal` | `nominal` | `NONE` | Nothing |
| `fair` | `fair` | `LIGHT`, `MODERATE` | Postpone work that can wait |
| `serious` | `serious` | `SEVERE` | Do less work, for example lower the frame rate |
| `critical` | `critical` | `CRITICAL`, `EMERGENCY`, `SHUTDOWN` | Stop everything that is not essential |

To follow changes, use [`addThermalStateListener()`](/api/events#addthermalstatelistenerlistener-state-thermalstate--void---void).

### `getThermalHeadroom(forecastSeconds: number): number | undefined` {#getthermalheadroomforecastseconds-number-number}

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 30+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how close the device is to severe thermal throttling, now (`0`) or up to `60` seconds ahead. `1.0` is the point where `getThermalState()` becomes `serious`. The value can be greater than `1.0`.

```typescript
const headroom = DeviceInfoModule.getThermalHeadroom(10);
if (headroom !== undefined && headroom >= 0.9) {
  lowerFrameRate(); // Severe throttling is close
}
```

- Returns `undefined` on iOS, on web, below Android 11 (API 30), and on devices without thermal data.
- Call it at most once per second. Android gives no value for faster calls, and the result is then `undefined`.
- Android needs a few seconds of samples after the first call before it can forecast. Until then you get the current headroom.

### `getUptime(): number`

<span class="rp-badge rp-badge--tip">Since v1.4.2</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how long the device was awake since it started, in milliseconds. The clock stops while the device sleeps, as in `getUptimeAsync()` of `expo-device`. Use it to measure the time between two events in your app.

On iOS, use this clock only for app-event timing: elapsed time or timers (`35F9.1`), or app-event uptime converted into an absolute timestamp using `startupTime` (`8FFB.1`). These codes are the reasons for using the API that the library declares in its [iOS privacy manifest](../guide/getting-started.md#ios-privacy-manifest). Do not display or collect raw uptime as general device information, send it off-device, or use it for fingerprinting. Only elapsed time between app events or the resulting absolute app-event timestamps may be sent off-device.

```typescript
const startedAt = DeviceInfoModule.getUptime();
const usedMemory = DeviceInfoModule.getUsedMemory();
const elapsedMs = DeviceInfoModule.getUptime() - startedAt;
console.log({ usedMemory, elapsedMs });
```

The value comes from `systemUptime` on iOS and from `uptimeMillis()` on Android.

### `startupTime: number`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the time when the device started, in milliseconds since the epoch. This is not the time when your app started.

- **Android**: The time when the device started.
- **iOS**: The current time minus [`getUptime()`](#getuptime-number). The time that the device slept is not in the uptime, so this value is later than the real start time by that amount.

On iOS, use this value only as the time base for converting app-event uptime into an absolute timestamp (`8FFB.1`). Do not display or collect the raw boot timestamp as general device information, send it off-device, or use it for fingerprinting. Only the resulting absolute timestamps of events within the app may be sent off-device.

```typescript
// iOS: capture an event occurring in the app using the same uptime clock.
const eventUptime = DeviceInfoModule.getUptime();
const eventTimestamp = DeviceInfoModule.startupTime + eventUptime;
console.log(`App event at: ${new Date(eventTimestamp).toISOString()}`);
```

Do not use this calculation on Android. There, `startupTime` counts the time that the device slept and `getUptime()` does not, so the result is too early. Use `Date.now()` instead. See [iOS Privacy Manifest](../guide/getting-started.md#ios-privacy-manifest) for the supported purposes and Apple's usage limits.

## Battery & Power {#battery--power-6-apis}

Read the battery level, and whether the device is charging or saves power.

### `getBatteryLevel(): number | undefined` {#getbatterylevel-number}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get the battery level, from `0` (empty) to `1` (full). It is `undefined` when the level cannot be read, for example on an iOS simulator, so check for that before you show a percentage.

On web, the value needs the Battery Status API, and the browser answers a moment after the page loads. Until then, and in browsers without the API, the level is `undefined`, the state is `"unknown"`, and `getIsBatteryCharging()` and `isLowBatteryLevel()` return `false`.

```typescript
const batteryLevel = DeviceInfoModule.getBatteryLevel();
console.log(batteryLevel === undefined
  ? 'Battery: unavailable'
  : `Battery: ${(batteryLevel * 100).toFixed(0)}%`);
// Output: "Battery: 75%"
```

### `getPowerState(): PowerState`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get the battery level, the charging status, and low power mode together.

On Android, `lowPowerMode` is `true` while Battery Saver is on. Before v1.10.0, it was always `false` there.

```typescript
const powerState = DeviceInfoModule.getPowerState();
console.log(powerState.batteryLevel === undefined
  ? 'Battery: unavailable'
  : `Battery: ${(powerState.batteryLevel * 100).toFixed(0)}%`);
console.log(`Status: ${powerState.batteryState}`);
console.log(`Low Power Mode: ${powerState.lowPowerMode}`);
```

The result is a [`PowerState`](/api/types#powerstate):

```typescript
interface PowerState {
  batteryLevel: number | undefined; // 0.0 to 1.0
  batteryState: BatteryState; // 'unknown' | 'unplugged' | 'charging' | 'full'
  lowPowerMode: boolean; // iOS Low Power Mode or Android Battery Saver
}
```

### `getIsBatteryCharging(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Check if the battery is charging. On iOS, it is also `true` when the battery is full and the device is connected to power.

```typescript
const isCharging = DeviceInfoModule.getIsBatteryCharging();
```

### `isLowBatteryLevel(threshold: number): boolean`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Check if the battery level is below the number that you pass, from `0` to `1`. An empty battery (`0%`) counts as low. When the level cannot be read, the result is `false`.

```typescript
const isLowBattery = DeviceInfoModule.isLowBatteryLevel(0.2); // 20%
if (isLowBattery) {
  console.log('Battery is low, please charge');
}
```

### `getChargingState(): ChargingState`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get what the battery does and where the power comes from. Unlike `getPowerState()`, it tells a device that is connected but does not charge from one that runs on the battery.

```typescript
const { status, powerSource } = DeviceInfoModule.getChargingState();
if (status === 'charging' && powerSource === 'wireless') {
  console.log('On a wireless charger');
}
```

| `status` | Meaning |
| --- | --- |
| `"charging"` | Connected and charging |
| `"notCharging"` | Connected but not charging, for example because the battery is hot or reached a charge limit. Android only |
| `"full"` | Fully charged |
| `"discharging"` | Running on the battery |
| `"unknown"` | Not available, for example on the iOS Simulator |

| `powerSource` | Meaning |
| --- | --- |
| `"battery"` | Not connected to power |
| `"ac"`, `"usb"`, `"wireless"` | Wall charger, USB port, or wireless charger. Android only |
| `"dock"` | Charging dock. Android 13 (API 33) and later |
| `"external"` | Connected, but the system does not tell the kind. Always the case on iOS and web |
| `"unknown"` | Not available |

On web, it needs the Battery Status API. To follow changes, use [`addChargingStateListener()`](/api/events#addchargingstatelistenerlistener-state-chargingstate--void---void).

### `getBatteryCycleCount(): number | undefined` {#getbatterycyclecount-number}

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 34+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how many full charge cycles the battery has gone through.

```typescript
const cycles = DeviceInfoModule.getBatteryCycleCount(); // 128
```

Returns `undefined` on iOS, on web, and below Android 14 (API 34). Some devices do not count cycles and report `0`, which looks the same as a new battery.

## CPU & Architecture {#cpu--architecture-3-apis}

Read which processor architectures (ABIs) the device can run.

### `supportedAbis: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get all architectures that the device supports.

```typescript
const abis = DeviceInfoModule.supportedAbis;
// iOS: ["arm64"]
// Android: ["arm64-v8a", "armeabi-v7a"]
```

### `supported32BitAbis: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the 32-bit architectures that the device supports. iOS has none, so the array is always empty there.

```typescript
const abis32 = DeviceInfoModule.supported32BitAbis;
// iOS: []
// Android: ["armeabi-v7a", "armeabi"]
```

### `supported64BitAbis: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the 64-bit architectures that the device supports.

```typescript
const abis64 = DeviceInfoModule.supported64BitAbis;
// iOS: ["arm64"]
// Android: ["arm64-v8a"]
```
