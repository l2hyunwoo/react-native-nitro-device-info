# Device and display

Read the model, identifiers, hardware features, and screen.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## Core Device Information {#core-device-information-9-apis}

These properties return synchronously.

### `deviceId: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Device model identifier. In 1.x, the Android value was `Build.MODEL`. See [changed values](/guide/v2#android-model-values).

```typescript
const deviceId = DeviceInfoModule.deviceId;
// iOS: "iPhone14,2"
// tvOS: "AppleTV14,1"
// Mac Catalyst: "Mac16,5"
// Android: Build.BOARD, such as "panther" for a Pixel 7
```

### `brand: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Device brand/manufacturer name.

```typescript
const brand = DeviceInfoModule.brand;
// iOS: "Apple"
// Android: "Samsung", "Google", "OnePlus", etc.
```

### `model: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Device model marketing name. Maps the hardware identifier to a human-readable name, falling back to a generic name for unknown devices.

On Android, this is `Build.MODEL`. In 1.x, it was `Build.DEVICE`. See [changed values](/guide/v2#android-model-values).

```typescript
const model = DeviceInfoModule.model;
// iOS: "iPhone 18 Pro", "iPhone Duo", "iPad Pro 11-inch (M5)"
// Android: Build.MODEL, such as "Pixel 7" or "SM-S921B"
```

### `systemName: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Operating system name.

```typescript
const systemName = DeviceInfoModule.systemName;
// iOS: "iOS" or "iPadOS"
// Android: "Android"
```

### `systemVersion: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Operating system version string.

```typescript
const systemVersion = DeviceInfoModule.systemVersion;
// iOS: "15.0", "16.2.1"
// Android: "12", "13", "14"
```

### `deviceType: DeviceType`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Device type category.

```typescript
const deviceType = DeviceInfoModule.deviceType;
// "Handset" | "Tablet" | "Tv" | "Desktop" | "GamingConsole" | "unknown"
```

When an iPhone or iPad app runs on a Mac with Apple silicon, the value is not `"Desktop"`. It is `"Tablet"` if the app supports iPad, and `"Handset"` if it supports only iPhone, because [iOS reports those idioms](https://developer.apple.com/documentation/apple-silicon/adapting-ios-code-to-run-in-the-macos-environment). Use [`isiOSAppOnMac`](#isiosapponmac-boolean) to detect the Mac.

### `uniqueId: string | undefined` {#uniqueid-string}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get device manufacturer name.

```typescript
const manufacturer = DeviceInfoModule.manufacturer;
// iOS: "Apple"
// Android: "Samsung", "Google", "Xiaomi", etc.
```

### `deviceName: string | undefined` {#devicename-string}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get user-assigned device name.

```typescript
const deviceName = DeviceInfoModule.deviceName;
// Example: "John's iPhone", "My Galaxy S21"
```

## Device Capabilities {#device-capabilities-10-apis}

Boolean checks for device features and hardware availability.

### `isTablet: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if device is a tablet.

```typescript
const isTablet = DeviceInfoModule.isTablet;
// iPad → true
// iPhone → false
```

- **iOS**: Based on UIDevice.userInterfaceIdiom
- **Android**: Based on smallest screen width >= 600dp

### `getIsTabletSized(): boolean`

<span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

To follow changes, use [`addFoldPostureListener()`](/api/events#addfoldposturelistenerlistener-posture-foldposture--void---void).

### `isEmulator: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if running in simulator/emulator.

```typescript
const isEmulator = DeviceInfoModule.isEmulator;
```

### `isiOSAppOnMac: boolean`

<span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if this is an iPhone or iPad app that runs on a Mac with Apple silicon. Apple calls this "Designed for iPad" or "Designed for iPhone".

```typescript
if (DeviceInfoModule.isiOSAppOnMac) {
  // Turn off features that need iPhone or iPad hardware
}
```

It reads [`ProcessInfo.isiOSAppOnMac`](https://developer.apple.com/documentation/foundation/processinfo/isiosapponmac). It is `false` on iPhone, iPad, tvOS, visionOS, Android, and web.

It is also `false` in a Mac Catalyst app, which is a separate build for the Mac. Apple's `ProcessInfo.isMacCatalystApp` is `true` in both cases, so it cannot tell them apart:

| App on a Mac | `isiOSAppOnMac` | Apple's `isMacCatalystApp` |
| --- | --- | --- |
| iPhone or iPad app, not changed for the Mac | `true` | `true` |
| Mac Catalyst app | `false` | `true` |

[`deviceType`](#devicetype-devicetype) is `"Tablet"` or `"Handset"` for an iPhone or iPad app on a Mac. For a Mac Catalyst app, it is `"Tablet"`, or `"Desktop"` if the app uses the [Mac idiom](https://developer.apple.com/documentation/uikit/choosing-a-user-interface-idiom-for-your-mac-app).

### `deviceYearClass: number | undefined` {#deviceyearclass-number}

<span class="rp-badge rp-badge--tip">Since v1.4.2</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

| RAM | Android | iOS |
|-----|---------|-----|
| ≤512 MB | 2009–2010 | 2010 |
| ≤1 GB | 2009–2012 | 2012 |
| ≤1.5 GB | 2012–2013 | 2014 |
| ≤2 GB | 2013 | 2014 |
| ≤3 GB | 2014 | 2016 |
| ≤4 GB | 2015 | 2018 |
| ≤6 GB | 2017 | 2020 |
| ≤8 GB | 2019 | 2022 |
| ≤12 GB | 2021 | 2024 |
| ≤16 GB | 2023 | 2024 |
| >16 GB | 2025 | 2024 |

At 1.5 GB or less, the Android value also depends on the CPU.

### `isCameraPresent: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (since v1.9.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The iOS implementation is available from v1.9.0. Published versions through v1.8.3 return `true` unconditionally. See the [implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/be976f0).

Check if camera hardware is available. On iOS, returns `false` on the simulator or when no video capture device exists. This check does not request camera permission; a `true` result does not mean the app has permission to capture video.

```typescript
const hasCamera = DeviceInfoModule.isCameraPresent;
```

### `isPinOrFingerprintSet: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (since v1.9.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The iOS implementation is available from v1.9.0. Published versions through v1.8.3 return `false` unconditionally. See the [implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/801903e).

Check if PIN, fingerprint, or Face ID is configured. On iOS, checks whether device-owner authentication is available, including the device passcode fallback when biometrics are unavailable or locked out. Returns `false` when no passcode is set. This check does not authenticate the user or show a prompt; the result is checked again on each read.

```typescript
const isSecure = DeviceInfoModule.isPinOrFingerprintSet;
```

### `isHardwareKeyStoreAvailable: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.1</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android API 24+: limited</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

## Display & Screen {#display--screen-9-apis}

Screen and display-related properties.

### `getHasNotch(): boolean | undefined` {#gethasnotch-boolean}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if iOS Display Zoom is enabled.

```typescript
const isZoomed = DeviceInfoModule.isDisplayZoomed;
// iOS: true/false based on display zoom setting
// Android: false
```

**Platform**: iOS only

### `getIsLandscape(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Check if device is in landscape orientation.

```typescript
const isLandscape = DeviceInfoModule.getIsLandscape();
```

### `getBrightness(): number | undefined` {#getbrightness-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

Returns `undefined` on iOS and web. iOS has no API for the current rate; use [`getMaxRefreshRate()`](#getmaxrefreshrate-number) there. To follow changes, use [`addRefreshRateListener()`](/api/events#addrefreshratelistenerlistener-refreshrate-number--void---void).

### `getMaxRefreshRate(): number | undefined` {#getmaxrefreshrate-number}

<span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the highest refresh rate that the main display supports, in Hz.

```typescript
const isHighRefreshRate = (DeviceInfoModule.getMaxRefreshRate() ?? 60) > 60;
```

Returns `undefined` on web.
