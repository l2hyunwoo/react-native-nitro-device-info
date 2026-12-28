---
translationOf: api/device.md
---

# 기기와 화면 {#device-and-display}

모델, 식별자, 하드웨어 기능, 화면 정보를 읽습니다.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## 기본 기기 정보 {#core-device-information-9-apis}

기본 기기 정보를 직접 읽는 동기 속성입니다.

### `deviceId: string` {#deviceid-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기 모델 식별자입니다. 1.x에서 Android 값은 `Build.MODEL`이었습니다. [바뀐 값](/ko/guide/v2#android-model-values)을 참고하세요.

```typescript
const deviceId = DeviceInfoModule.deviceId;
// iOS: "iPhone14,2"
// tvOS: "AppleTV14,1"
// Mac Catalyst: "Mac16,5"
// Android: Build.BOARD (예: Pixel 7은 "panther")
```

### `brand: string` {#brand-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기 브랜드 또는 제조사 이름입니다.

```typescript
const brand = DeviceInfoModule.brand;
// iOS: "Apple"
// Android: "Samsung", "Google", "OnePlus", etc.
```

### `model: string` {#model-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

소비자에게 표시하는 기기 모델명입니다. 하드웨어 식별자를 읽기 쉬운 이름으로 변환하고 알 수 없는 기기는 일반 이름으로 표시합니다.

