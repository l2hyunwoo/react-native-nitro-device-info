# Device and display

Read the model, identifiers, hardware features, and screen.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## Core Device Information {#core-device-information-9-apis}

Read these properties without `await`.

### `deviceId: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

On iOS, the identifier that Apple gives each model. On Android, the name of the main board (`Build.BOARD`). In 1.x, the Android value was `Build.MODEL`. See [changed values](/guide/v2#android-model-values).

```typescript
const deviceId = DeviceInfoModule.deviceId;
// iOS: "iPhone14,2"
// tvOS: "AppleTV14,1"
// Mac Catalyst: "Mac16,5"
// Android: Build.BOARD, such as "panther" for a Pixel 7
```

### `brand: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

The brand the device is sold under. On Android, this is `Build.BRAND` as the device reports it. Upper and lower case differ by manufacturer, so ignore case when you compare.

```typescript
const brand = DeviceInfoModule.brand;
// iOS: "Apple"
// Android: Build.BRAND, such as "google" for a Pixel
```

### `model: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

On iOS, the product name of the device. A device that this release does not know yet gets a general name instead.

On Android, the model name that the manufacturer sets (`Build.MODEL`). In 1.x, it was `Build.DEVICE`. See [changed values](/guide/v2#android-model-values).

```typescript
const model = DeviceInfoModule.model;
// iOS: "iPhone 18 Pro", "iPhone Duo", "iPad Pro 11-inch (M5)"
// Android: Build.MODEL, such as "Pixel 7" or "SM-S921B"
```

### `systemName: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

The name of the operating system.

```typescript
const systemName = DeviceInfoModule.systemName;
// iOS: "iOS" or "iPadOS"
// Android: "Android"
```

### `systemVersion: string`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The version of the operating system.

```typescript
const systemVersion = DeviceInfoModule.systemVersion;
// iOS: "15.0", "16.2.1"
// Android: "12", "13", "14"
```

### `deviceType: DeviceType`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

What kind of device the app runs on.

```typescript
const deviceType = DeviceInfoModule.deviceType;
// "Handset" | "Tablet" | "Tv" | "Desktop" | "GamingConsole" | "unknown"
```

When an iPhone or iPad app runs on a Mac with Apple silicon, the value is not `"Desktop"`. It is `"Tablet"` if the app supports iPad, and `"Handset"` if it supports only iPhone, because [iOS reports those idioms](https://developer.apple.com/documentation/apple-silicon/adapting-ios-code-to-run-in-the-macos-environment). Use [`isiOSAppOnMac`](#isiosapponmac-boolean) to detect the Mac.

### `uniqueId: string | undefined` {#uniqueid-string}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get an identifier for the device. The same device can get another value later.

```typescript
const uniqueId = DeviceInfoModule.uniqueId;
// iOS: IDFV (Identifier for Vendor)
// Android: ANDROID_ID
// Example: "FCDBD8EF-62FC-4ECB-B2F5-92C9E79AC7F9"
```

- **iOS**: The IDFV, an identifier that all apps of one developer (vendor) share on a device. It can change after the user deletes all of these apps.
- **Android**: ANDROID_ID. The Android version decides which apps share it and when it resets.

When the platform gives no identifier, the value is `undefined`. Do not use this value to identify a device forever or in place of a user account. See [Apple IDFV](https://developer.apple.com/documentation/uikit/uidevice/identifierforvendor) and [Android ANDROID_ID](https://developer.android.com/reference/android/provider/Settings.Secure#ANDROID_ID).

### `manufacturer: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

The company that made the device. On Android, this is `Build.MANUFACTURER` as the device reports it.

```typescript
const manufacturer = DeviceInfoModule.manufacturer;
// iOS: "Apple"
// Android: Build.MANUFACTURER, such as "Google" for a Pixel
```

### `deviceName: string | undefined` {#devicename-string}

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The name of the device in its settings.

```typescript
const deviceName = DeviceInfoModule.deviceName;
// Example: "John's iPhone", "My Galaxy S21"
```

From iOS 16, the value is a general name such as `"iPhone"`, unless Apple gave your app the [entitlement for the name that the user set](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.device-information.user-assigned-device-name). It is `undefined` when the name cannot be read.

## Device Capabilities {#device-capabilities-10-apis}

Check what kind of device it is and which hardware it has.

### `isTablet: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the device is a tablet.

```typescript
const isTablet = DeviceInfoModule.isTablet;
// iPad → true
// iPhone → false
```

- **iOS**: `true` when iOS reports an iPad (`UIDevice.userInterfaceIdiom`).
- **Android**: `true` when the smallest screen width is 600 dp or more.

### `getIsTabletSized(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 27.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

Check if the app runs on an iOS simulator or an Android emulator.

```typescript
const isEmulator = DeviceInfoModule.isEmulator;
```

### `isiOSAppOnMac: boolean`

<span class="rp-badge rp-badge--tip">Since v1.13.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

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

Get the year in which a device with this much memory was a high-end model. Use it to choose how much work your app does on the device.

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

The value is an estimate, not the release year. The library looks up the memory (RAM) in this table, which extends the device-year-class table of Facebook:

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

Check if the device has a camera. On an iOS simulator, it is `false`.

```typescript
const hasCamera = DeviceInfoModule.isCameraPresent;
```

This check does not ask for the camera permission. Even when it is `true`, your app needs the permission before it can use the camera.

On iOS, versions before v1.9.0 always return `true`. See the [change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/be976f0).

### `isPinOrFingerprintSet: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (since v1.9.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the user set a screen lock, such as a PIN, a fingerprint, or Face ID. On iOS, it is `true` when the device can check its owner. This includes the passcode, also when Face ID or Touch ID is locked. Without a passcode, it is `false`.

```typescript
const isSecure = DeviceInfoModule.isPinOrFingerprintSet;
```

This check does not authenticate the user and shows no prompt. Each read checks again.

On iOS, versions before v1.9.0 always return `false`. See the [change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/801903e).

### `isHardwareKeyStoreAvailable: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.1</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android API 24+: limited</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the key storage of the platform is available. On Android, `true` does not mean that hardware protects the keys.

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

Check if Android classifies the device as one with little memory (RAM).

```typescript
const isLowRam = DeviceInfoModule.isLowRamDevice;
// Android: true/false
// iOS: false
```

On iOS and web, it is always `false`.

## Display & Screen {#display--screen-9-apis}

Read the shape, brightness, and refresh rate of the screen.

### `getHasNotch(): boolean | undefined` {#gethasnotch-boolean}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the iPhone has a notch. An iPhone with a Dynamic Island has no notch, so the result is `false` there. Use [`getHasDynamicIsland()`](#gethasdynamicisland-boolean) for those.

```typescript
const hasNotch = DeviceInfoModule.getHasNotch();
// iPhone X, 11, 12, 13 → true
// iPhone SE, 8, 14 Pro, 15 → false
```

- The library looks at the space that iOS keeps free at the top of the app window. Before the window appears, the result is `false`. Do not call it while the app starts.
- On iPad, the result is always `false`. On Android and web, it is `undefined`, because the platform does not tell.
- To keep content away from the notch, use the insets of `react-native-safe-area-context`, not this result.

### `getHasDynamicIsland(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the iPhone has a Dynamic Island.

```typescript
const hasDynamicIsland = DeviceInfoModule.getHasDynamicIsland();
// iPhone 14 Pro, 15 Pro → true
// iPhone 14, 13 → false
```

It also looks at the app window, so the result is `false` before the window appears. On iPad, Android, and web, it is always `false`.

### `isDisplayZoomed: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the user turned on Display Zoom in the iOS settings.

```typescript
const isZoomed = DeviceInfoModule.isDisplayZoomed;
// iOS: true/false based on display zoom setting
// Android: false
```

### `getIsLandscape(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Check if the device is in landscape. The platforms look at different things:

- **iOS**: How the user holds the **device**, not how the screen is drawn. When the device lies flat, the result is `false`, even if the screen shows a landscape layout.
- **Android**: The orientation of the screen configuration.
- **Web**: `true` when the screen is wider than it is high.

```typescript
const isLandscape = DeviceInfoModule.getIsLandscape();
```

To choose a layout, compare the width and height from `useWindowDimensions()` of React Native instead. It follows the app window, and your component renders again when the window changes.

### `getBrightness(): number | undefined` {#getbrightness-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the brightness of the screen, from `0` (dark) to `1` (bright). Only iOS gives this value.

```typescript
const brightness = DeviceInfoModule.getBrightness();
if (brightness !== undefined) {
  console.log(`Brightness: ${(brightness * 100).toFixed(0)}%`);
}
// iOS: 0.0 to 1.0
// Android and web: undefined
```

### `getFontScale(): number`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how much larger or smaller the user made the text in the system settings. The default size is `1`.

```typescript
const fontScale = DeviceInfoModule.getFontScale();
// Example: 1.0 (normal), 1.2 (large), 0.85 (small)
```

### `isLiquidGlassAvailable: boolean`

<span class="rp-badge rp-badge--tip">Since v1.2.1</span> <span class="rp-badge rp-badge--info">iOS 26+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if your app can use the Liquid Glass effect of iOS 26.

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

The result is `false` when you build the app with a Swift compiler older than 6.2, or when the `Info.plist` of the app sets `UIDesignRequiresCompatibility` to `true`.

### `getRefreshRate(): number | undefined` {#getrefreshrate-number}

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the current refresh rate of the main display in Hz, rounded to two decimals. The system can lower it to save power.

```typescript
const refreshRate = DeviceInfoModule.getRefreshRate(); // 120
```

Returns `undefined` on iOS and web. iOS has no API for the current rate; use [`getMaxRefreshRate()`](#getmaxrefreshrate-number) there. To follow changes, use [`addRefreshRateListener()`](/api/events#addrefreshratelistenerlistener-refreshrate-number--void---void).

### `getMaxRefreshRate(): number | undefined` {#getmaxrefreshrate-number}

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the highest refresh rate that the main display supports, in Hz.

```typescript
const isHighRefreshRate = (DeviceInfoModule.getMaxRefreshRate() ?? 60) > 60;
```

Returns `undefined` on web.
