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

Android의 버전과 기능, 빌드 정보를 읽습니다. iOS와 웹에서는 대체 값을 반환합니다. 다만 `buildId`는 iOS에서도 실제 값입니다.

### `apiLevel: number` {#apilevel-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기에 설치된 Android의 API 레벨을 읽습니다.

```typescript
const apiLevel = DeviceInfoModule.apiLevel;
// Android 12 → 31
// Android 13 → 33
// iOS → -1
```

### `apiLevelFull: number` {#apilevelfull-number}

<span class="rp-badge rp-badge--tip">v1.10.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

마이너 버전까지 담은 API 레벨(`Build.VERSION.SDK_INT_FULL`)을 읽습니다. Android 16부터는 마이너 릴리스에도 API가 추가되는데, `apiLevel`은 마이너 버전이 달라도 같습니다. 마이너 릴리스에 추가된 API를 쓸 수 있는지 확인할 때 이 값을 쓰세요.

값은 API 레벨에 100000을 곱하고 마이너 버전을 더한 수입니다. Android 16(API 36) 미만에서는 `apiLevel * 100000`입니다.

```typescript
const apiLevelFull = DeviceInfoModule.apiLevelFull;
// Android 15 → 3500000
// Android 16 → 3600000
// Android 16 QPR2 (36.1) → 3600001
// iOS → -1

// Android 16 QPR2에 추가된 API (Build.VERSION_CODES_FULL.BAKLAVA_1)
const hasBaklava1Apis = apiLevelFull >= 3600001;
```

### `navigationMode: NavigationMode` {#navigationmode-navigationmode}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

사용자가 뒤로 가거나 홈으로 갈 때 제스처를 쓰는지 버튼을 쓰는지 읽습니다. 화면 아래쪽 시트에 제스처 영역만큼 여백을 둘 때 쓸 수 있습니다.

```typescript
const navMode = DeviceInfoModule.navigationMode;
// Android with gesture nav → "gesture"
// Android with 3-button nav → "buttons"
// Android with 2-button nav → "twobuttons"
// iOS → "unknown"
```

| 값 | 설명 |
|-------|-------------|
| `gesture` | 제스처만 사용 |
| `buttons` | 뒤로, 홈, 최근 앱 버튼 세 개. 제스처 내비게이션이 없는 Android 10(API 29) 미만에서도 이 값 |
| `twobuttons` | 뒤로 버튼과 홈 버튼. 홈에서 위로 쓸어 올리는 동작도 사용 |
| `unknown` | 읽을 수 없음. iOS와 웹에서는 항상 이 값 |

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

### `getHasGms(): boolean` {#gethasgms-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기에서 Google Mobile Services(GMS, Google Play 서비스)를 쓸 수 있는지 확인합니다. Google의 푸시 알림이나 지도 등이 이 서비스를 사용합니다.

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

### `getHasHms(): boolean` {#gethashms-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

HMS Core(Huawei Mobile Services)가 설치되어 있는지 확인합니다. 앱에서 서비스를 실제로 쓸 수 있는지는 알 수 없습니다.

```typescript
const hasHms = DeviceInfoModule.getHasHms();
// HMS Core is installed → true
// Otherwise, and on iOS → false
```

Android 11부터 target API가 30 이상인 앱은 매니페스트에 선언하지 않은 다른 앱을 대부분 찾을 수 없습니다. 라이브러리가 확인하는 패키지를 직접 선언하며, 빌드할 때 앱의 병합 매니페스트에 `<queries>`로 추가됩니다. 앱에서 따로 추가할 것은 없습니다.

### `hasSystemFeature(feature: string): boolean` {#hassystemfeaturefeature-string-boolean}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기에 특정 Android 기능이 있는지 확인합니다. [`PackageManager`](https://developer.android.com/reference/android/content/pm/PackageManager)에 있는 이름을 넘기세요. 자주 쓰는 이름은 다음과 같습니다.

- `android.hardware.camera`
- `android.hardware.nfc`
- `android.hardware.bluetooth`
- `android.hardware.wifi`

```typescript
const hasNfc = DeviceInfoModule.hasSystemFeature('android.hardware.nfc');
// Android → true/false based on hardware
// iOS → false
```

### `systemAvailableFeatures: string[]` {#systemavailablefeatures-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기에 있는 모든 Android 기능의 이름을 읽습니다.

```typescript
const features = DeviceInfoModule.systemAvailableFeatures;
// Android: ["android.hardware.camera", "android.hardware.nfc", ...]
// iOS: []
```

### `supportedMediaTypeList: string[]` {#supportedmediatypelist-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기에 코덱이 있는 오디오와 비디오 형식(MIME 타입)을 읽습니다.

```typescript
const mediaTypes = DeviceInfoModule.supportedMediaTypeList;
// Android: ["video/avc", "audio/mp4a-latm", ...]
// iOS: []
```

### `mediaPerformanceClass: number` {#mediaperformanceclass}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