Android에서는 `Build.MODEL`입니다. 1.x에서는 `Build.DEVICE`였습니다. [바뀐 값](/ko/guide/v2#android-model-values)을 참고하세요.

```typescript
const model = DeviceInfoModule.model;
// iOS: "iPhone 18 Pro", "iPhone Duo", "iPad Pro 11-inch (M5)"
// Android: Build.MODEL (예: "Pixel 7", "SM-S921B")
```

### `systemName: string` {#systemname-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

운영체제 이름입니다.

```typescript
const systemName = DeviceInfoModule.systemName;
// iOS: "iOS" or "iPadOS"
// Android: "Android"
```

### `systemVersion: string` {#systemversion-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

운영체제 버전 문자열입니다.

```typescript
const systemVersion = DeviceInfoModule.systemVersion;
// iOS: "15.0", "16.2.1"
// Android: "12", "13", "14"
```

### `deviceType: DeviceType` {#devicetype-devicetype}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기 유형입니다.

```typescript
const deviceType = DeviceInfoModule.deviceType;
// "Handset" | "Tablet" | "Tv" | "Desktop" | "GamingConsole" | "unknown"
```

iPhone·iPad 앱을 Apple silicon Mac에서 실행하면 값은 `"Desktop"`이 아닙니다. [iOS가 알려 주는 idiom](https://developer.apple.com/documentation/apple-silicon/adapting-ios-code-to-run-in-the-macos-environment)에 따라 iPad를 지원하는 앱은 `"Tablet"`, iPhone만 지원하는 앱은 `"Handset"`입니다. Mac인지 확인하려면 [`isiOSAppOnMac`](#isiosapponmac-boolean)을 사용하세요.

### `uniqueId: string | undefined` {#uniqueid-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기 식별자를 읽습니다.

```typescript
const uniqueId = DeviceInfoModule.uniqueId;
// iOS: IDFV (Identifier for Vendor)
// Android: ANDROID_ID
// Example: "FCDBD8EF-62FC-4ECB-B2F5-92C9E79AC7F9"
```

- **iOS**: 현재 IDFV를 읽으며 조회할 수 없으면 `undefined`를 반환합니다. 같은 공급업체의 모든 앱을 삭제한 뒤에도 유지된다고 가정하지 마세요.
- **Android**: ANDROID_ID를 읽으며 조회할 수 없으면 `undefined`를 반환합니다. 범위와 초기화 동작은 Android에 따라 다릅니다.

이 값을 영구 기기 식별자나 계정 식별자로 사용하지 마세요. [Apple IDFV](https://developer.apple.com/documentation/uikit/uidevice/identifierforvendor)와 [Android ANDROID_ID](https://developer.android.com/reference/android/provider/Settings.Secure#ANDROID_ID)를 참고하세요.

### `manufacturer: string` {#manufacturer-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기 제조사 이름을 읽습니다.

```typescript
const manufacturer = DeviceInfoModule.manufacturer;
// iOS: "Apple"
// Android: "Samsung", "Google", "Xiaomi", etc.
```

### `deviceName: string | undefined` {#devicename-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

사용자가 지정한 기기 이름을 읽습니다.

```typescript
const deviceName = DeviceInfoModule.deviceName;
// Example: "John's iPhone", "My Galaxy S21"
```

## 기기 기능 {#device-capabilities-10-apis}

기기 기능과 하드웨어 사용 가능 여부를 불리언으로 확인합니다.

### `isTablet: boolean` {#istablet-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

태블릿인지 확인합니다.

```typescript
const isTablet = DeviceInfoModule.isTablet;
// iPad → true
// iPhone → false
```

- **iOS**: UIDevice.userInterfaceIdiom 기준
- **Android**: 최소 화면 너비 >= 600dp 기준

### `getIsTabletSized(): boolean` {#getistabletsized-boolean}

<span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

`isTablet`과 같지만, 폴더블을 태블릿 크기로 펼친 동안에도 `true`입니다.

```typescript
const isTabletSized = DeviceInfoModule.getIsTabletSized();
// iPhone Duo → 펼치면 true, 접으면 false
// iPad → true
```

- `isTablet`이 `true`이거나 화면의 짧은 변이 600dp(Android) 또는 600포인트(iOS) 이상이면 `true`입니다.
- 앱 창이 아니라 화면 크기를 보므로 분할 화면에서도 값이 바뀌지 않습니다.
- iPhone Duo는 펼쳐도 `isTablet`이 `false`입니다. iOS가 계속 휴대폰으로 알려 주기 때문입니다.

이 값은 기기를 접거나 펴면 바뀝니다. 컴포넌트에 반영하려면 창 크기가 바뀔 때 다시 읽으세요.

```tsx
import { useWindowDimensions } from 'react-native';

function Screen() {
  useWindowDimensions(); // 기기를 접거나 펴면 다시 렌더링합니다
  return DeviceInfoModule.getIsTabletSized() ? <TwoPanes /> : <OnePane />;
}
```

### `getFoldPosture(): Promise<FoldPosture>` {#getfoldposture-promisefoldposture}

<span class="rp-badge rp-badge--info">iOS 27.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

폴더블 기기가 얼마나 펼쳐져 있는지 읽습니다. Promise는 거부되지 않습니다.

```typescript
const posture = await DeviceInfoModule.getFoldPosture();
// 'closed' | 'halfOpen' | 'open' | 'unknown'
```

| 값 | iOS | Android |
| --- | --- | --- |
| `closed` | 접힘 | 앱이 커버 화면을 채우고, 기기에 힌지 각도 센서가 있음(Android 11, API 30) |
| `halfOpen` | 일부 펼침 | 반쯤 펼침 |
| `open` | 완전히 펼침 | 평평하게 펼침 |
| `unknown` | 그 밖의 경우 | 그 밖의 경우 |

다음 경우에는 `unknown`입니다.

- 접히지 않는 기기입니다.
- 앱이 시작되는 중처럼 아직 활성 상태가 아닙니다.
- 기기가 iOS 27.0 이하이거나, iOS 27.2(Xcode 27.2)보다 낮은 SDK로 앱을 빌드했습니다.
- Android 분할 화면처럼 앱 창이 접히는 선의 한쪽에만 있습니다.

Android에서는 [Jetpack Window](https://developer.android.com/jetpack/androidx/releases/window)를 사용합니다. React Native에는 이미 들어 있어 React Native 앱에 추가되는 것이 없습니다. NitroUI 앱에는 이 라이브러리가 추가합니다.

접히지 않는 iPhone(iOS 27.1 이상)에서는 iOS가 답을 주지 않으므로 결과가 200ms 뒤에 나옵니다.

변화를 받으려면 [`addFoldPostureListener()`](/ko/api/events#addfoldposturelistener)를 사용하세요.

### `isEmulator: boolean` {#isemulator-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

시뮬레이터 또는 에뮬레이터에서 실행 중인지 확인합니다.

```typescript
const isEmulator = DeviceInfoModule.isEmulator;
```

### `isiOSAppOnMac: boolean` {#isiosapponmac-boolean}

<span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iPhone·iPad 앱이 Apple silicon Mac에서 실행 중인지 확인합니다. Apple은 이를 "Designed for iPad" 또는 "Designed for iPhone"이라고 부릅니다.

```typescript
if (DeviceInfoModule.isiOSAppOnMac) {
  // iPhone이나 iPad 하드웨어가 필요한 기능을 끕니다
}
```

[`ProcessInfo.isiOSAppOnMac`](https://developer.apple.com/documentation/foundation/processinfo/isiosapponmac)을 읽습니다. iPhone, iPad, tvOS, visionOS, Android, 웹에서는 `false`입니다.

Mac용으로 따로 빌드하는 Mac Catalyst 앱에서도 `false`입니다. Apple의 `ProcessInfo.isMacCatalystApp`은 두 경우 모두 `true`이므로 둘을 구분할 수 없습니다.

| Mac에서 실행하는 앱 | `isiOSAppOnMac` | Apple의 `isMacCatalystApp` |
| --- | --- | --- |
| Mac용으로 바꾸지 않은 iPhone·iPad 앱 | `true` | `true` |
| Mac Catalyst 앱 | `false` | `true` |

Mac에서 실행하는 iPhone·iPad 앱의 [`deviceType`](#devicetype-devicetype)은 `"Tablet"` 또는 `"Handset"`입니다. Mac Catalyst 앱에서는 `"Tablet"`이고, [Mac idiom](https://developer.apple.com/documentation/uikit/choosing-a-user-interface-idiom-for-your-mac-app)을 쓰는 앱에서는 `"Desktop"`입니다.

### `deviceYearClass: number | undefined` {#deviceyearclass-number}

<span class="rp-badge rp-badge--tip">v1.4.2부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

하드웨어 사양으로 추정한 year class를 읽습니다.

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

기기의 하드웨어가 플래그십·고급 사양에 해당했을 것으로 추정하는 연도를 반환합니다. 2025년에 맞춰 확장한 Facebook device-year-class 알고리즘을 사용합니다.

**RAM → year class 대응**:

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

1.5 GB 이하인 Android 기기에서는 CPU에 따라서도 값이 달라집니다.

### `isCameraPresent: boolean` {#iscamerapresent-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.9.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS 구현은 v1.9.0부터 사용할 수 있습니다. v1.8.3까지의 배포 버전은 항상 `true`를 반환합니다. [구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/be976f0)을 참고하세요.

카메라 하드웨어가 있는지 확인합니다. iOS 시뮬레이터나 영상 캡처 기기가 없을 때는 `false`를 반환합니다. 카메라 권한을 요청하지 않으며, `true`라고 해서 앱에 영상 촬영 권한이 있다는 뜻은 아닙니다.

```typescript
const hasCamera = DeviceInfoModule.isCameraPresent;
```

### `isPinOrFingerprintSet: boolean` {#ispinorfingerprintset-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.9.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS 구현은 v1.9.0부터 사용할 수 있습니다. v1.8.3까지의 배포 버전은 항상 `false`를 반환합니다. [구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/801903e)을 참고하세요.

PIN, 지문 또는 Face ID를 설정했는지 확인합니다. iOS에서는 기기 소유자를 인증할 수 있는지 확인합니다. 생체 인증을 사용할 수 없거나 잠겨 있어 기기 암호로 인증하는 경우도 포함합니다. 암호를 설정하지 않았으면 `false`를 반환합니다. 사용자를 인증하거나 인증 창을 표시하지 않으며, 읽을 때마다 다시 검사합니다.

```typescript
const isSecure = DeviceInfoModule.isPinOrFingerprintSet;
```

### `isHardwareKeyStoreAvailable: boolean` {#ishardwarekeystoreavailable-boolean}

<span class="rp-badge rp-badge--tip">v1.2.1부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android API 24+: 제한적 지원</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

플랫폼 키 저장소를 사용할 수 있는지 확인합니다. Android에서는 키를 하드웨어로 보호하는지 검증하지 않습니다.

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

**플랫폼 제한**: iOS는 Secure Enclave 사용 가능 여부를 확인합니다. Android는 `AndroidKeyStore`를 열 수 있는지만 확인하므로 키가 하드웨어로 보호된다는 증거가 아닙니다.

### `isLowRamDevice: boolean` {#islowramdevice-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

RAM이 적은 기기로 분류되는지 확인합니다.

```typescript
const isLowRam = DeviceInfoModule.isLowRamDevice;
// Android API 19+: true/false
// iOS: false
```

**플랫폼**: Android. OS 분류 API는 API 19부터 있지만 이 패키지는 API 24 이상이 필요합니다.

## 디스플레이와 화면 {#display--screen-9-apis}

화면과 디스플레이 정보입니다.

### `getHasNotch(): boolean | undefined` {#gethasnotch-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

화면에 노치가 있는지 확인합니다.

```typescript
const hasNotch = DeviceInfoModule.getHasNotch();
// iPhone X, 11, 12, 13 → true
// iPhone SE, 8 → false
```

- **iOS 전용**: iPhone X 이후 모델을 감지합니다.
- **Android**: 항상 `false`를 반환합니다.

### `getHasDynamicIsland(): boolean` {#gethasdynamicisland-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Dynamic Island가 있는지 확인합니다.

```typescript
const hasDynamicIsland = DeviceInfoModule.getHasDynamicIsland();
// iPhone 14 Pro, 15 Pro → true
// iPhone 14, 13 → false
```

- **iOS 16 이상 전용**: iPhone 14 Pro 이후
- **Android**: 항상 `false`를 반환합니다.

### `isDisplayZoomed: boolean` {#isdisplayzoomed-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS 디스플레이 확대가 켜져 있는지 확인합니다.

```typescript
const isZoomed = DeviceInfoModule.isDisplayZoomed;
// iOS: true/false based on display zoom setting
// Android: false
```

**플랫폼**: iOS 전용

### `getIsLandscape(): boolean` {#getislandscape-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기가 가로 방향인지 확인합니다.

```typescript
const isLandscape = DeviceInfoModule.getIsLandscape();
```

### `getBrightness(): number | undefined` {#getbrightness-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

현재 화면 밝기를 읽습니다(0.0~1.0).

```typescript
const brightness = DeviceInfoModule.getBrightness();
if (brightness !== undefined) {
  console.log(`Brightness: ${(brightness * 100).toFixed(0)}%`);
}
// iOS: 0.0 to 1.0
// Android: undefined
```

**플랫폼**: iOS 전용

### `getFontScale(): number` {#getfontscale-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

현재 글꼴 배율을 읽습니다.

```typescript
const fontScale = DeviceInfoModule.getFontScale();
// Example: 1.0 (normal), 1.2 (large), 0.85 (small)
```

### `isLiquidGlassAvailable: boolean` {#isliquidglassavailable-boolean}

<span class="rp-badge rp-badge--tip">v1.2.1부터</span> <span class="rp-badge rp-badge--info">iOS 26+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기에서 Liquid Glass 효과를 사용할 수 있는지 확인합니다.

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

**플랫폼**: iOS 26.0 이상

Swift 6.2 이상 컴파일러가 필요합니다. 이전 컴파일러로 빌드하거나 `UIDesignRequiresCompatibility`를 켜면 `false`를 반환합니다.

### `getRefreshRate(): number | undefined` {#getrefreshrate}

<span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기본 화면의 현재 주사율(Hz)을 읽습니다. 소수 둘째 자리로 반올림합니다. 시스템은 전력을 아끼려고 주사율을 낮출 수 있습니다.

```typescript
const refreshRate = DeviceInfoModule.getRefreshRate(); // 120
```

iOS와 웹에서는 `undefined`입니다. iOS에는 현재 주사율을 읽는 API가 없으므로 [`getMaxRefreshRate()`](#getmaxrefreshrate)를 사용하세요. 변화를 받으려면 [`addRefreshRateListener()`](/ko/api/events#addrefreshratelistener)를 사용하세요.

### `getMaxRefreshRate(): number | undefined` {#getmaxrefreshrate}

<span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기본 화면이 지원하는 가장 높은 주사율(Hz)을 읽습니다.

```typescript
const isHighRefreshRate = (DeviceInfoModule.getMaxRefreshRate() ?? 60) > 60;
```

웹에서는 `undefined`입니다.
