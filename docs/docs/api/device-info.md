# DeviceInfo Module

Complete API documentation for the DeviceInfo module. Read the [availability badge definitions](/api/#availability-badges) before choosing an API.

The native build minimums are iOS 15.1 and Android API 24. Dependencies can require higher minimums. Web entry points and fallbacks were added in v1.8.0.

## Import

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

---

## Core Device Information (9 APIs)

Synchronous properties providing instant access to basic device identity.

### `deviceId: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Device model identifier. In 1.x, the Android value was `Build.MODEL`. See [changed values](/guide/v2#android-model-values).

```typescript
const deviceId = DeviceInfoModule.deviceId;
// iOS: "iPhone14,2"
// Android: Build.BOARD, such as "panther" for a Pixel 7
```

### `brand: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Device brand/manufacturer name.

```typescript
const brand = DeviceInfoModule.brand;
// iOS: "Apple"
// Android: "Samsung", "Google", "OnePlus", etc.
```

### `model: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Device model marketing name. Maps the hardware identifier to a human-readable name, falling back to a generic name for unknown devices.

On Android, this is `Build.MODEL`. In 1.x, it was `Build.DEVICE`. See [changed values](/guide/v2#android-model-values).

```typescript
const model = DeviceInfoModule.model;
// iOS: "iPhone 18 Pro", "iPhone Duo", "iPad Pro 11-inch (M5)"
// Android: Build.MODEL, such as "Pixel 7" or "SM-S921B"
```

### `systemName: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Operating system name.

```typescript
const systemName = DeviceInfoModule.systemName;
// iOS: "iOS" or "iPadOS"
// Android: "Android"
```

### `systemVersion: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Operating system version string.

```typescript
const systemVersion = DeviceInfoModule.systemVersion;
// iOS: "15.0", "16.2.1"
// Android: "12", "13", "14"
```

### `deviceType: DeviceType`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Device type category.

```typescript
const deviceType = DeviceInfoModule.deviceType;
// "Handset" | "Tablet" | "Tv" | "Desktop" | "GamingConsole" | "unknown"
```

### `uniqueId: string | undefined` {#uniqueid-string}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get unique device identifier.

```typescript
const uniqueId = DeviceInfoModule.uniqueId;
// iOS: IDFV (Identifier for Vendor)
// Android: ANDROID_ID
// Example: "FCDBD8EF-62FC-4ECB-B2F5-92C9E79AC7F9"
```

- **iOS**: Reads the current IDFV, or `undefined` when unavailable. Do not assume that it survives removal of all apps from the vendor.
- **Android**: Reads ANDROID_ID, or `undefined` when unavailable. Its scope and reset behavior depend on Android.

Do not use this value as a permanent device identity or account identifier. See [Apple IDFV](https://developer.apple.com/documentation/uikit/uidevice/identifierforvendor) and [Android ANDROID_ID](https://developer.android.com/reference/android/provider/Settings.Secure#ANDROID_ID).

### `manufacturer: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get device manufacturer name.

```typescript
const manufacturer = DeviceInfoModule.manufacturer;
// iOS: "Apple"
// Android: "Samsung", "Google", "Xiaomi", etc.
```

### `deviceName: string | undefined` {#devicename-string}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get user-assigned device name.

```typescript
const deviceName = DeviceInfoModule.deviceName;
// Example: "John's iPhone", "My Galaxy S21"
```

---

## Device Capabilities (9 APIs)

Boolean checks for device features and hardware availability.

### `isTablet: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if device is a tablet.

```typescript
const isTablet = DeviceInfoModule.isTablet;
// iPad → true
// iPhone → false
```

- **iOS**: Based on UIDevice.userInterfaceIdiom
- **Android**: Based on smallest screen width >= 600dp

### `getIsTabletSized(): boolean`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Same as `isTablet`, but also `true` while a foldable is open to the size of a tablet.

```typescript
const isTabletSized = DeviceInfoModule.getIsTabletSized();
// iPhone Duo → true while open, false while closed
// iPad → true
```

- It is `true` when `isTablet` is `true`, or when the short side of the screen is at least 600 dp (Android) or points (iOS).
- It uses the screen, not the app window, so split screen does not change it.
- An open iPhone Duo is not a tablet for `isTablet`, because iOS still reports a phone.

The value changes when the device is opened or closed. To update a component, read it again when the window size changes:

```tsx
import { useWindowDimensions } from 'react-native';

function Screen() {
  useWindowDimensions(); // Renders again when the device is opened or closed
  return DeviceInfoModule.getIsTabletSized() ? <TwoPanes /> : <OnePane />;
}
```

### `getFoldPosture(): Promise<FoldPosture>`

<span class="rp-badge rp-badge--info">iOS 27.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how far a foldable device is open. The promise never rejects.

```typescript
const posture = await DeviceInfoModule.getFoldPosture();
// 'closed' | 'halfOpen' | 'open' | 'unknown'
```

| Value | iOS | Android |
| --- | --- | --- |
| `closed` | Closed | The app fills the cover screen, and the device has a hinge angle sensor (Android 11, API 30) |
| `halfOpen` | Partially open | Half opened |
| `open` | Fully open | Flat |
| `unknown` | Any other case | Any other case |

The value is `unknown` when:

- The device does not fold.
- The app is not active yet, for example while it starts.
- The device has iOS 27.0 or below, or the app was built with an SDK below iOS 27.2 (Xcode 27.2).
- On Android, the app window is next to the fold instead of across it, for example in split screen.

On Android, the library uses [Jetpack Window](https://developer.android.com/jetpack/androidx/releases/window). React Native already includes it, so it adds nothing to a React Native app. In a NitroUI app, the library adds it.

On an iPhone that does not fold, with iOS 27.1 or above, the result takes 200 ms, because iOS gives no answer there.

To follow changes, use [`addFoldPostureListener()`](#addfoldposturelistenerlistener-posture-foldposture--void---void).

### `isEmulator: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if running in simulator/emulator.

```typescript
const isEmulator = DeviceInfoModule.isEmulator;
```

### `deviceYearClass: number | undefined` {#deviceyearclass-number}

<span class="rp-badge rp-badge--tip">Since v1.4.2</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get estimated device year class based on hardware specifications.

```typescript
const yearClass = DeviceInfoModule.deviceYearClass;

if (yearClass === undefined) {
  enableStandardFeatures();
} else if (yearClass >= 2020) {
  enableHighEndFeatures();
} else if (yearClass >= 2015) {
  enableStandardFeatures();
} else {
  enableLowEndFeatures();
}
```

Returns an estimated "year class" representing when this device's hardware would have been considered flagship/high-end. Based on extended Facebook device-year-class algorithm updated for 2025.

**RAM → Year Class mapping**:

| RAM | Year Class | Example Devices |
|-----|------------|-----------------|
| ≤2 GB | 2013 | Budget devices |
| ≤4 GB | 2015 | Mid-range 2015-2016 |
| ≤6 GB | 2017 | Flagship 2017-2018 |
| ≤8 GB | 2019 | Flagship 2019-2020 |
| ≤12 GB | 2021 | Flagship 2021-2022 |
| ≤16 GB | 2023 | Flagship 2023-2024 |
| >16 GB | 2025 | Latest flagships |

### `isCameraPresent: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (since v1.9.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The iOS implementation is available from v1.9.0. Published versions through v1.8.3 return `true` unconditionally. See the [implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/be976f0).

Check if camera hardware is available. On iOS, returns `false` on the simulator or when no video capture device exists. This check does not request camera permission; a `true` result does not mean the app has permission to capture video.

```typescript
const hasCamera = DeviceInfoModule.isCameraPresent;
```

### `isPinOrFingerprintSet: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (since v1.9.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The iOS implementation is available from v1.9.0. Published versions through v1.8.3 return `false` unconditionally. See the [implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/801903e).

Check if PIN, fingerprint, or Face ID is configured. On iOS, checks whether device-owner authentication is available, including the device passcode fallback when biometrics are unavailable or locked out. Returns `false` when no passcode is set. This check does not authenticate the user or show a prompt; the result is checked again on each read.

```typescript
const isSecure = DeviceInfoModule.isPinOrFingerprintSet;
```

### `isHardwareKeyStoreAvailable: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.1</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android API 24+: limited</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check platform key-storage availability. Android does not verify hardware backing.

```typescript
const hasHardwareKeyStore = DeviceInfoModule.isHardwareKeyStoreAvailable;

if (hasHardwareKeyStore) {
  console.log('Platform key-storage check passed');
  // Apply your key-storage policy; this check alone is not a security guarantee.
} else {
  console.log('Platform key storage unavailable');
  // Use alternative security measures
}
```

**Platform limits**: iOS checks Secure Enclave availability. Android only checks whether `AndroidKeyStore` can be opened; it does not prove that a key is hardware-backed.

### `isLowRamDevice: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if device is classified as low RAM device.

```typescript
const isLowRam = DeviceInfoModule.isLowRamDevice;
// Android API 19+: true/false
// iOS: false
```

**Platform**: Android. The OS classification API exists from API 19, but this package requires API 24+.

---

## Display & Screen (9 APIs)

Screen and display-related properties.

### `getHasNotch(): boolean | undefined` {#gethasnotch-boolean}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if device has a display notch.

```typescript
const hasNotch = DeviceInfoModule.getHasNotch();
// iPhone X, 11, 12, 13 → true
// iPhone SE, 8 → false
```

- **iOS only** - Detects iPhone X and later models
- **Android**: Always returns `false`

### `getHasDynamicIsland(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if device has Dynamic Island.

```typescript
const hasDynamicIsland = DeviceInfoModule.getHasDynamicIsland();
// iPhone 14 Pro, 15 Pro → true
// iPhone 14, 13 → false
```

- **iOS 16+ only** - iPhone 14 Pro and later
- **Android**: Always returns `false`

### `isDisplayZoomed: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if iOS Display Zoom is enabled.

```typescript
const isZoomed = DeviceInfoModule.isDisplayZoomed;
// iOS: true/false based on display zoom setting
// Android: false
```

**Platform**: iOS only

### `getIsLandscape(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Check if device is in landscape orientation.

```typescript
const isLandscape = DeviceInfoModule.getIsLandscape();
```

### `getBrightness(): number | undefined` {#getbrightness-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get current screen brightness level (0.0 to 1.0).

```typescript
const brightness = DeviceInfoModule.getBrightness();
if (brightness !== undefined) {
  console.log(`Brightness: ${(brightness * 100).toFixed(0)}%`);
}
// iOS: 0.0 to 1.0
// Android: undefined
```

**Platform**: iOS only

### `getFontScale(): number`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get current font scale multiplier.

```typescript
const fontScale = DeviceInfoModule.getFontScale();
// Example: 1.0 (normal), 1.2 (large), 0.85 (small)
```

### `isLiquidGlassAvailable: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.1</span> <span class="rp-badge rp-badge--info">iOS 26+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the liquid glass effect is available on the device.

```typescript
const hasLiquidGlass = DeviceInfoModule.isLiquidGlassAvailable;

if (hasLiquidGlass) {
  console.log('Liquid glass effect available');
  // Can use new iOS 26+ design features
} else {
  console.log('Liquid glass not available');
  // Fallback to standard UI
}
```

**Platform**: iOS 26.0+

Requires a Swift 6.2+ compiler. Returns `false` on older compiler builds or when `UIDesignRequiresCompatibility` is enabled.

### `getRefreshRate(): number | undefined` {#getrefreshrate-number}

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the current refresh rate of the main display in Hz, rounded to two decimals. The system can lower it to save power.

```typescript
const refreshRate = DeviceInfoModule.getRefreshRate(); // 120
```

Returns `undefined` on iOS and web. iOS has no API for the current rate; use [`getMaxRefreshRate()`](#getmaxrefreshrate-number) there. To follow changes, use [`addRefreshRateListener()`](#addrefreshratelistenerlistener-refreshrate-number--void---void).

### `getMaxRefreshRate(): number | undefined` {#getmaxrefreshrate-number}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the highest refresh rate that the main display supports, in Hz.

```typescript
const isHighRefreshRate = (DeviceInfoModule.getMaxRefreshRate() ?? 60) > 60;
```

Returns `undefined` on web.

---

## System Resources (10 APIs)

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

To follow changes, use [`addThermalStateListener()`](#addthermalstatelistenerlistener-state-thermalstate--void---void).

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

---

## Battery & Power (6 APIs)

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

On web, it needs the Battery Status API. To follow changes, use [`addChargingStateListener()`](#addchargingstatelistenerlistener-state-chargingstate--void---void).

### `getBatteryCycleCount(): number | undefined` {#getbatterycyclecount-number}

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 34+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how many full charge cycles the battery has gone through.

```typescript
const cycles = DeviceInfoModule.getBatteryCycleCount(); // 128
```

Returns `undefined` on iOS, on web, and below Android 14 (API 34). Some devices do not count cycles and report `0`, which looks the same as a new battery.

---

## Application Metadata (9 APIs)

App bundle and version information.

### `version: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get application version string.

```typescript
const version = DeviceInfoModule.version;
// Example: "1.2.3"
```

### `buildNumber: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get application build number.

```typescript
const buildNumber = DeviceInfoModule.buildNumber;
// Example: "42" or "20231025"
```

### `bundleId: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get bundle ID (iOS) or package name (Android).

```typescript
const bundleId = DeviceInfoModule.bundleId;
// Example: "com.company.app"
```

### `applicationName: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get application display name.

```typescript
const appName = DeviceInfoModule.applicationName;
// Example: "My Awesome App"
```

### `readableVersion: string`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get human-readable version string (version.buildNumber).

```typescript
const readableVersion = DeviceInfoModule.readableVersion;
// Example: "1.2.3.42"
```

### `getFirstInstallTime(): Promise<number | undefined>` {#getfirstinstalltime-promisenumber}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: limited</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

On iOS, this estimates installation time from the Documents directory creation time. It returns `undefined` when unavailable.

Get timestamp when app was first installed (ms since epoch).

```typescript
const installTime = await DeviceInfoModule.getFirstInstallTime();
if (installTime !== undefined) {
  console.log(`Installed: ${new Date(installTime).toLocaleDateString()}`);
}
```


### `getLastUpdateTime(): Promise<number | undefined>` {#getlastupdatetime-promisenumber}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: limited</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get timestamp of most recent app update (ms since epoch).

```typescript
const updateTime = await DeviceInfoModule.getLastUpdateTime();
if (updateTime !== undefined) {
  console.log(`Last Updated: ${new Date(updateTime).toLocaleDateString()}`);
}
```

**iOS limitation**: Reads the Documents directory modification time, not an App Store update timestamp. Returns `undefined` if unavailable.

### `firstInstallTimeSync: number | undefined` {#firstinstalltimesync-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: limited</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

On iOS, this caches the Documents directory creation time on first access. It returns `undefined` when unavailable.

Synchronous version of `getFirstInstallTime()`.

```typescript
const firstInstallTimeSync = DeviceInfoModule.firstInstallTimeSync;
```

### `lastUpdateTimeSync: number | undefined` {#lastupdatetimesync-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant. It is `undefined` on iOS.

```typescript
const lastUpdateTimeSync = DeviceInfoModule.lastUpdateTimeSync;
```

---

## Network (7 APIs)

Network connectivity APIs (excluding carrier).

### `getIpAddress(): Promise<string | undefined>` {#getipaddress-promisestring}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get device local IP address.

```typescript
const ipAddress = await DeviceInfoModule.getIpAddress();
// Example: "192.168.1.100", "10.0.0.5"
```


### `getIpAddressSync(): string | undefined` {#getipaddresssync-string}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant (with 5-second cache).

```typescript
const ipAddressSync = DeviceInfoModule.getIpAddressSync();
```

### `getMacAddress(): Promise<string | undefined>` {#getmacaddress-promisestring}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the Wi-Fi MAC address when Android allows access. Android uses the same 5-second cache as `getMacAddressSync()` and returns `undefined` when the address is unavailable. [Non-system apps generally cannot access hardware MAC addresses](https://developer.android.com/reference/java/net/NetworkInterface#getHardwareAddress()) on modern Android; this API does not bypass those restrictions.

```typescript
const macAddress = await DeviceInfoModule.getMacAddress();
// iOS: undefined (iOS does not give apps the MAC address)
// Android: undefined when restricted, otherwise the available wlan0 MAC
```


### `getMacAddressSync(): string | undefined` {#getmacaddresssync-string}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant, sharing the same Android lookup and 5-second cache.

```typescript
const macAddressSync = DeviceInfoModule.getMacAddressSync();
```

### `getUserAgent(): Promise<string | undefined>` {#getuseragent-promisestring}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get HTTP User-Agent string.

```typescript
const userAgent = await DeviceInfoModule.getUserAgent();
// Example: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) ..."
```

iOS initializes a WebView and caches the first successful result. Android queries `WebSettings` asynchronously. The Promise resolves to `undefined` when the user agent is unavailable.

### `getWebViewVersion(): string | undefined` {#getwebviewversion-string}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 26+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the version of the web engine that a WebView uses. It does not load a WebView.

```typescript
const version = DeviceInfoModule.getWebViewVersion();
// Android: "133.0.6943.137", the version of the WebView package
// iOS: "8625.2.8.10.7", the version of the WebKit framework
```

The user can update the Android WebView without a system update. Returns `undefined` below Android 8 (API 26), on a device without a WebView, and on web.

### `getIsAirplaneMode(): boolean | undefined` {#getisairplanemode-boolean}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if airplane mode is enabled.

On web this always returns `undefined`: browsers cannot determine airplane mode.
Being offline does not establish that airplane mode is enabled.

```typescript
const isAirplaneMode = DeviceInfoModule.getIsAirplaneMode();
// Android: true/false
// iOS and web: undefined (not available)
```

**Platform**: Android only

---

## Carrier Information (7 APIs)

Cellular carrier data for telecom apps, analytics, and geo-detection.

### `getCarrier(): Promise<string | undefined>` {#getcarrier-promisestring}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (since v1.8.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

iOS has a functional implementation from v1.8.0. Earlier async versions return a fixed fallback, even when a synchronous counterpart is implemented. See the [iOS implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026).

Get cellular carrier name.

```typescript
const carrier = await DeviceInfoModule.getCarrier();
// Example: "Verizon", "AT&T", "T-Mobile"
```


### `getCarrierSync(): string | undefined` {#getcarriersync-string}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant (with 5-second cache).

```typescript
const carrierSync = DeviceInfoModule.getCarrierSync();
```

### `carrierAllowsVOIP: boolean | undefined` {#carrierallowsvoip-boolean}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if carrier allows VoIP calls on its network.

```typescript
const allowsVOIP = DeviceInfoModule.carrierAllowsVOIP;
// iOS: true/false based on carrier policy
// Android: undefined (no equivalent API)
```

**Platform**: iOS only (always `undefined` on Android, and on iOS without a carrier)

### `carrierIsoCountryCode: string | undefined` {#carrierisocountrycode-string}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get ISO 3166-1 alpha-2 country code for the carrier.

```typescript
const countryCode = DeviceInfoModule.carrierIsoCountryCode;
// Example: "US", "KR", "JP", "DE"
// undefined without a SIM card
```

### `mobileCountryCode: string | undefined` {#mobilecountrycode-string}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get Mobile Country Code (MCC) per ITU-T Recommendation E.212.

```typescript
const mcc = DeviceInfoModule.mobileCountryCode;
// Example: "310" (USA), "450" (Korea), "440" (Japan)
// undefined without a carrier
```

**Common MCC values**:

| Country | MCC |
|---------|-----|
| USA | 310-316 |
| Korea | 450 |
| Japan | 440-441 |
| China | 460 |
| Germany | 262 |

### `mobileNetworkCode: string | undefined` {#mobilenetworkcode-string}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get Mobile Network Code (MNC) that identifies the carrier within a country.

```typescript
const mnc = DeviceInfoModule.mobileNetworkCode;
// Example: "260" (T-Mobile US), "05" (SKT Korea)
// undefined without a carrier
```

### `mobileNetworkOperator: string | undefined` {#mobilenetworkoperator-string}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get combined MCC + MNC string.

```typescript
const operator = DeviceInfoModule.mobileNetworkOperator;
// Example: "310260" (T-Mobile US), "45005" (SKT Korea)
// Equivalent to: mobileCountryCode + mobileNetworkCode
// undefined without a carrier
```

**Use cases**:
- Carrier-specific feature toggling
- Regional content delivery
- Telecom analytics
- Fraud detection (geo-location verification)

---

## Audio Accessories (4 APIs)

Audio device detection.

### `isHeadphonesConnected(): Promise<boolean>`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (since v1.8.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

iOS has a functional implementation from v1.8.0. Earlier async versions return a fixed fallback, even when a synchronous counterpart is implemented. See the [iOS implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026).

Check if headphones are connected (wired or Bluetooth). On Android, this uses the same output-device detection as the synchronous getter.

```typescript
const hasHeadphones = await DeviceInfoModule.isHeadphonesConnected();
```


### `getIsHeadphonesConnected(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant.

```typescript
const isHeadphonesConnected = DeviceInfoModule.getIsHeadphonesConnected();
```

### `getIsWiredHeadphonesConnected(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if wired headphones are connected. On Android, this includes wired headphones/headsets and [USB headsets on API 26+](https://developer.android.com/reference/android/media/AudioDeviceInfo#TYPE_USB_HEADSET). Built-in speakers and Bluetooth devices do not count as wired headphones.

```typescript
const hasWiredHeadphones = DeviceInfoModule.getIsWiredHeadphonesConnected();
```

### `getIsBluetoothHeadphonesConnected(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if Bluetooth headphones are connected.

```typescript
const hasBluetoothHeadphones = DeviceInfoModule.getIsBluetoothHeadphonesConnected();
```

---

## Location Services (3 APIs)

Location provider information.

### `isLocationEnabled(): Promise<boolean>`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (since v1.8.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

iOS has a functional implementation from v1.8.0. Earlier async versions return a fixed fallback, even when a synchronous counterpart is implemented. See the [iOS implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026).

Check if location services are enabled.

```typescript
const isLocationEnabled = await DeviceInfoModule.isLocationEnabled();
```


### `getIsLocationEnabled(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant.

```typescript
const isLocationEnabled = DeviceInfoModule.getIsLocationEnabled();
```

### `getAvailableLocationProviders(): string[]`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get list of enabled location providers.

```typescript
const providers = DeviceInfoModule.getAvailableLocationProviders();
// ["gps", "network"]
```

---

## Event Listeners (10 APIs)

Listen to native events instead of polling a getter. In React components, prefer the [hooks](/api/hooks).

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
- An error thrown in a listener does not reach your global error handler. Nitro writes it to the native log in debug builds only. The other listeners still receive the change, and all subscriptions stay active. In 1.x, it was an uncaught JavaScript error.

### `addPowerStateListener(listener: (state: PowerState) => void): () => void`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Called when the battery level, charging state, or low power mode changes. Receives the same value as `getPowerState()`. iOS reports battery level changes at most once a minute. On web, it needs the Battery Status API.

### `addChargingStateListener(listener: (state: ChargingState) => void): () => void`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Called when the charging status or the power source changes, but not when only the battery level changes. Receives the same value as `getChargingState()`. On web, it needs the Battery Status API.

### `addLowPowerModeListener(listener: (enabled: boolean) => void): () => void`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when iOS Low Power Mode or Android Battery Saver is turned on or off. Never called on web.

### `addHeadphonesListener(listener: (state: HeadphonesState) => void): () => void`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when wired or Bluetooth headphones connect or disconnect. Never called on web.

```typescript
const unsubscribe = DeviceInfoModule.addHeadphonesListener(({ wired, bluetooth }) => {
  console.log(wired, bluetooth);
});
```

### `addBrightnessListener(listener: (brightness: number) => void): () => void`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when the screen brightness changes. Receives the same value as `getBrightness()`. Never called on Android or web.

### `addRefreshRateListener(listener: (refreshRate: number) => void): () => void`

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when the refresh rate of the main display changes. Receives the same value as `getRefreshRate()`. Never called on iOS or web.

### `addLocationEnabledListener(listener: (enabled: boolean) => void): () => void`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when the system location services are turned on or off. This is not the app's location permission. On iOS, the change can arrive when the app returns from Settings. Never called on web.

### `addThermalStateListener(listener: (state: ThermalState) => void): () => void`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 29+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when the thermal state changes. Receives the same value as `getThermalState()`. An Android change between two steps with the same value, such as `LIGHT` to `MODERATE`, is not reported. Never called below Android 10 (API 29) or on web.

### `addMemoryPressureListener(listener: (level: MemoryPressureLevel) => void): () => void`

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+: limited</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

<span class="rp-badge rp-badge--info">iOS 27.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Called when a foldable device is opened or closed. Receives the same value as [`getFoldPosture()`](#getfoldposture-promisefoldposture). While the device moves, you can also get the postures in between, such as `halfOpen` before `closed`.

While the app is in the background, the listener is not called. If Android locks the device when it closes, you get `closed` after the user unlocks it and returns to the app.

```typescript
const unsubscribe = DeviceInfoModule.addFoldPostureListener((posture) => {
  setTabletop(posture === 'halfOpen');
});
```

The screen size can change a moment after the posture. For layout, use `useWindowDimensions()` from React Native.

---

## Localization (1 API)

Language and regional settings.

### `systemLanguage: string`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get device system language in BCP 47 format.

```typescript
const language = DeviceInfoModule.systemLanguage;
// iOS: "en-US", "ko-KR", "ja-JP", "zh-Hans-CN"
// Android: "en-US", "ko-KR", "ja-JP", "zh-Hans-CN"
```

**Examples**:

| Language | Code |
|----------|------|
| English (US) | `en-US` |
| Korean | `ko-KR` |
| Japanese | `ja-JP` |
| Simplified Chinese | `zh-Hans-CN` |
| French (France) | `fr-FR` |
| German | `de-DE` |

**Use Case**:

```typescript
const language = DeviceInfoModule.systemLanguage;

if (language.startsWith('ko')) {
  console.log('Korean device detected');
} else if (language.startsWith('ja')) {
  console.log('Japanese device detected');
}
```

---

## CPU & Architecture (3 APIs)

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

---

## Android Platform (20+ APIs)

Android-specific APIs and build information.

### `apiLevel: number | undefined` {#apilevel-number}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get Android API level.

```typescript
const apiLevel = DeviceInfoModule.apiLevel;
// Android 12 → 31
// Android 13 → 33
// iOS → undefined
```

**Platform**: Android only

### `apiLevelFull: number | undefined` {#apilevelfull-number}

<span class="rp-badge rp-badge--warning">Unreleased</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get Android API level with the minor version (`Build.VERSION.SDK_INT_FULL`).

The value is the major version times 100000, plus the minor version. Android has minor SDK releases since Android 16, and `apiLevel` is the same for all of them. Use this value to check for an API added in a minor release. Below Android 16 (API 36) it is `apiLevel * 100000`.

```typescript
const apiLevelFull = DeviceInfoModule.apiLevelFull;
// Android 15 → 3500000
// Android 16 → 3600000
// Android 16 QPR2 (36.1) → 3600001
// iOS → undefined

// An API added in Android 16 QPR2 (Build.VERSION_CODES_FULL.BAKLAVA_1)
const hasBaklava1Apis = apiLevelFull !== undefined && apiLevelFull >= 3600001;
```

**Platform**: Android only

### `navigationMode: NavigationMode`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get Android navigation mode.

```typescript
const navMode = DeviceInfoModule.navigationMode;
// Android with gesture nav → "gesture"
// Android with 3-button nav → "buttons"
// Android with 2-button nav → "twobuttons"
// iOS → "unknown"
```

**Type**: `'gesture' | 'buttons' | 'twobuttons' | 'unknown'`

**Platform**: Android only (returns "unknown" on iOS)

**Values**:

| Value | Description |
|-------|-------------|
| `gesture` | Full gesture navigation (swipe-based) |
| `buttons` | Traditional 3-button navigation (Back, Home, Recent) |
| `twobuttons` | 2-button navigation (Back, Home with swipe up) |
| `unknown` | Cannot determine (always on iOS) |

**Use Case**:

```typescript
const navMode = DeviceInfoModule.navigationMode;

if (navMode === 'gesture') {
  // Avoid bottom gesture conflicts
  // Add extra bottom padding for bottom sheets
  console.log('Using gesture navigation - add extra padding');
} else if (navMode === 'buttons') {
  // Traditional navigation bar is present
  console.log('Using button navigation');
}
```

**Note**: Navigation mode detection requires Android 10 (API 29) or later. On older Android versions, returns `"buttons"` since gesture navigation was not available.

### `getHasGms(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if Google Mobile Services is available.

```typescript
const hasGms = DeviceInfoModule.getHasGms();
// Android with Play Services → true
// Huawei devices without GMS → false
// iOS → false
```

**Platform**: Android only

### `getHasHms(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if Huawei Mobile Services is available.

```typescript
const hasHms = DeviceInfoModule.getHasHms();
// Huawei devices → true
// Other Android/iOS → false
```

**Platform**: Android (Huawei devices) only

### `hasSystemFeature(feature: string): boolean`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if specific system feature is available.

```typescript
const hasNfc = DeviceInfoModule.hasSystemFeature('android.hardware.nfc');
// Android → true/false based on hardware
// iOS → false
```

**Platform**: Android only

**Common features**:

- `android.hardware.camera`
- `android.hardware.nfc`
- `android.hardware.bluetooth`
- `android.hardware.wifi`

### `systemAvailableFeatures: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get list of all available system features.

```typescript
const features = DeviceInfoModule.systemAvailableFeatures;
// Android: ["android.hardware.camera", "android.hardware.nfc", ...]
// iOS: []
```

**Platform**: Android only

### `supportedMediaTypeList: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get list of supported media/codec types.

```typescript
const mediaTypes = DeviceInfoModule.supportedMediaTypeList;
// Android: ["video/avc", "audio/mp4a-latm", ...]
// iOS: []
```

**Platform**: Android only

### `mediaPerformanceClass: number | undefined` {#mediaperformanceclass-number}

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the [media performance class](https://developer.android.com/topic/performance/performance-class) that the manufacturer declares. The value is the API level whose requirements the device meets.

```typescript
if ((DeviceInfoModule.mediaPerformanceClass ?? 0) >= 33) {
  enableHighQualityVideo();
}
```

Returns `0` if the device declares none, and `undefined` on iOS, on web, and below Android 12 (API 31).

### `socManufacturer: string | undefined` {#socmanufacturer-string}

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the manufacturer of the main chip (SoC), such as `"Google"` or `"QTI"`. Returns `undefined` on iOS, on web, and below Android 12 (API 31).

### `socModel: string | undefined` {#socmodel-string}

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the model of the main chip (SoC), such as `"SM8650"`. Returns `undefined` on iOS, on web, and below Android 12 (API 31).

### `getIsDeveloperOptionsEnabled(): boolean | undefined` {#getisdeveloperoptionsenabled-boolean}

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the user turned on developer options. Returns `undefined` on iOS and web.

Many developers and power users leave them on, so do not treat this as a sign of an unsafe device.

### Android Build Information

Synchronous properties providing Android system build information.

**Platform**: Android only. On iOS all of them are `undefined`, except `buildId`. On Android a property is `undefined` when the device does not provide the value

```typescript
const serialNumber = DeviceInfoModule.serialNumber; // Android 8–9 needs granted READ_PHONE_STATE; Android 10+ is restricted
const androidId = DeviceInfoModule.androidId;
const previewSdkInt = DeviceInfoModule.previewSdkInt; // Android API 23+, 0 for release
const securityPatch = DeviceInfoModule.securityPatch; // Android API 23+, "YYYY-MM-DD"
const codename = DeviceInfoModule.codename; // "REL" for release
const incremental = DeviceInfoModule.incremental;
const board = DeviceInfoModule.board;
const bootloader = DeviceInfoModule.bootloader;
const device = DeviceInfoModule.device; // Board/platform name
const display = DeviceInfoModule.display; // Build display ID
const fingerprint = DeviceInfoModule.fingerprint; // Unique build identifier
const hardware = DeviceInfoModule.hardware;
const host = DeviceInfoModule.host; // Build host machine
const product = DeviceInfoModule.product;
const tags = DeviceInfoModule.tags; // Comma-separated
const type = DeviceInfoModule.type; // "user", "userdebug", "eng"
const baseOs = DeviceInfoModule.baseOs; // Android API 23+
const radioVersion = DeviceInfoModule.radioVersion;
const buildId = DeviceInfoModule.buildId;
```

| Property | Availability |
| --- | --- |
| `serialNumber` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--warning">Android API 24+: limited</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `androidId` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `previewSdkInt` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `securityPatch` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `codename` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `incremental` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `board` | <span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `bootloader` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `device` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `display` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `fingerprint` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `hardware` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `host` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `product` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `tags` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `type` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `baseOs` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `radioVersion` | <span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |
| `buildId` | <span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> |

`buildId` is `Build.ID` on Android and the OS build version, such as `23F77`, on iOS. On an iOS simulator it is the host macOS build.

`serialNumber` is cached on first access. Android 8–9 requires a granted `READ_PHONE_STATE` permission. Android 10+ restricts ordinary apps even with that permission.

---

## iOS Platform (2 APIs)

iOS-specific APIs.

### `getDeviceToken(): Promise<string>`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: rejects</span> <span class="rp-badge rp-badge--warning">Web: rejects</span>

Get Apple DeviceCheck token.

```typescript
try {
  const deviceToken = await DeviceInfoModule.getDeviceToken();
  console.log('DeviceCheck token:', deviceToken);
} catch (error) {
  console.error('DeviceCheck error:', error);
}
```

**Platform**: iOS. DeviceCheck exists from iOS 11, but this package requires iOS 15.1+. Rejects on Android.

### `syncUniqueId(): Promise<string | undefined>` {#syncuniqueid-promisestring}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: ID only</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Write the current IDFV to an app-specific Keychain item on iOS. This method does not enable iCloud Keychain synchronization or restore an earlier IDFV.

```typescript
const uniqueId = await DeviceInfoModule.syncUniqueId();
// iOS: Writes and returns the current IDFV.
// Android: Returns uniqueId without a Keychain operation.
```

**Platform**: iOS (no-op on Android)

---

## Installation & Distribution (4 APIs)

App installation and distribution metadata.

### `installerPackageName: string | undefined` {#installerpackagename-string}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get package name of the app store that installed this app.

```typescript
const installer = DeviceInfoModule.installerPackageName;
// iOS: "com.apple.AppStore", "com.apple.TestFlight"
// Android: "com.android.vending" (Play Store)
```

### `getInstallEnvironment(): Promise<InstallEnvironment>`

<span class="rp-badge rp-badge--info">iOS 16+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how the running app was installed.

```typescript
const environment = await DeviceInfoModule.getInstallEnvironment();

if (environment === 'testFlight') {
  showBetaFeedbackButton();
}
```

| Value | Meaning |
| --- | --- |
| `appStore` | App Store release |
| `testFlight` | TestFlight build, or a build under App Review. Apple gives apps no way to tell these two apart. |
| `development` | Development-signed build |
| `adHoc` | Ad hoc build |
| `enterprise` | Enterprise (in-house) build |
| `xcode` | Run from Xcode with a StoreKit configuration file |
| `simulator` | iOS Simulator |
| `unknown` | Not determined. Always returned on Android and web. |

**How it is determined**: The iOS implementation reads StoreKit's [`AppTransaction.environment`](https://developer.apple.com/documentation/storekit/apptransaction/environment) and the embedded provisioning profile. When StoreKit returns no verified transaction, the App Store receipt name replaces `AppTransaction`. The Promise does not reject.

**Sign-in prompt**: StoreKit may need the network. It may also show an App Store sign-in prompt when no account is signed in, mostly in development builds. Call this method when you need the value, not on every launch.

**Android**: Google Play does not tell an app which track it came from. Use `installerPackageName` to read the installing store.

### `getInstallReferrer(): Promise<string | undefined>` {#getinstallreferrer-promisestring}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get install referrer information (Android Play Store).

```typescript
const referrer = await DeviceInfoModule.getInstallReferrer();
// Android with Play Services: referrer data
// iOS: undefined
```

**Platform**: Android only (requires Google Play Services)

This method uses Google's Install Referrer library, which adds the `BIND_GET_INSTALL_REFERRER_SERVICE` permission to your app. If you do not need the referrer, remove the library in `android/gradle.properties`:

```properties
NitroDeviceInfo_enableInstallReferrer=false
```

`getInstallReferrer()` then resolves to `undefined`.

### `isSideLoadingEnabled(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.4.2</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if sideloading (installing from unknown sources) is enabled.

```typescript
const canSideload = DeviceInfoModule.isSideLoadingEnabled();

if (canSideload) {
  console.warn('Device allows sideloading - potential security risk');
}
```

**Platform behavior difference**:
- **Android 7 and below**: Returns whether the device allows unknown sources globally (checks `Settings.Global.INSTALL_NON_MARKET_APPS`)
- **Android 8.0+**: Returns whether THIS APP has permission to install other apps (per-app permission via `canRequestPackageInstalls()`)
- **iOS**: This API always returns `false`; it does not detect sideloading.

**Important**: On Android 8.0+, even if the user has enabled "Install unknown apps" for other apps, this will return `false` unless they specifically granted permission to this app.

**Use cases**:
- Security policy enforcement
- Distribution channel detection
- Enterprise deployment verification

**Platform**: Android (returns `false` on iOS)

---

## Legacy Compatibility (2 APIs)

Deprecated APIs for backward compatibility.

### `totalDiskCapacityOld: number | undefined` {#totaldiskcapacityold-number}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get total disk capacity using legacy Android API.

```typescript
const totalDiskOld = DeviceInfoModule.totalDiskCapacityOld;
// Android: Uses old StatFs API (pre-Jelly Bean compatibility)
// iOS: Alias to totalDiskCapacity
```

### `getFreeDiskStorageOld(): number | undefined` {#getfreediskstorageold-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get free disk storage using legacy Android API.

```typescript
const freeDiskOld = DeviceInfoModule.getFreeDiskStorageOld();
// Android: Uses old StatFs API (pre-Jelly Bean compatibility)
// iOS: Alias to getFreeDiskStorage()
```

---

## Performance Notes

Synchronous properties and methods run on the calling thread. Some query the OS or initialize a cache, so synchronous does not mean instantaneous.

Promise-based methods do not have a guaranteed completion time. On iOS, `getUserAgent()` initializes a WebView on its first successful call and caches that result. Avoid repeated calls to expensive APIs during rendering.

### Caching

These synchronous methods use a five-second cache:

- `getIpAddressSync()`
- `getMacAddressSync()`
- `getCarrierSync()`

A cache refresh queries the OS. Values can remain stale until the next call after expiry. For continuously changing battery or audio state, use [React hooks](/api/hooks).

Measure latency in your app with its actual device, OS, build mode, and cache state.

---

## Platform Compatibility Matrix

Support differs between members in the same category. Use the badges beside each API or grouped property above. See [badge definitions](/api/#availability-badges) and [web limitations](/guide/web-support).

---

## Next Steps

- View [Type Definitions](/api/types) for TypeScript types
- Check out [Usage Examples](/examples/basic-usage)
- Read the [Migration Guide](/api/migration) for upgrading from `react-native-device-info`
