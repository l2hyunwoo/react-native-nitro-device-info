# System, battery, and CPU

Read memory, storage, heat, battery, and CPU information.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## System Resources {#system-resources-10-apis}

Memory, storage, thermal, and uptime information.

### `totalMemory: number`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get total device RAM in bytes.

```typescript
const totalMemory = DeviceInfoModule.totalMemory;
// Example: 6442450944 (6 GB)
console.log(`Total RAM: ${(totalMemory / 1024 / 1024 / 1024).toFixed(1)}GB`);
```

### `getUsedMemory(): number | undefined` {#getusedmemory-number}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get current app memory usage in bytes. On iOS this is `phys_footprint`, the value jetsam and Xcode's memory gauge use.

```typescript
const usedMemory = DeviceInfoModule.getUsedMemory();
// Example: 134217728 (128 MB)
if (usedMemory !== undefined) {
  console.log(`Used Memory: ${(usedMemory / 1024 / 1024).toFixed(0)}MB`);
}
```

### `maxMemory: number | undefined` {#maxmemory-number}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get maximum memory available to app (in bytes).

```typescript
const maxMemory = DeviceInfoModule.maxMemory;
// Android: max Java heap size
// iOS: memory limit before jetsam terminates the app
//      (getUsedMemory() + os_proc_available_memory())
```

On iOS, `maxMemory` is `undefined` when `os_proc_available_memory()` returns 0: no limit applies (e.g. the Simulator) or the app has already exceeded its limit.

On Android, `maxMemory` and `getUsedMemory()` are not comparable: `maxMemory` is the Java heap limit, while `getUsedMemory()` is the PSS of the whole process, including native memory. `getUsedMemory() / maxMemory` is only meaningful on iOS.

### `totalDiskCapacity: number | undefined` {#totaldiskcapacity-number}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get total internal storage size in bytes.

```typescript
const totalDisk = DeviceInfoModule.totalDiskCapacity;
// Example: 128849018880 (120 GB)
console.log(`Total Storage: ${(totalDisk / 1024 / 1024 / 1024).toFixed(0)}GB`);
```

### `getFreeDiskStorage(): number | undefined` {#getfreediskstorage-number}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get available free storage space in bytes.

```typescript
const freeDisk = DeviceInfoModule.getFreeDiskStorage();
// Example: 51539607552 (48 GB)
if (freeDisk !== undefined) {
  console.log(`Free Storage: ${(freeDisk / 1024 / 1024 / 1024).toFixed(1)}GB`);
}
```

### `getAvailableMemory(): number | undefined` {#getavailablememory-number}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 29+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how hot the device is. Below Android 10 (API 29) and on web, it returns `"unknown"`.

| Value | iOS | Android | What to do |
| --- | --- | --- | --- |
| `nominal` | `nominal` | `NONE` | Nothing |
| `fair` | `fair` | `LIGHT`, `MODERATE` | Postpone work that can wait |
| `serious` | `serious` | `SEVERE` | Do less work, for example lower the frame rate |
| `critical` | `critical` | `CRITICAL`, `EMERGENCY`, `SHUTDOWN` | Stop everything that is not essential |