제조사가 선언한 [미디어 성능 등급](https://developer.android.com/topic/performance/performance-class)을 읽습니다. 예를 들어 `33`이면 Android 13(API 33)의 미디어 요건을 충족하는 기기입니다.

```typescript
if (DeviceInfoModule.mediaPerformanceClass >= 33) {
  enableHighQualityVideo();
}
```

선언하지 않은 기기는 `0`, iOS, 웹, Android 12(API 31) 미만은 `-1`입니다.

### `socManufacturer: string` {#socmanufacturer}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

메인 칩(SoC)의 제조사를 읽습니다. 예: `"Google"`, `"QTI"`. iOS, 웹, Android 12(API 31) 미만에서는 `"unknown"`입니다.

### `socModel: string` {#socmodel}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 31+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

메인 칩(SoC)의 모델을 읽습니다. 예: `"SM8650"`. iOS, 웹, Android 12(API 31) 미만에서는 `"unknown"`입니다.

### `getIsDeveloperOptionsEnabled(): boolean` {#getisdeveloperoptionsenabled}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

사용자가 개발자 옵션을 켰는지 확인합니다. iOS와 웹에서는 `false`입니다.

개발자와 고급 사용자는 켜 둔 채로 쓰는 경우가 많으므로 안전하지 않은 기기라는 신호로 쓰지 마세요.

### Android 빌드 정보 {#android-build-information}

기기에 어떤 Android 빌드가 설치됐는지 읽는 속성입니다. iOS에서는 `buildId`만 실제 값입니다. 나머지는 `"unknown"`이고, `baseOs`는 `""`, `previewSdkInt`는 `0`입니다.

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
| `serialNumber` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--warning">Android API 24+: 제한적 지원</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `androidId` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `previewSdkInt` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `securityPatch` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `codename` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `incremental` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `board` | <span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `bootloader` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `device` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `display` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `fingerprint` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `hardware` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `host` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `product` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `tags` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `type` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `baseOs` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `radioVersion` | <span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |
| `buildId` | <span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> |

`buildId`는 Android에서 `Build.ID`, iOS에서 `23F77` 같은 OS 빌드 버전입니다. iOS 시뮬레이터에서는 호스트 macOS의 빌드 버전입니다.

Android 8과 9에서 `serialNumber`를 읽으려면 사용자에게 `READ_PHONE_STATE` 권한을 받아야 합니다. Android 10부터는 권한을 받아도 일반 앱에서는 읽을 수 없습니다. 처음 읽은 결과를 캐시하므로, 값을 읽기 전에 권한부터 요청하세요.

## iOS 플랫폼 {#ios-platform-2-apis}

DeviceCheck 토큰을 받거나 기기 식별자를 저장합니다.

### `getDeviceToken(): Promise<string>` {#getdevicetoken-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: 거부됨</span> <span class="rp-badge rp-badge--warning">웹: 거부됨</span>

Apple DeviceCheck에 쓰는 토큰을 받습니다. 이 토큰을 서버로 보내면, 서버는 Apple이 기기마다 저장하는 2비트의 값을 Apple에 물어볼 수 있습니다.

```typescript
try {
  const deviceToken = await DeviceInfoModule.getDeviceToken();
  console.log('DeviceCheck token:', deviceToken);
} catch (error) {
  console.error('DeviceCheck error:', error);
}
```

Android와 웹에서는 Promise가 거부됩니다. iOS가 토큰을 만들지 못했을 때도 거부됩니다.

### `syncUniqueId(): Promise<string>` {#syncuniqueid-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: ID만 반환</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

현재 식별자([`uniqueId`](/ko/api/device#uniqueid-string))를 앱의 iOS Keychain에 저장하고 그 값을 돌려줍니다. 저장만 하므로 예전에 저장한 식별자를 돌려주지 않고, iCloud Keychain으로 동기화하지도 않습니다. Android에서는 저장하지 않고 `uniqueId`만 돌려줍니다.

```typescript
const uniqueId = await DeviceInfoModule.syncUniqueId();
// iOS: Writes and returns the current IDFV.
// Android: Returns uniqueId without a Keychain operation.
```

## 레거시 호환 {#legacy-compatibility-2-apis}

예전 코드가 계속 동작하도록 남겨 둔 API입니다. 새 코드에서는 쓰지 마세요.

### `totalDiskCapacityOld: number` {#totaldiskcapacityold-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

[`totalDiskCapacity`](/ko/api/system#totaldiskcapacity-number)와 같은 값을 예전 이름으로 읽습니다.

```typescript
const totalDiskOld = DeviceInfoModule.totalDiskCapacityOld;
```

### `getFreeDiskStorageOld(): number` {#getfreediskstorageold-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

[`getFreeDiskStorage()`](/ko/api/system#getfreediskstorage-number)와 같은 값을 예전 이름으로 읽습니다.

```typescript
const freeDiskOld = DeviceInfoModule.getFreeDiskStorageOld();
```

---

### 지원하지 않는 호환 속성 {#unsupported-compatibility-properties}

Windows용 속성인데 이 패키지는 Windows를 지원하지 않습니다. 어느 플랫폼에서나 항상 같은 값이므로 새 코드에서는 읽지 마세요.

| 속성 | 지원 여부 | 값 |
| --- | --- | --- |
| `isMouseConnected` | <span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> | `false` |
| `isKeyboardConnected` | <span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> | `false` |
| `hostNames` | <span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> | `[]` |
| `isTabletMode` | <span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span> | `false` |
