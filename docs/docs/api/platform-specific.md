---
description: "Properties and methods that return a value only on Android or only on iOS, and legacy names."
---

# Android, iOS, and legacy APIs

APIs that have a value on only one platform, and properties kept for compatibility.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## Android Platform {#android-platform-20-apis}

Android-specific APIs and build information.

### `apiLevel: number`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get Android API level.

```typescript
const apiLevel = DeviceInfoModule.apiLevel;
// Android 12 → 31
// Android 13 → 33
// iOS → -1
```

**Platform**: Android only

### `apiLevelFull: number`

<span class="rp-badge rp-badge--tip">Since v1.10.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get Android API level with the minor version (`Build.VERSION.SDK_INT_FULL`).

The value is the major version times 100000, plus the minor version. Android has minor SDK releases since Android 16, and `apiLevel` is the same for all of them. Use this value to check for an API added in a minor release. Below Android 16 (API 36) it is `apiLevel * 100000`.

```typescript
const apiLevelFull = DeviceInfoModule.apiLevelFull;
// Android 15 → 3500000
// Android 16 → 3600000
// Android 16 QPR2 (36.1) → 3600001
// iOS → -1

// An API added in Android 16 QPR2 (Build.VERSION_CODES_FULL.BAKLAVA_1)
const hasBaklava1Apis = apiLevelFull >= 3600001;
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

Your app must contain `com.google.android.gms:play-services-base`. The library does not add it, and without it this method returns `false` even on a device with Google Play Services. Many Google and Firebase libraries already include it. If your app has none of them, add it to `android/app/build.gradle`:

```groovy
dependencies {
    implementation "com.google.android.gms:play-services-base:18.5.0"
}
```

If Expo generates your `android` folder, `npx expo prebuild --clean` removes this edit. Add the dependency with a config plugin instead.

**Platform**: Android only

### `getHasHms(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the HMS Core (Huawei Mobile Services) package is installed. This method does not check whether the services can be used.

```typescript
const hasHms = DeviceInfoModule.getHasHms();
// HMS Core is installed → true
// Otherwise, and on iOS → false
```

**Platform**: Android (Huawei devices) only

From Android 11, an app that targets API 30 or higher cannot find most other apps unless its manifest declares them. The library declares the packages that it checks, and the build adds them to your app's merged manifest as `<queries>`. You do not need to add anything.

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

### `mediaPerformanceClass: number`

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the [media performance class](https://developer.android.com/topic/performance/performance-class) that the manufacturer declares. The value is the API level whose requirements the device meets.

```typescript
if (DeviceInfoModule.mediaPerformanceClass >= 33) {
  enableHighQualityVideo();
}
```

Returns `0` if the device declares none, and `-1` on iOS, on web, and below Android 12 (API 31).

### `socManufacturer: string`

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the manufacturer of the main chip (SoC), such as `"Google"` or `"QTI"`. Returns `"unknown"` on iOS, on web, and below Android 12 (API 31).

### `socModel: string`

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the model of the main chip (SoC), such as `"SM8650"`. Returns `"unknown"` on iOS, on web, and below Android 12 (API 31).

### `getIsDeveloperOptionsEnabled(): boolean`

<span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the user turned on developer options. Returns `false` on iOS and web.

Many developers and power users leave them on, so do not treat this as a sign of an unsafe device.

### Android Build Information

Synchronous properties providing Android system build information.

**Platform**: Android only (all return "unknown" or default values on iOS)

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

## iOS Platform {#ios-platform-2-apis}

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

### `syncUniqueId(): Promise<string>`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: ID only</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Write the current IDFV to an app-specific Keychain item on iOS. This method does not enable iCloud Keychain synchronization or restore an earlier IDFV.

```typescript
const uniqueId = await DeviceInfoModule.syncUniqueId();
// iOS: Writes and returns the current IDFV.
// Android: Returns uniqueId without a Keychain operation.
```

**Platform**: iOS (no-op on Android)

## Legacy Compatibility {#legacy-compatibility-2-apis}

Deprecated APIs for backward compatibility.

### `totalDiskCapacityOld: number`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get total disk capacity using legacy Android API.

```typescript
const totalDiskOld = DeviceInfoModule.totalDiskCapacityOld;
// Android: Uses old StatFs API (pre-Jelly Bean compatibility)
// iOS: Alias to totalDiskCapacity
```

### `getFreeDiskStorageOld(): number`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get free disk storage using legacy Android API.

```typescript
const freeDiskOld = DeviceInfoModule.getFreeDiskStorageOld();
// Android: Uses old StatFs API (pre-Jelly Bean compatibility)
// iOS: Alias to getFreeDiskStorage()
```

---

### Unsupported compatibility properties

These names exist for API compatibility. This package has no Windows native target. They return fixed defaults on iOS, Android, and web.

| Property | Availability | Default |
| --- | --- | --- |
| `isMouseConnected` | <span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> | `false` |
| `isKeyboardConnected` | <span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> | `false` |
| `hostNames` | <span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> | `[]` |
| `isTabletMode` | <span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> | `false` |