To follow changes, use [`addThermalStateListener()`](/api/events#addthermalstatelistenerlistener-state-thermalstate--void---void).

### `getThermalHeadroom(forecastSeconds: number): number | undefined` {#getthermalheadroomforecastseconds-number-number}

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 30+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

<span class="rp-badge rp-badge--tip">Since v1.4.2</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get device uptime since boot in milliseconds, excluding deep sleep time.

On iOS, use this clock only for app-event timing: elapsed time or timers (`35F9.1`), or app-event uptime converted into an absolute timestamp using `startupTime` (`8FFB.1`). Do not display or collect raw uptime as general device information, send it off-device, or use it for fingerprinting. Only elapsed time between app events or the resulting absolute app-event timestamps may be sent off-device.

```typescript
const startedAt = DeviceInfoModule.getUptime();
const usedMemory = DeviceInfoModule.getUsedMemory();
const elapsedMs = DeviceInfoModule.getUptime() - startedAt;
console.log({ usedMemory, elapsedMs });
```

**Platform behavior**:
- **iOS**: Uses `systemUptime` (excludes deep sleep)
- **Android**: Uses `uptimeMillis()` (excludes deep sleep)

Both platforms return consistent "active time" since boot, matching the behavior of `expo-device.getUptimeAsync()`.

### `startupTime: number`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get device boot time (milliseconds since epoch).

On iOS, use this value only as the time base for converting app-event uptime into an absolute timestamp (`8FFB.1`). Do not display or collect the raw boot timestamp as general device information, send it off-device, or use it for fingerprinting. Only the resulting absolute timestamps of events within the app may be sent off-device.

```typescript
// iOS: capture an event occurring in the app using the same uptime clock.
const eventUptime = DeviceInfoModule.getUptime();
const eventTimestamp = DeviceInfoModule.startupTime + eventUptime;
console.log(`App event at: ${new Date(eventTimestamp).toISOString()}`);
```

This is the device boot time, not app startup time. See [iOS Privacy Manifest](../guide/getting-started.md#ios-privacy-manifest) for the supported purposes and Apple's usage limits.

## Battery & Power {#battery--power-6-apis}

Battery and power state information.

### `getBatteryLevel(): number | undefined` {#getbatterylevel-number}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get current battery level (0.0 to 1.0), or `undefined` if unavailable. A known empty battery returns `0`.

On web, battery getters read the live BatteryManager after the initial async
request resolves. Before resolution, or if the API is unavailable or denied,
level is `undefined`, charging is `false`, battery state is `"unknown"`, and
`isLowBatteryLevel()` returns `false`.

```typescript
const batteryLevel = DeviceInfoModule.getBatteryLevel();
console.log(batteryLevel === undefined
  ? 'Battery: unavailable'
  : `Battery: ${(batteryLevel * 100).toFixed(0)}%`);
// Output: "Battery: 75%"
```

### `getPowerState(): PowerState`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

On Android, `lowPowerMode` is `true` while Battery Saver is on. Earlier releases always returned `false`.

Get comprehensive power state information.

```typescript
const powerState = DeviceInfoModule.getPowerState();
console.log(powerState.batteryLevel === undefined
  ? 'Battery: unavailable'
  : `Battery: ${(powerState.batteryLevel * 100).toFixed(0)}%`);
console.log(`Status: ${powerState.batteryState}`);
console.log(`Low Power Mode: ${powerState.lowPowerMode}`);
```

**PowerState** interface:

```typescript
interface PowerState {
  batteryLevel: number | undefined; // 0.0 to 1.0
  batteryState: BatteryState; // 'unknown' | 'unplugged' | 'charging' | 'full'
  lowPowerMode: boolean; // iOS Low Power Mode or Android Battery Saver
}
```

### `getIsBatteryCharging(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Check if battery is currently charging.

```typescript
const isCharging = DeviceInfoModule.getIsBatteryCharging();
```

### `isLowBatteryLevel(threshold: number): boolean`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Check if a valid battery level is below threshold. Returns `false` for an unavailable reading; a known `0%` reading still counts as low.

```typescript
const isLowBattery = DeviceInfoModule.isLowBatteryLevel(0.2); // 20%
if (isLowBattery) {
  console.log('Battery is low, please charge');
}
```

### `getChargingState(): ChargingState`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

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

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 34+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how many full charge cycles the battery has gone through.

```typescript
const cycles = DeviceInfoModule.getBatteryCycleCount(); // 128
```

Returns `undefined` on iOS, on web, and below Android 14 (API 34). Some devices do not count cycles and report `0`, which looks the same as a new battery.

## CPU & Architecture {#cpu--architecture-3-apis}

Processor and ABI information.

### `supportedAbis: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get supported CPU architectures.

```typescript
const abis = DeviceInfoModule.supportedAbis;
// iOS: ["arm64"]
// Android: ["arm64-v8a", "armeabi-v7a"]
```

### `supported32BitAbis: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get list of supported 32-bit ABIs.

```typescript
const abis32 = DeviceInfoModule.supported32BitAbis;
// iOS: []
// Android API 21+: ["armeabi-v7a", "x86"]
```

**Platform**: Android API 21+, returns `[]` on iOS

### `supported64BitAbis: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get list of supported 64-bit ABIs.

```typescript
const abis64 = DeviceInfoModule.supported64BitAbis;
// iOS: ["arm64"]
// Android API 21+: ["arm64-v8a", "x86_64"]
```
