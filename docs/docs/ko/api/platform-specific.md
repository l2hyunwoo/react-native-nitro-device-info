---
description: "Android나 iOS에서만 값을 주는 속성과 메서드, 그리고 예전 이름입니다."
translationOf: api/platform-specific.md
---

# Android, iOS, 레거시 API {#android-ios-and-legacy-apis}

한 플랫폼에서만 값이 있는 API와 호환성을 위해 남겨 둔 속성입니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## Android 플랫폼 {#android-platform-20-apis}

Android 전용 API와 빌드 정보입니다.

### `apiLevel: number` {#apilevel-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Android API 수준을 읽습니다.

```typescript
const apiLevel = DeviceInfoModule.apiLevel;
// Android 12 → 31
// Android 13 → 33
// iOS → -1
```

**플랫폼**: Android 전용

### `apiLevelFull: number` {#apilevelfull-number}

<span class="rp-badge rp-badge--tip">v1.10.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

마이너 버전을 포함한 Android API 수준(`Build.VERSION.SDK_INT_FULL`)을 읽습니다.

값은 메이저 버전에 100000을 곱하고 마이너 버전을 더한 수입니다. Android 16부터 마이너 SDK 릴리스가 있으며, `apiLevel`은 이들 모두에서 같습니다. 마이너 릴리스에 추가된 API를 확인할 때 이 값을 사용합니다. Android 16(API 36) 미만에서는 `apiLevel * 100000`입니다.

```typescript
const apiLevelFull = DeviceInfoModule.apiLevelFull;
// Android 15 → 3500000
// Android 16 → 3600000
// Android 16 QPR2 (36.1) → 3600001
// iOS → -1

// Android 16 QPR2에 추가된 API (Build.VERSION_CODES_FULL.BAKLAVA_1)
const hasBaklava1Apis = apiLevelFull >= 3600001;
```

**플랫폼**: Android 전용

### `navigationMode: NavigationMode` {#navigationmode-navigationmode}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Android 내비게이션 방식을 읽습니다.

```typescript
const navMode = DeviceInfoModule.navigationMode;
// Android with gesture nav → "gesture"
// Android with 3-button nav → "buttons"
// Android with 2-button nav → "twobuttons"
// iOS → "unknown"
```

**타입**: `'gesture' | 'buttons' | 'twobuttons' | 'unknown'`

**플랫폼**: Android 전용(iOS에서는 "unknown" 반환)

**값**:

| 값 | 설명 |
|-------|-------------|
| `gesture` | 제스처 내비게이션(스와이프 기반) |
| `buttons` | 기존 3버튼 내비게이션(뒤로, 홈, 최근 앱) |
| `twobuttons` | 2버튼 내비게이션(뒤로, 위로 스와이프하는 홈) |
| `unknown` | 판단 불가(iOS에서는 항상 이 값) |

**활용 예**:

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

**참고**: 내비게이션 방식 감지는 Android 10(API 29) 이상이 필요합니다. 이전 Android에서는 제스처 내비게이션을 지원하지 않았으므로 `"buttons"`를 반환합니다.

### `getHasGms(): boolean` {#gethasgms-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Google Mobile Services 사용 가능 여부를 확인합니다.

```typescript
const hasGms = DeviceInfoModule.getHasGms();
// Android with Play Services → true
// Huawei devices without GMS → false
// iOS → false
```

앱에 `com.google.android.gms:play-services-base`가 있어야 합니다. 라이브러리는 이 의존성을 추가하지 않으며, 없으면 Google Play Services가 있는 기기에서도 `false`를 반환합니다. Google과 Firebase 라이브러리에는 이미 들어 있는 경우가 많습니다. 없다면 `android/app/build.gradle`에 추가하세요.

```groovy
dependencies {
    implementation "com.google.android.gms:play-services-base:18.5.0"
}
```

Expo가 `android` 폴더를 만드는 앱에서는 `npx expo prebuild --clean`을 실행하면 이 수정이 지워집니다. 대신 config plugin으로 의존성을 추가하세요.

**플랫폼**: Android 전용

### `getHasHms(): boolean` {#gethashms-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

HMS Core(Huawei Mobile Services) 패키지가 설치되어 있는지 확인합니다. 서비스를 실제로 쓸 수 있는지는 확인하지 않습니다.

```typescript
const hasHms = DeviceInfoModule.getHasHms();
// HMS Core is installed → true
// Otherwise, and on iOS → false
```

**플랫폼**: Android(Huawei 기기) 전용

Android 11부터 target API가 30 이상인 앱은 매니페스트에 선언하지 않은 다른 앱을 대부분 찾을 수 없습니다. 라이브러리가 확인하는 패키지를 직접 선언하며, 빌드할 때 앱의 병합 매니페스트에 `<queries>`로 추가됩니다. 앱에서 따로 추가할 것은 없습니다.

### `hasSystemFeature(feature: string): boolean` {#hassystemfeaturefeature-string-boolean}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

특정 시스템 기능의 사용 가능 여부를 확인합니다.

```typescript
const hasNfc = DeviceInfoModule.hasSystemFeature('android.hardware.nfc');
// Android → true/false based on hardware
// iOS → false
```

**플랫폼**: Android 전용

**주요 기능**:

- `android.hardware.camera`
- `android.hardware.nfc`
- `android.hardware.bluetooth`
- `android.hardware.wifi`

### `systemAvailableFeatures: string[]` {#systemavailablefeatures-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

사용 가능한 모든 시스템 기능 목록을 읽습니다.

```typescript
const features = DeviceInfoModule.systemAvailableFeatures;
// Android: ["android.hardware.camera", "android.hardware.nfc", ...]
// iOS: []
```

