---
description: "Properties and methods that return a value only on Android or only on iOS, and legacy names."
---

# Android, iOS, and legacy APIs

APIs that have a value on only one platform, and properties kept for compatibility.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## Android Platform {#android-platform-20-apis}

Read the Android version, features, and build. On iOS and web, these APIs return a fallback value, except `buildId`, which also has a real value on iOS.

### `apiLevel: number`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the API level of the Android version on the device.

```typescript
const apiLevel = DeviceInfoModule.apiLevel;
// Android 12 → 31
// Android 13 → 33
// iOS → -1
```

### `apiLevelFull: number`

<span class="rp-badge rp-badge--tip">Since v1.10.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the API level with the minor version (`Build.VERSION.SDK_INT_FULL`). Since Android 16, Android also has minor releases that add APIs, and `apiLevel` is the same for all of them. Use this value to check for an API from a minor release.

The value is the API level times 100000, plus the minor version. Below Android 16 (API 36), it is `apiLevel * 100000`.

```typescript
const apiLevelFull = DeviceInfoModule.apiLevelFull;
// Android 15 → 3500000
// Android 16 → 3600000
// Android 16 QPR2 (36.1) → 3600001
// iOS → -1

// An API added in Android 16 QPR2 (Build.VERSION_CODES_FULL.BAKLAVA_1)
const hasBaklava1Apis = apiLevelFull >= 3600001;
```

### `navigationMode: NavigationMode`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how the user goes back and home: with gestures or with buttons. Use it, for example, to add space below a bottom sheet for the gesture area.

```typescript
const navMode = DeviceInfoModule.navigationMode;
// Android with gesture nav → "gesture"
// Android with 3-button nav → "buttons"
// Android with 2-button nav → "twobuttons"
// iOS → "unknown"
```

| Value | Description |
|-------|-------------|
| `gesture` | Gestures only |
| `buttons` | Three buttons: Back, Home, and Recent. Also the value below Android 10 (API 29), which has no gesture navigation |
| `twobuttons` | Back and Home buttons, with a swipe up from Home |
| `unknown` | The mode cannot be read. Always the value on iOS and web |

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

### `getHasGms(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if Google Mobile Services (GMS, also called Google Play services) are available on the device. Push notifications and maps from Google, for example, need them.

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

### `getHasHms(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if HMS Core (Huawei Mobile Services) is installed. The result does not tell you if your app can use the services.

```typescript
const hasHms = DeviceInfoModule.getHasHms();
// HMS Core is installed → true
// Otherwise, and on iOS → false
```

From Android 11, an app that targets API 30 or higher cannot find most other apps unless its manifest declares them. The library declares the packages that it checks, and the build adds them to your app's merged manifest as `<queries>`. You do not need to add anything.

### `hasSystemFeature(feature: string): boolean`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the device has one Android feature. Pass a name from [`PackageManager`](https://developer.android.com/reference/android/content/pm/PackageManager), such as:

- `android.hardware.camera`
- `android.hardware.nfc`
- `android.hardware.bluetooth`
- `android.hardware.wifi`

```typescript
const hasNfc = DeviceInfoModule.hasSystemFeature('android.hardware.nfc');
// Android → true/false based on hardware
// iOS → false
```

### `systemAvailableFeatures: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the names of all Android features that the device has.

```typescript
const features = DeviceInfoModule.systemAvailableFeatures;
// Android: ["android.hardware.camera", "android.hardware.nfc", ...]
// iOS: []
```

### `supportedMediaTypeList: string[]`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the audio and video formats (MIME types) that the device has a codec for.

```typescript
const mediaTypes = DeviceInfoModule.supportedMediaTypeList;
// Android: ["video/avc", "audio/mp4a-latm", ...]
// iOS: []
```

### `mediaPerformanceClass: number`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the [media performance class](https://developer.android.com/topic/performance/performance-class) of the device. The manufacturer declares it. The value `33`, for example, means that the device meets the media requirements of Android 13 (API 33).

```typescript
if (DeviceInfoModule.mediaPerformanceClass >= 33) {
  enableHighQualityVideo();
}
```

Returns `0` if the device declares none, and `-1` on iOS, on web, and below Android 12 (API 31).

### `socManufacturer: string`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the manufacturer of the main chip (SoC), such as `"Google"` or `"QTI"`. Returns `"unknown"` on iOS, on web, and below Android 12 (API 31).

### `socModel: string`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the model of the main chip (SoC), such as `"SM8650"`. Returns `"unknown"` on iOS, on web, and below Android 12 (API 31).

### `getIsDeveloperOptionsEnabled(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the user turned on developer options. Returns `false` on iOS and web.

Many developers and power users leave them on, so do not treat this as a sign of an unsafe device.

### Android Build Information

Read these properties to find out which Android build the device runs. On iOS, only `buildId` has a real value. The others are `"unknown"`, except `baseOs` (`""`) and `previewSdkInt` (`0`).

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

To read `serialNumber` on Android 8 and 9, the user must grant `READ_PHONE_STATE` to your app. From Android 10, ordinary apps cannot read it, even with that permission. The first result is cached, so ask for the permission before you read the value.

## iOS Platform {#ios-platform-2-apis}

Get a DeviceCheck token, or save the device identifier.

### `getDeviceToken(): Promise<string>`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: rejects</span> <span class="rp-badge rp-badge--warning">Web: rejects</span>

Get a token for Apple DeviceCheck. Send it to your server, which can then ask Apple for the two bits that Apple stores for each device.

```typescript
try {
  const deviceToken = await DeviceInfoModule.getDeviceToken();
  console.log('DeviceCheck token:', deviceToken);
} catch (error) {
  console.error('DeviceCheck error:', error);
}
```

The Promise rejects on Android and web, and when iOS cannot create a token.

### `syncUniqueId(): Promise<string>`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: ID only</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Save the current identifier ([`uniqueId`](/api/device#uniqueid-string)) in the iOS Keychain of your app, and return it. The method only writes: it does not give you an identifier that was saved earlier, and it does not sync the value to iCloud Keychain. On Android, it returns `uniqueId` and saves nothing.

```typescript
const uniqueId = await DeviceInfoModule.syncUniqueId();
// iOS: Writes and returns the current IDFV.
// Android: Returns uniqueId without a Keychain operation.
```

## Legacy Compatibility {#legacy-compatibility-2-apis}

These APIs keep old code working. Do not use them in new code.

### `totalDiskCapacityOld: number`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The old name of [`totalDiskCapacity`](/api/system#totaldiskcapacity-number). It returns the same value.

```typescript
const totalDiskOld = DeviceInfoModule.totalDiskCapacityOld;
```

### `getFreeDiskStorageOld(): number`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The old name of [`getFreeDiskStorage()`](/api/system#getfreediskstorage-number). It returns the same value.

```typescript
const freeDiskOld = DeviceInfoModule.getFreeDiskStorageOld();
```

---

### Unsupported compatibility properties

These properties are for Windows, which this package does not support. They always return the same value on every platform, so do not read them in new code.

| Property | Availability | Value |
| --- | --- | --- |
| `isMouseConnected` | <span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> | `false` |
| `isKeyboardConnected` | <span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> | `false` |
| `hostNames` | <span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> | `[]` |
| `isTabletMode` | <span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span> | `false` |