**플랫폼**: Android 전용

### `supportedMediaTypeList: string[]` {#supportedmediatypelist-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

지원하는 미디어·코덱 타입 목록을 읽습니다.

```typescript
const mediaTypes = DeviceInfoModule.supportedMediaTypeList;
// Android: ["video/avc", "audio/mp4a-latm", ...]
// iOS: []
```

**플랫폼**: Android 전용

### `mediaPerformanceClass: number` {#mediaperformanceclass}

<span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

제조사가 선언한 [미디어 성능 등급](https://developer.android.com/topic/performance/performance-class)을 읽습니다. 값은 기기가 요건을 충족하는 API 레벨입니다.

```typescript
if (DeviceInfoModule.mediaPerformanceClass >= 33) {
  enableHighQualityVideo();
}
```

선언하지 않은 기기는 `0`, iOS, 웹, Android 12(API 31) 미만은 `-1`입니다.

### `socManufacturer: string` {#socmanufacturer}

<span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

메인 칩(SoC)의 제조사를 읽습니다. 예: `"Google"`, `"QTI"`. iOS, 웹, Android 12(API 31) 미만에서는 `"unknown"`입니다.

### `socModel: string` {#socmodel}

<span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

메인 칩(SoC)의 모델을 읽습니다. 예: `"SM8650"`. iOS, 웹, Android 12(API 31) 미만에서는 `"unknown"`입니다.

### `getIsDeveloperOptionsEnabled(): boolean` {#getisdeveloperoptionsenabled}

<span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

사용자가 개발자 옵션을 켰는지 확인합니다. iOS와 웹에서는 `false`입니다.

개발자와 고급 사용자는 켜 둔 채로 쓰는 경우가 많으므로 안전하지 않은 기기라는 신호로 쓰지 마세요.

### Android 빌드 정보 {#android-build-information}

Android 시스템 빌드 정보를 읽는 동기 속성입니다.

**플랫폼**: Android 전용(iOS에서는 모두 "unknown" 또는 기본값 반환)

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

| 속성 | 지원 여부 |
| --- | --- |
| `serialNumber` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--warning">Android API 24+: 제한적 지원</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `androidId` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `previewSdkInt` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `securityPatch` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `codename` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `incremental` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `board` | <span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `bootloader` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `device` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `display` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `fingerprint` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `hardware` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `host` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `product` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `tags` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `type` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `baseOs` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `radioVersion` | <span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |
| `buildId` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> |

`buildId`는 Android에서 `Build.ID`, iOS에서 `23F77` 같은 OS 빌드 버전입니다. iOS 시뮬레이터에서는 호스트 macOS의 빌드 버전입니다.

`serialNumber`는 처음 접근할 때 캐시합니다. Android 8–9에서는 `READ_PHONE_STATE` 권한을 받아야 합니다. Android 10 이상은 권한을 받아도 일반 앱의 접근을 제한합니다.

## iOS 플랫폼 {#ios-platform-2-apis}

iOS 전용 API입니다.

### `getDeviceToken(): Promise<string>` {#getdevicetoken-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: reject</span> <span class="rp-badge rp-badge--warning">웹: reject</span>

Apple DeviceCheck 토큰을 읽습니다.

```typescript
try {
  const deviceToken = await DeviceInfoModule.getDeviceToken();
  console.log('DeviceCheck token:', deviceToken);
} catch (error) {
  console.error('DeviceCheck error:', error);
}
```

**플랫폼**: iOS. DeviceCheck는 iOS 11부터 있지만 이 패키지는 iOS 15.1 이상이 필요합니다. Android에서는 reject됩니다.

### `syncUniqueId(): Promise<string>` {#syncuniqueid-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: ID만 반환</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서 현재 IDFV를 앱 전용 Keychain 항목에 기록합니다. iCloud Keychain 동기화를 켜거나 이전 IDFV를 복원하지는 않습니다.

```typescript
const uniqueId = await DeviceInfoModule.syncUniqueId();
// iOS: Writes and returns the current IDFV.
// Android: Returns uniqueId without a Keychain operation.
```

**플랫폼**: iOS(Android에서는 기록 작업 없음)

## 레거시 호환 {#legacy-compatibility-2-apis}

이전 버전과의 호환을 위한 사용 중단 예정 API입니다.

### `totalDiskCapacityOld: number` {#totaldiskcapacityold-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

레거시 Android API로 전체 디스크 용량을 읽습니다.

```typescript
const totalDiskOld = DeviceInfoModule.totalDiskCapacityOld;
// Android: Uses old StatFs API (pre-Jelly Bean compatibility)
// iOS: Alias to totalDiskCapacity
```

### `getFreeDiskStorageOld(): number` {#getfreediskstorageold-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

레거시 Android API로 남은 디스크 공간을 읽습니다.

```typescript
const freeDiskOld = DeviceInfoModule.getFreeDiskStorageOld();
// Android: Uses old StatFs API (pre-Jelly Bean compatibility)
// iOS: Alias to getFreeDiskStorage()
```

---

### 지원하지 않는 호환 속성 {#unsupported-compatibility-properties}

API 호환성을 위해 유지하는 속성입니다. 이 패키지에는 Windows 네이티브 타깃이 없습니다. iOS, Android, 웹에서 고정 기본값을 반환합니다.

| 속성 | 지원 여부 | 기본값 |
| --- | --- | --- |
| `isMouseConnected` | <span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> | `false` |
| `isKeyboardConnected` | <span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> | `false` |
| `hostNames` | <span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> | `[]` |
| `isTabletMode` | <span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span> | `false` |
