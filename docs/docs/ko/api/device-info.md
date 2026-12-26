---
translationOf: api/device-info.md
sourceCommit: 2510f83b2ba9a2273320cc921befa8036fa3f6a3
---

# DeviceInfo 모듈 {#deviceinfo-module}

DeviceInfo 모듈의 전체 API 문서입니다. API를 선택하기 전에 [지원 여부 배지 설명](/ko/api/#availability-badges)을 읽으세요.

네이티브 빌드의 최소 버전은 iOS 15.1과 Android API 24입니다. 의존성은 더 높은 최소 버전을 요구할 수 있습니다. 웹용 entry point와 fallback 값은 v1.8.0에서 추가했습니다.

## import {#import}

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

---

## 기본 기기 정보(API 9개) {#core-device-information-9-apis}

기본 기기 정보를 직접 읽는 동기 속성입니다.

### `deviceId: string` {#deviceid-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기 모델 식별자입니다.

```typescript
const deviceId = DeviceInfoModule.deviceId;
// iOS: "iPhone14,2"
// tvOS: "AppleTV14,1"
// Mac Catalyst: "Mac16,5"
// Android: Build.MODEL (예: "SM-S921B", "Pixel 7")
```

### `brand: string` {#brand-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기 브랜드 또는 제조사 이름입니다.

```typescript
const brand = DeviceInfoModule.brand;
// iOS: "Apple"
// Android: "Samsung", "Google", "OnePlus", etc.
```

### `model: string` {#model-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서는 소비자에게 표시하는 기기 모델명입니다. 하드웨어 식별자를 읽기 쉬운 이름으로 변환하고 알 수 없는 기기는 일반 이름으로 표시합니다.

Android에서는 기기 코드명(`Build.DEVICE`)입니다. `Build.MODEL` 값은 [`deviceId`](#deviceid-string)로 읽으세요.

```typescript
const model = DeviceInfoModule.model;
// iOS: "iPhone 18 Pro", "iPhone Duo", "iPad Pro 11-inch (M5)"
// Android: Build.DEVICE (예: Pixel 7은 "panther")
```

### `systemName: string` {#systemname-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

운영체제 이름입니다.

```typescript
const systemName = DeviceInfoModule.systemName;
// iOS: "iOS" or "iPadOS"
// Android: "Android"
```

### `systemVersion: string` {#systemversion-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

운영체제 버전 문자열입니다.

```typescript
const systemVersion = DeviceInfoModule.systemVersion;
// iOS: "15.0", "16.2.1"
// Android: "12", "13", "14"
```

### `deviceType: DeviceType` {#devicetype-devicetype}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기 유형입니다.

```typescript
const deviceType = DeviceInfoModule.deviceType;
// "Handset" | "Tablet" | "Tv" | "Desktop" | "GamingConsole" | "unknown"
```

### `uniqueId: string` {#uniqueid-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기 식별자를 읽습니다.

```typescript
const uniqueId = DeviceInfoModule.uniqueId;
// iOS: IDFV (Identifier for Vendor)
// Android: ANDROID_ID
// Example: "FCDBD8EF-62FC-4ECB-B2F5-92C9E79AC7F9"
```

- **iOS**: 현재 IDFV를 읽으며 조회할 수 없으면 `""`를 반환합니다. 같은 공급업체의 모든 앱을 삭제한 뒤에도 유지된다고 가정하지 마세요.
- **Android**: ANDROID_ID를 읽으며 조회할 수 없으면 `""`를 반환합니다. 범위와 초기화 동작은 Android에 따라 다릅니다.

이 값을 영구 기기 식별자나 계정 식별자로 사용하지 마세요. [Apple IDFV](https://developer.apple.com/documentation/uikit/uidevice/identifierforvendor)와 [Android ANDROID_ID](https://developer.android.com/reference/android/provider/Settings.Secure#ANDROID_ID)를 참고하세요.

### `manufacturer: string` {#manufacturer-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기 제조사 이름을 읽습니다.

```typescript
const manufacturer = DeviceInfoModule.manufacturer;
// iOS: "Apple"
// Android: "Samsung", "Google", "Xiaomi", etc.
```

### `deviceName: string` {#devicename-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

사용자가 지정한 기기 이름을 읽습니다.

```typescript
const deviceName = DeviceInfoModule.deviceName;
// Example: "John's iPhone", "My Galaxy S21"
```

---

## 기기 기능(API 9개) {#device-capabilities-9-apis}

기기 기능과 하드웨어 사용 가능 여부를 불리언으로 확인합니다.

### `isTablet: boolean` {#istablet-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

태블릿인지 확인합니다.

```typescript
const isTablet = DeviceInfoModule.isTablet;
// iPad → true
// iPhone → false
```

- **iOS**: UIDevice.userInterfaceIdiom 기준
- **Android**: 최소 화면 너비 >= 600dp 기준

### `getIsTabletSized(): boolean` {#getistabletsized-boolean}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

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

Android에서는 [Jetpack Window](https://developer.android.com/jetpack/androidx/releases/window)를 사용합니다. React Native 0.86 이상에는 이미 들어 있어 앱에 추가되는 것이 없습니다. 더 낮은 버전에서는 이 라이브러리가 추가합니다.

접히지 않는 iPhone(iOS 27.1 이상)에서는 iOS가 답을 주지 않으므로 결과가 200ms 뒤에 나옵니다.

변화를 받으려면 [`addFoldPostureListener()`](#addfoldposturelistener)를 사용하세요.

### `isEmulator: boolean` {#isemulator-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

시뮬레이터 또는 에뮬레이터에서 실행 중인지 확인합니다.

```typescript
const isEmulator = DeviceInfoModule.isEmulator;
```

### `deviceYearClass: number` {#deviceyearclass-number}

<span class="rp-badge rp-badge--tip">v1.4.2부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

하드웨어 사양으로 추정한 year class를 읽습니다.

```typescript
const yearClass = DeviceInfoModule.deviceYearClass;

if (yearClass >= 2020) {
  enableHighEndFeatures();
} else if (yearClass >= 2015) {
  enableStandardFeatures();
} else {
  enableLowEndFeatures();
}
```

기기의 하드웨어가 플래그십·고급 사양에 해당했을 것으로 추정하는 연도를 반환합니다. 2025년에 맞춰 확장한 Facebook device-year-class 알고리즘을 사용합니다.

**RAM → year class 대응**:

| RAM | year class | 기기 예시 |
|-----|------------|-----------------|
| ≤2 GB | 2013 | 보급형 |
| ≤4 GB | 2015 | 2015-2016년 중급형 |
| ≤6 GB | 2017 | 2017-2018년 플래그십 |
| ≤8 GB | 2019 | 2019-2020년 플래그십 |
| ≤12 GB | 2021 | 2021-2022년 플래그십 |
| ≤16 GB | 2023 | 2023-2024년 플래그십 |
| >16 GB | 2025 | 최신 플래그십 |

### `isCameraPresent: boolean` {#iscamerapresent-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (v1.9.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS 구현은 v1.9.0부터 사용할 수 있습니다. v1.8.3까지의 배포 버전은 항상 `true`를 반환합니다. [구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/be976f0)을 참고하세요.

카메라 하드웨어가 있는지 확인합니다. iOS 시뮬레이터나 영상 캡처 기기가 없을 때는 `false`를 반환합니다. 카메라 권한을 요청하지 않으며, `true`라고 해서 앱에 영상 촬영 권한이 있다는 뜻은 아닙니다.

```typescript
const hasCamera = DeviceInfoModule.isCameraPresent;
```

### `isPinOrFingerprintSet: boolean` {#ispinorfingerprintset-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (v1.9.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS 구현은 v1.9.0부터 사용할 수 있습니다. v1.8.3까지의 배포 버전은 항상 `false`를 반환합니다. [구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/801903e)을 참고하세요.

PIN, 지문 또는 Face ID를 설정했는지 확인합니다. iOS에서는 기기 소유자를 인증할 수 있는지 확인합니다. 생체 인증을 사용할 수 없거나 잠겨 있어 기기 암호로 인증하는 경우도 포함합니다. 암호를 설정하지 않았으면 `false`를 반환합니다. 사용자를 인증하거나 인증 창을 표시하지 않으며, 읽을 때마다 다시 검사합니다.

```typescript
const isSecure = DeviceInfoModule.isPinOrFingerprintSet;
```

### `isHardwareKeyStoreAvailable: boolean` {#ishardwarekeystoreavailable-boolean}

<span class="rp-badge rp-badge--tip">v1.2.1부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android API 24+: 제한적 지원</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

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

---

## 디스플레이와 화면(API 9개) {#display--screen-9-apis}

화면과 디스플레이 정보입니다.

### `getHasNotch(): boolean` {#gethasnotch-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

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

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS 디스플레이 확대가 켜져 있는지 확인합니다.

```typescript
const isZoomed = DeviceInfoModule.isDisplayZoomed;
// iOS: true/false based on display zoom setting
// Android: false
```

**플랫폼**: iOS 전용

### `getIsLandscape(): boolean` {#getislandscape-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기가 가로 방향인지 확인합니다.

```typescript
const isLandscape = DeviceInfoModule.getIsLandscape();
```

### `getBrightness(): number` {#getbrightness-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

현재 화면 밝기를 읽습니다(0.0~1.0).

```typescript
const brightness = DeviceInfoModule.getBrightness();
console.log(`Brightness: ${(brightness * 100).toFixed(0)}%`);
// iOS: 0.0 to 1.0
// Android: -1
```

**플랫폼**: iOS 전용

### `getFontScale(): number` {#getfontscale-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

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

### `getRefreshRate(): number` {#getrefreshrate}

<span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기본 화면의 현재 주사율(Hz)을 읽습니다. 소수 둘째 자리로 반올림합니다. 시스템은 전력을 아끼려고 주사율을 낮출 수 있습니다.

```typescript
const refreshRate = DeviceInfoModule.getRefreshRate(); // 120
```

iOS와 웹에서는 `-1`입니다. iOS에는 현재 주사율을 읽는 API가 없으므로 [`getMaxRefreshRate()`](#getmaxrefreshrate)를 사용하세요. 변화를 받으려면 [`addRefreshRateListener()`](#addrefreshratelistener)를 사용하세요.

### `getMaxRefreshRate(): number` {#getmaxrefreshrate}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기본 화면이 지원하는 가장 높은 주사율(Hz)을 읽습니다.

```typescript
const isHighRefreshRate = DeviceInfoModule.getMaxRefreshRate() > 60;
```

웹에서는 `-1`입니다.

---

## 시스템 리소스(API 10개) {#system-resources-10-apis}

메모리, 저장 공간, 발열, 가동 시간 정보입니다.

### `totalMemory: number` {#totalmemory-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기 전체 RAM을 바이트로 읽습니다.

```typescript
const totalMemory = DeviceInfoModule.totalMemory;
// Example: 6442450944 (6 GB)
console.log(`Total RAM: ${(totalMemory / 1024 / 1024 / 1024).toFixed(1)}GB`);
```

### `getUsedMemory(): number` {#getusedmemory-number}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

현재 앱의 메모리 사용량을 바이트로 읽습니다. iOS에서는 jetsam과 Xcode 메모리 게이지가 사용하는 `phys_footprint` 값입니다.

```typescript
const usedMemory = DeviceInfoModule.getUsedMemory();
// Example: 134217728 (128 MB)
console.log(`Used Memory: ${(usedMemory / 1024 / 1024).toFixed(0)}MB`);
```

### `maxMemory: number` {#maxmemory-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

앱이 사용할 수 있는 최대 메모리를 바이트로 읽습니다.

```typescript
const maxMemory = DeviceInfoModule.maxMemory;
// Android: 최대 Java 힙 크기
// iOS: jetsam이 앱을 종료하기 전까지의 메모리 한도
//      (getUsedMemory() + os_proc_available_memory())
```

iOS에서 `os_proc_available_memory()`가 0을 반환하면 `maxMemory`는 `-1`입니다. 메모리 한도가 적용되지 않는 환경(예: 시뮬레이터)이거나 앱이 이미 한도를 초과한 경우입니다.

Android에서는 `maxMemory`와 `getUsedMemory()`를 비교할 수 없습니다. `maxMemory`는 Java 힙 한도이고, `getUsedMemory()`는 네이티브 메모리를 포함한 프로세스 전체의 PSS입니다. `getUsedMemory() / maxMemory`는 iOS에서만 의미가 있습니다.

### `totalDiskCapacity: number` {#totaldiskcapacity-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

전체 내부 저장 공간을 바이트로 읽습니다.

```typescript
const totalDisk = DeviceInfoModule.totalDiskCapacity;
// Example: 128849018880 (120 GB)
console.log(`Total Storage: ${(totalDisk / 1024 / 1024 / 1024).toFixed(0)}GB`);
```

### `getFreeDiskStorage(): number` {#getfreediskstorage-number}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

남은 저장 공간을 바이트로 읽습니다.

```typescript
const freeDisk = DeviceInfoModule.getFreeDiskStorage();
// Example: 51539607552 (48 GB)
console.log(`Free Storage: ${(freeDisk / 1024 / 1024 / 1024).toFixed(1)}GB`);
```

### `getAvailableMemory(): number` {#getavailablememory-number}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

사용 가능한 메모리를 바이트로 읽습니다. 두 플랫폼의 기준이 다릅니다.

- **Android**: 기기 전체의 여유 메모리(`MemoryInfo.availMem`)입니다.
- **iOS**: 시스템이 앱을 종료하기 전까지 앱이 더 쓸 수 있는 메모리(`os_proc_available_memory()`)입니다. 제한이 없거나(예: 시뮬레이터) 이미 제한을 넘었으면 `-1`입니다.

```typescript
const available = DeviceInfoModule.getAvailableMemory();
if (available >= 0) {
  console.log(`Available: ${(available / 1024 / 1024).toFixed(0)}MB`);
}
```

### `getThermalState(): ThermalState` {#getthermalstate-thermalstate}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 29+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기가 얼마나 뜨거운지 읽습니다. Android 10(API 29) 미만과 웹에서는 `"unknown"`입니다.

| 값 | iOS | Android | 할 일 |
| --- | --- | --- | --- |
| `nominal` | `nominal` | `NONE` | 없음 |
| `fair` | `fair` | `LIGHT`, `MODERATE` | 급하지 않은 작업을 미룹니다 |
| `serious` | `serious` | `SEVERE` | 프레임 속도를 낮추는 등 작업을 줄입니다 |
| `critical` | `critical` | `CRITICAL`, `EMERGENCY`, `SHUTDOWN` | 꼭 필요하지 않은 작업을 모두 멈춥니다 |

변화를 받으려면 [`addThermalStateListener()`](#addthermalstatelistener)를 사용하세요.

### `getThermalHeadroom(forecastSeconds: number): number` {#getthermalheadroom}

<span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 30+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

심한 발열 제한(throttling)에 얼마나 가까운지 읽습니다. `0`은 지금, 최대 `60`초 뒤까지 예측합니다. `1.0`은 `getThermalState()`가 `serious`가 되는 지점이며 `1.0`보다 클 수 있습니다.

```typescript
const headroom = DeviceInfoModule.getThermalHeadroom(10);
if (headroom >= 0.9) {
  lowerFrameRate(); // Severe throttling is close
}
```

- iOS, 웹, Android 11(API 30) 미만, 온도 정보가 없는 기기에서는 `-1`입니다.
- 1초에 한 번까지만 호출하세요. 더 자주 호출하면 Android가 값을 주지 않아 `-1`이 됩니다.
- Android는 첫 호출 뒤 몇 초 동안 온도를 모아야 예측할 수 있습니다. 그 전에는 현재 값을 반환합니다.

### `getUptime(): number` {#getuptime-number}

<span class="rp-badge rp-badge--tip">v1.4.2부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

깊은 절전 시간을 제외한 부팅 후 기기 가동 시간을 밀리초로 읽습니다.

iOS에서는 앱 이벤트의 시간 측정에만 사용하세요. 경과 시간이나 타이머(`35F9.1`), 또는 `startupTime`으로 앱 이벤트의 uptime을 절대 타임스탬프로 변환하는 용도(`8FFB.1`)입니다. 원시 가동 시간을 일반 기기 정보로 표시·수집하거나 기기 밖으로 전송하거나 핑거프린팅에 사용하지 마세요. 앱 이벤트 사이의 경과 시간 또는 변환한 앱 이벤트의 절대 타임스탬프만 기기 밖으로 전송할 수 있습니다.

```typescript
const startedAt = DeviceInfoModule.getUptime();
const usedMemory = DeviceInfoModule.getUsedMemory();
const elapsedMs = DeviceInfoModule.getUptime() - startedAt;
console.log({ usedMemory, elapsedMs });
```

**플랫폼 동작**:
- **iOS**: `systemUptime` 사용(깊은 절전 제외)
- **Android**: `uptimeMillis()` 사용(깊은 절전 제외)

두 플랫폼 모두 부팅 후의 활성 시간을 반환하며 `expo-device.getUptimeAsync()`의 동작과 같습니다.

### `startupTime: number` {#startuptime-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기 부팅 시각을 읽습니다(epoch 이후 밀리초).

iOS에서는 앱 이벤트의 uptime을 절대 타임스탬프로 변환하는 기준 시각으로만 사용하세요(`8FFB.1`). 원시 부팅 타임스탬프를 일반 기기 정보로 표시·수집하거나 기기 밖으로 전송하거나 핑거프린팅에 사용하지 마세요. 변환한 앱 내 이벤트의 절대 타임스탬프만 기기 밖으로 전송할 수 있습니다.

```typescript
// iOS: capture an event occurring in the app using the same uptime clock.
const eventUptime = DeviceInfoModule.getUptime();
const eventTimestamp = DeviceInfoModule.startupTime + eventUptime;
console.log(`App event at: ${new Date(eventTimestamp).toISOString()}`);
```

앱 시작 시각이 아니라 기기 부팅 시각입니다. 지원 목적과 Apple의 사용 제한은 [iOS privacy info manifest](../guide/getting-started.md#ios-privacy-manifest)를 참고하세요.

---

## 배터리와 전원(API 6개) {#battery--power-6-apis}

배터리와 전원 상태 정보입니다.

### `getBatteryLevel(): number` {#getbatterylevel-number}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

현재 배터리 잔량(0.0~1.0)을 읽으며 조회할 수 없으면 `-1`을 반환합니다. 배터리가 빈 상태임을 확인하면 `0`을 반환합니다.

웹에서는 첫 비동기 요청이 resolve된 뒤 배터리 getter가 같은 BatteryManager 객체에서 현재 값을 읽습니다.
요청이 resolve되기 전이거나 API가 없거나 요청이 reject된 경우,
잔량은 `-1`, 충전 여부는 `false`, 배터리 상태는 `"unknown"`이며
`isLowBatteryLevel()`은 `false`를 반환합니다.

```typescript
const batteryLevel = DeviceInfoModule.getBatteryLevel();
console.log(batteryLevel < 0
  ? 'Battery: unavailable'
  : `Battery: ${(batteryLevel * 100).toFixed(0)}%`);
// Output: "Battery: 75%"
```

### `getPowerState(): PowerState` {#getpowerstate-powerstate}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

Android에서는 절전 모드가 켜져 있으면 `lowPowerMode`가 `true`입니다. 이전 릴리스에서는 항상 `false`를 반환했습니다.

전체 전원 상태를 읽습니다.

```typescript
const powerState = DeviceInfoModule.getPowerState();
console.log(powerState.batteryLevel < 0
  ? 'Battery: unavailable'
  : `Battery: ${(powerState.batteryLevel * 100).toFixed(0)}%`);
console.log(`Status: ${powerState.batteryState}`);
console.log(`Low Power Mode: ${powerState.lowPowerMode}`);
```

**PowerState** 인터페이스:

```typescript
interface PowerState {
  batteryLevel: number; // 0.0 to 1.0, or -1 if unavailable
  batteryState: BatteryState; // 'unknown' | 'unplugged' | 'charging' | 'full'
  lowPowerMode: boolean; // iOS Low Power Mode or Android Battery Saver
}
```

### `getIsBatteryCharging(): boolean` {#getisbatterycharging-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리를 충전 중인지 확인합니다.

```typescript
const isCharging = DeviceInfoModule.getIsBatteryCharging();
```

### `isLowBatteryLevel(threshold: number): boolean` {#islowbatterylevelthreshold-number-boolean}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

유효한 배터리 잔량이 임계값보다 낮은지 확인합니다. 조회할 수 없으면 `false`를 반환합니다. 확인한 잔량이 `0%`라면 부족한 상태로 판단합니다.

```typescript
const isLowBattery = DeviceInfoModule.isLowBatteryLevel(0.2); // 20%
if (isLowBattery) {
  console.log('Battery is low, please charge');
}
```

### `getChargingState(): ChargingState` {#getchargingstate}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리가 무엇을 하는지와 전원이 어디에서 오는지 읽습니다. `getPowerState()`와 달리 전원에 연결했지만 충전하지 않는 상태와 배터리로 동작하는 상태를 구분합니다.

```typescript
const { status, powerSource } = DeviceInfoModule.getChargingState();
if (status === 'charging' && powerSource === 'wireless') {
  console.log('On a wireless charger');
}
```

| `status` | 의미 |
| --- | --- |
| `"charging"` | 연결했고 충전 중 |
| `"notCharging"` | 연결했지만 충전하지 않음. 배터리가 뜨겁거나 충전 한도에 도달한 경우 등. Android 전용 |
| `"full"` | 완전히 충전됨 |
| `"discharging"` | 배터리로 동작 중 |
| `"unknown"` | 알 수 없음. iOS 시뮬레이터 등 |

| `powerSource` | 의미 |
| --- | --- |
| `"battery"` | 전원에 연결하지 않음 |
| `"ac"`, `"usb"`, `"wireless"` | 벽면 충전기, USB 포트, 무선 충전기. Android 전용 |
| `"dock"` | 충전 독. Android 13(API 33) 이상 |
| `"external"` | 연결했지만 시스템이 종류를 알려 주지 않음. iOS와 웹은 항상 이 값 |
| `"unknown"` | 알 수 없음 |

웹에서는 Battery Status API가 필요합니다. 변화를 받으려면 [`addChargingStateListener()`](#addchargingstatelistener)를 사용하세요.

### `getBatteryCycleCount(): number` {#getbatterycyclecount}

<span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 34+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

배터리를 완전히 충전하고 쓴 횟수(사이클 수)를 읽습니다.

```typescript
const cycles = DeviceInfoModule.getBatteryCycleCount(); // 128
```

iOS, 웹, Android 14(API 34) 미만에서는 `-1`입니다. 사이클을 세지 않는 기기는 `0`을 알려 주며 새 배터리와 구분할 수 없습니다.

---

## 앱 메타데이터(API 9개) {#application-metadata-9-apis}

앱 번들과 버전 정보입니다.

### `version: string` {#version-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

앱 버전 문자열을 읽습니다.

```typescript
const version = DeviceInfoModule.version;
// Example: "1.2.3"
```

### `buildNumber: string` {#buildnumber-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

앱 빌드 번호를 읽습니다.

```typescript
const buildNumber = DeviceInfoModule.buildNumber;
// Example: "42" or "20231025"
```

### `bundleId: string` {#bundleid-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

번들 ID(iOS) 또는 패키지 이름(Android)을 읽습니다.

```typescript
const bundleId = DeviceInfoModule.bundleId;
// Example: "com.company.app"
```

### `applicationName: string` {#applicationname-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

앱 표시 이름을 읽습니다.

```typescript
const appName = DeviceInfoModule.applicationName;
// Example: "My Awesome App"
```

### `readableVersion: string` {#readableversion-string}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

읽기 쉬운 버전 문자열(version.buildNumber)을 읽습니다.

```typescript
const readableVersion = DeviceInfoModule.readableVersion;
// Example: "1.2.3.42"
```

### `getFirstInstallTime(): Promise<number>` {#getfirstinstalltime-promisenumber}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: 제한적 지원</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서는 Documents 디렉터리 생성 시각으로 설치 시각을 추정합니다. 조회할 수 없으면 `0`을 반환합니다.

앱 최초 설치 시각을 읽습니다(epoch 이후 밀리초).

```typescript
const installTime = await DeviceInfoModule.getFirstInstallTime();
const installDate = new Date(installTime);
console.log(`Installed: ${installDate.toLocaleDateString()}`);
```


### `getLastUpdateTime(): Promise<number>` {#getlastupdatetime-promisenumber}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: 제한적 지원</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

가장 최근 앱 갱신 시각을 읽습니다(epoch 이후 밀리초).

```typescript
const updateTime = await DeviceInfoModule.getLastUpdateTime();
const updateDate = new Date(updateTime);
console.log(`Last Updated: ${updateDate.toLocaleDateString()}`);
```

**iOS 제한**: App Store 업데이트 시각이 아닌 Documents 디렉터리 수정 시각을 읽습니다. 조회할 수 없으면 `0`을 반환합니다.

### `firstInstallTimeSync: number` {#firstinstalltimesync-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: 제한적 지원</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서는 처음 접근할 때 Documents 디렉터리 생성 시각을 캐시합니다. 조회할 수 없으면 `0`을 반환합니다.

`getFirstInstallTime()`의 동기 버전입니다.

```typescript
const firstInstallTimeSync = DeviceInfoModule.firstInstallTimeSync;
```

### `lastUpdateTimeSync: number` {#lastupdatetimesync-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다(iOS에서는 -1 반환).

```typescript
const lastUpdateTimeSync = DeviceInfoModule.lastUpdateTimeSync;
```

---

## 네트워크(API 7개) {#network-7-apis}

통신사를 제외한 네트워크 연결 API입니다.

### `getIpAddress(): Promise<string>` {#getipaddress-promisestring}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기의 로컬 IP 주소를 읽습니다.

```typescript
const ipAddress = await DeviceInfoModule.getIpAddress();
// Example: "192.168.1.100", "10.0.0.5"
```


### `getIpAddressSync(): string` {#getipaddresssync-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다(5초 캐시 사용).

```typescript
const ipAddressSync = DeviceInfoModule.getIpAddressSync();
```

### `getMacAddress(): Promise<string>` {#getmacaddress-promisestring}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Android에서 접근을 허용하면 Wi-Fi MAC 주소를 읽습니다. `getMacAddressSync()`와 같은 5초 캐시를 사용하며 조회할 수 없으면 `"unknown"`을 반환합니다. 최신 Android에서 [일반 앱은 대개 하드웨어 MAC 주소에 접근할 수 없습니다](https://developer.android.com/reference/java/net/NetworkInterface#getHardwareAddress()). 이 API는 제한을 우회하지 않습니다.

```typescript
const macAddress = await DeviceInfoModule.getMacAddress();
// iOS: "02:00:00:00:00:00" (hardcoded since iOS 7 for privacy)
// Android: "unknown" when restricted, otherwise the available wlan0 MAC
```


### `getMacAddressSync(): string` {#getmacaddresssync-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Android에서 같은 방식으로 조회하는 동기 버전입니다. 5초 캐시와 `"unknown"` fallback 값도 공유합니다.

```typescript
const macAddressSync = DeviceInfoModule.getMacAddressSync();
```

### `getUserAgent(): Promise<string>` {#getuseragent-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

HTTP User-Agent 문자열을 읽습니다.

```typescript
const userAgent = await DeviceInfoModule.getUserAgent();
// Example: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) ..."
```

iOS는 WebView를 초기화하고 처음 성공한 결과를 캐시합니다. Android는 `WebSettings`를 비동기로 조회합니다. 두 플랫폼 모두 `Promise<string>`을 반환합니다.

### `getWebViewVersion(): string` {#getwebviewversion}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 26+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

WebView가 쓰는 웹 엔진의 버전을 읽습니다. WebView를 로드하지 않습니다.

```typescript
const version = DeviceInfoModule.getWebViewVersion();
// Android: "133.0.6943.137", the version of the WebView package
// iOS: "8625.2.8.10.7", the version of the WebKit framework
```

Android WebView는 시스템 업데이트 없이도 업데이트할 수 있습니다. Android 8(API 26) 미만, WebView가 없는 기기, 웹에서는 `"unknown"`입니다.

### `getIsAirplaneMode(): boolean` {#getisairplanemode-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

비행기 모드가 켜져 있는지 확인합니다.

웹에서는 브라우저가 비행기 모드를 판단할 수 없으므로 항상 `false`를 반환합니다.
오프라인이라는 사실만으로 비행기 모드가 켜졌다고 판단할 수는 없습니다.

```typescript
const isAirplaneMode = DeviceInfoModule.getIsAirplaneMode();
// Android: true/false
// iOS and web: false (not available)
```

**플랫폼**: Android 전용

---

## 통신사 정보(API 7개) {#carrier-information-7-apis}

통신 앱, 분석, 지역 판단에 사용하는 이동통신사 정보입니다.

### `getCarrier(): Promise<string>` {#getcarrier-promisestring}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (v1.8.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서 실제 값을 반환하는 구현은 v1.8.0부터 제공합니다. 이전 버전에서는 대응하는 동기 API가 구현되어 있어도 이 비동기 API는 고정 fallback 값을 반환합니다. [iOS 구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026)을 참고하세요.

이동통신사 이름을 읽습니다.

```typescript
const carrier = await DeviceInfoModule.getCarrier();
// Example: "Verizon", "AT&T", "T-Mobile"
```


### `getCarrierSync(): string` {#getcarriersync-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다(5초 캐시 사용).

```typescript
const carrierSync = DeviceInfoModule.getCarrierSync();
```

### `carrierAllowsVOIP: boolean` {#carrierallowsvoip-boolean}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

통신사가 네트워크에서 VoIP 통화를 허용하는지 확인합니다.

```typescript
const allowsVOIP = DeviceInfoModule.carrierAllowsVOIP;
// iOS: true/false based on carrier policy
// Android: always true (no equivalent API)
```

**플랫폼**: iOS 전용(Android에서는 항상 `true` 반환)

### `carrierIsoCountryCode: string` {#carrierisocountrycode-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

통신사의 ISO 3166-1 alpha-2 국가 코드를 읽습니다.

```typescript
const countryCode = DeviceInfoModule.carrierIsoCountryCode;
// Example: "US", "KR", "JP", "DE"
// Returns "" if no SIM card
```

### `mobileCountryCode: string` {#mobilecountrycode-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

ITU-T 권고 E.212에 따른 이동통신 국가 코드(MCC)를 읽습니다.

```typescript
const mcc = DeviceInfoModule.mobileCountryCode;
// Example: "310" (USA), "450" (Korea), "440" (Japan)
// Returns "" if no carrier
```

**주요 MCC 값**:

| 국가 | MCC |
|---------|-----|
| 미국 | 310-316 |
| 한국 | 450 |
| 일본 | 440-441 |
| 중국 | 460 |
| 독일 | 262 |

### `mobileNetworkCode: string` {#mobilenetworkcode-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

국가 내 통신사를 구별하는 이동통신 네트워크 코드(MNC)를 읽습니다.

```typescript
const mnc = DeviceInfoModule.mobileNetworkCode;
// Example: "260" (T-Mobile US), "05" (SKT Korea)
// Returns "" if no carrier
```

### `mobileNetworkOperator: string` {#mobilenetworkoperator-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

MCC + MNC를 합친 문자열을 읽습니다.

```typescript
const operator = DeviceInfoModule.mobileNetworkOperator;
// Example: "310260" (T-Mobile US), "45005" (SKT Korea)
// Equivalent to: mobileCountryCode + mobileNetworkCode
// Returns "" if no carrier
```

**활용 예**:
- 통신사별 기능 설정
- 지역별 콘텐츠 제공
- 통신 분석
- 부정 사용 탐지(지역 확인)

---

## 오디오 기기(API 4개) {#audio-accessories-4-apis}

오디오 기기를 감지합니다.

### `isHeadphonesConnected(): Promise<boolean>` {#isheadphonesconnected-promiseboolean}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (v1.8.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서 실제 값을 반환하는 구현은 v1.8.0부터 제공합니다. 이전 버전에서는 대응하는 동기 API가 구현되어 있어도 이 비동기 API는 고정 fallback 값을 반환합니다. [iOS 구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026)을 참고하세요.

헤드폰 연결 여부를 확인합니다(유선 또는 Bluetooth). Android에서는 동기 getter와 같은 방식으로 출력 기기를 감지합니다.

```typescript
const hasHeadphones = await DeviceInfoModule.isHeadphonesConnected();
```


### `getIsHeadphonesConnected(): boolean` {#getisheadphonesconnected-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다.

```typescript
const isHeadphonesConnected = DeviceInfoModule.getIsHeadphonesConnected();
```

### `getIsWiredHeadphonesConnected(): boolean` {#getiswiredheadphonesconnected-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

유선 헤드폰 연결 여부를 확인합니다. Android에서는 유선 헤드폰·헤드셋과 [API 26 이상의 USB 헤드셋](https://developer.android.com/reference/android/media/AudioDeviceInfo#TYPE_USB_HEADSET)을 포함합니다. 내장 스피커와 Bluetooth 기기는 유선 헤드폰에 포함하지 않습니다.

```typescript
const hasWiredHeadphones = DeviceInfoModule.getIsWiredHeadphonesConnected();
```

### `getIsBluetoothHeadphonesConnected(): boolean` {#getisbluetoothheadphonesconnected-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Bluetooth 헤드폰 연결 여부를 확인합니다.

```typescript
const hasBluetoothHeadphones = DeviceInfoModule.getIsBluetoothHeadphonesConnected();
```

---

## 위치 서비스(API 3개) {#location-services-3-apis}

위치 provider 정보입니다.

### `isLocationEnabled(): Promise<boolean>` {#islocationenabled-promiseboolean}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (v1.8.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서 실제 값을 반환하는 구현은 v1.8.0부터 제공합니다. 이전 버전에서는 대응하는 동기 API가 구현되어 있어도 이 비동기 API는 고정 fallback 값을 반환합니다. [iOS 구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026)을 참고하세요.

위치 서비스가 켜져 있는지 확인합니다.

```typescript
const isLocationEnabled = await DeviceInfoModule.isLocationEnabled();
```


### `getIsLocationEnabled(): boolean` {#getislocationenabled-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다.

```typescript
const isLocationEnabled = DeviceInfoModule.getIsLocationEnabled();
```

### `getAvailableLocationProviders(): string[]` {#getavailablelocationproviders-string}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

활성화된 위치 provider 목록을 읽습니다.

```typescript
const providers = DeviceInfoModule.getAvailableLocationProviders();
// ["gps", "network"]
```

---

## 이벤트 리스너(API 10개) {#event-listeners-10-apis}

getter를 폴링하는 대신 네이티브 이벤트를 받습니다. React 컴포넌트에서는 [훅](/ko/api/hooks)을 사용하세요.

```typescript
const unsubscribe = DeviceInfoModule.addPowerStateListener((state) => {
  console.log(state.batteryLevel, state.batteryState, state.lowPowerMode);
});
const current = DeviceInfoModule.getPowerState();

unsubscribe();
```

모든 리스너는 같은 규칙을 따릅니다.

- 리스너는 JavaScript 스레드에서, 값이 바뀐 경우에만 실행됩니다. 예외로 `addMemoryPressureListener()`는 요청마다 실행됩니다.
- 구독할 때 현재 값을 전달하지 않습니다. 먼저 구독한 다음 getter를 읽으세요.
- 같은 함수를 전달해도 호출할 때마다 별도로 구독합니다.
- 반환된 함수는 해당 구독을 제거하며 여러 번 호출해도 안전합니다. 이미 대기 중인 호출은 구독 해제 후에도 도착할 수 있습니다.
- 리스너가 하나 이상 있을 때만 시스템 옵저버를 등록합니다. JavaScript를 다시 로드하면 모든 리스너를 제거합니다.
- 리스너에서 발생한 오류는 처리되지 않은 일반 JavaScript 오류처럼 보고됩니다. 이때 React Native는 대기 중인 JavaScript 작업을 버리므로 다른 리스너 호출도 누락될 수 있습니다. 구독은 모두 유지되어 다음 변경을 받습니다.

### `addPowerStateListener(listener: (state: PowerState) => void): () => void` {#addpowerstatelistener}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리 잔량, 충전 상태, 저전력 모드가 바뀌면 호출됩니다. `getPowerState()`와 같은 값을 받습니다. iOS는 배터리 잔량 변화를 최대 1분에 한 번 알립니다. 웹에서는 Battery Status API가 필요합니다.

### `addChargingStateListener(listener: (state: ChargingState) => void): () => void` {#addchargingstatelistener}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

충전 상태나 전원 공급원이 바뀌면 호출됩니다. 배터리 잔량만 바뀌면 호출되지 않습니다. `getChargingState()`와 같은 값을 받습니다. 웹에서는 Battery Status API가 필요합니다.

### `addLowPowerModeListener(listener: (enabled: boolean) => void): () => void` {#addlowpowermodelistener}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS 저전력 모드나 Android 절전 모드를 켜거나 끄면 호출됩니다. 웹에서는 호출되지 않습니다.

### `addHeadphonesListener(listener: (state: HeadphonesState) => void): () => void` {#addheadphoneslistener}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

유선 또는 Bluetooth 헤드폰을 연결하거나 해제하면 호출됩니다. 웹에서는 호출되지 않습니다.

```typescript
const unsubscribe = DeviceInfoModule.addHeadphonesListener(({ wired, bluetooth }) => {
  console.log(wired, bluetooth);
});
```

### `addBrightnessListener(listener: (brightness: number) => void): () => void` {#addbrightnesslistener}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

화면 밝기가 바뀌면 호출됩니다. `getBrightness()`와 같은 값을 받습니다. Android와 웹에서는 호출되지 않습니다.

### `addRefreshRateListener(listener: (refreshRate: number) => void): () => void` {#addrefreshratelistener}

<span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기본 화면의 주사율이 바뀌면 호출됩니다. `getRefreshRate()`와 같은 값을 받습니다. iOS와 웹에서는 호출되지 않습니다.

### `addLocationEnabledListener(listener: (enabled: boolean) => void): () => void` {#addlocationenabledlistener}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

시스템 위치 서비스를 켜거나 끄면 호출됩니다. 앱의 위치 권한과는 다릅니다. iOS에서는 설정에서 앱으로 돌아올 때 변경 사항이 도착할 수 있습니다. 웹에서는 호출되지 않습니다.

### `addThermalStateListener(listener: (state: ThermalState) => void): () => void` {#addthermalstatelistener}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 29+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

발열 상태가 바뀌면 호출됩니다. `getThermalState()`와 같은 값을 받습니다. Android의 `LIGHT`에서 `MODERATE`처럼 같은 값에 해당하는 단계 사이의 변화는 알리지 않습니다. Android 10(API 29) 미만과 웹에서는 호출되지 않습니다.

### `addMemoryPressureListener(listener: (level: MemoryPressureLevel) => void): () => void` {#addmemorypressurelistener}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+: 제한적 지원</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

시스템이 앱에 메모리를 비우라고 요청하면 호출됩니다. 상태가 아니라 요청이므로 getter가 없고, 같은 단계가 이어져도 매번 호출됩니다. 웹에서는 호출되지 않습니다.

```typescript
const unsubscribe = DeviceInfoModule.addMemoryPressureListener((level) => {
  imageCache.trim();
  if (level === 'critical') {
    imageCache.clear();
  }
});
```

| 단계 | iOS | Android |
| --- | --- | --- |
| `moderate` | 사용하지 않음 | `TRIM_MEMORY_RUNNING_MODERATE`, `RUNNING_LOW`, `BACKGROUND`, `MODERATE` |
| `critical` | 메모리 경고 | `TRIM_MEMORY_RUNNING_CRITICAL`, `COMPLETE`, `onLowMemory()` |

:::warning
Android 14(API 34)부터 시스템은 백그라운드 앱에 `TRIM_MEMORY_BACKGROUND`만 보냅니다. 화면에 보이는 앱은 요청을 받지 않습니다. 이때는 무거운 작업을 하기 전에 `getAvailableMemory()`를 읽어 확인하세요.
:::

### `addFoldPostureListener(listener: (posture: FoldPosture) => void): () => void` {#addfoldposturelistener}

<span class="rp-badge rp-badge--info">iOS 27.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

폴더블 기기를 접거나 펴면 호출됩니다. [`getFoldPosture()`](#getfoldposture-promisefoldposture)와 같은 값을 받습니다. 움직이는 동안에는 `closed` 전의 `halfOpen`처럼 중간 자세도 받을 수 있습니다.

앱이 백그라운드에 있으면 리스너가 호출되지 않습니다. 접을 때 Android가 기기를 잠그면, 사용자가 잠금을 풀고 앱으로 돌아온 뒤에 `closed`를 받습니다.

```typescript
const unsubscribe = DeviceInfoModule.addFoldPostureListener((posture) => {
  setTabletop(posture === 'halfOpen');
});
```

화면 크기는 자세보다 조금 늦게 바뀔 수 있습니다. 레이아웃에는 React Native의 `useWindowDimensions()`를 사용하세요.

---

## 언어와 지역(API 1개) {#localization-1-api}

언어와 지역 설정입니다.

### `systemLanguage: string` {#systemlanguage-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기 시스템 언어를 BCP 47 형식으로 읽습니다.

```typescript
const language = DeviceInfoModule.systemLanguage;
// iOS: "en-US", "ko-KR", "ja-JP", "zh-Hans-CN"
// Android: "en-US", "ko-KR", "ja-JP", "zh-Hans-CN"
```

**예시**:

| 언어 | 코드 |
|----------|------|
| 영어(미국) | `en-US` |
| 한국어 | `ko-KR` |
| 일본어 | `ja-JP` |
| 중국어 간체 | `zh-Hans-CN` |
| 프랑스어(프랑스) | `fr-FR` |
| 독일어 | `de-DE` |

**활용 예**:

```typescript
const language = DeviceInfoModule.systemLanguage;

if (language.startsWith('ko')) {
  console.log('Korean device detected');
} else if (language.startsWith('ja')) {
  console.log('Japanese device detected');
}
```

---

## CPU와 아키텍처(API 3개) {#cpu--architecture-3-apis}

프로세서와 ABI 정보입니다.

### `supportedAbis: string[]` {#supportedabis-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

지원 CPU 아키텍처를 읽습니다.

```typescript
const abis = DeviceInfoModule.supportedAbis;
// iOS: ["arm64"]
// Android: ["arm64-v8a", "armeabi-v7a"]
```

### `supported32BitAbis: string[]` {#supported32bitabis-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

지원하는 32비트 ABI 목록을 읽습니다.

```typescript
const abis32 = DeviceInfoModule.supported32BitAbis;
// iOS: []
// Android API 21+: ["armeabi-v7a", "x86"]
```

**플랫폼**: Android API 21 이상. iOS에서는 `[]` 반환

### `supported64BitAbis: string[]` {#supported64bitabis-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

지원하는 64비트 ABI 목록을 읽습니다.

```typescript
const abis64 = DeviceInfoModule.supported64BitAbis;
// iOS: ["arm64"]
// Android API 21+: ["arm64-v8a", "x86_64"]
```

---

## Android 플랫폼(API 20개 이상) {#android-platform-20-apis}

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

<span class="rp-badge rp-badge--warning">미배포</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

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

**플랫폼**: Android 전용

### `getHasHms(): boolean` {#gethashms-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Huawei Mobile Services 사용 가능 여부를 확인합니다.

```typescript
const hasHms = DeviceInfoModule.getHasHms();
// Huawei devices → true
// Other Android/iOS → false
```

**플랫폼**: Android(Huawei 기기) 전용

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

---

## iOS 플랫폼(API 2개) {#ios-platform-2-apis}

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

---

## 설치와 배포(API 4개) {#installation--distribution-4-apis}

앱 설치와 배포 메타데이터입니다.

### `installerPackageName: string` {#installerpackagename-string}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

앱을 설치한 앱 스토어의 패키지 이름을 읽습니다.

```typescript
const installer = DeviceInfoModule.installerPackageName;
// iOS: "com.apple.AppStore", "com.apple.TestFlight"
// Android: "com.android.vending" (Play Store)
```

### `getInstallEnvironment(): Promise<InstallEnvironment>` {#getinstallenvironment-promiseinstallenvironment}

<span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

실행 중인 앱이 어떻게 설치됐는지 읽습니다.

```typescript
const environment = await DeviceInfoModule.getInstallEnvironment();

if (environment === 'testFlight') {
  showBetaFeedbackButton();
}
```

| 값 | 의미 |
| --- | --- |
| `appStore` | App Store 출시 버전 |
| `testFlight` | TestFlight 빌드 또는 App Review 심사 중인 빌드. Apple은 앱이 둘을 구분할 방법을 제공하지 않습니다. |
| `development` | 개발용으로 서명한 빌드 |
| `adHoc` | ad hoc 빌드 |
| `enterprise` | enterprise(사내 배포) 빌드 |
| `xcode` | StoreKit 구성 파일을 지정해 Xcode에서 실행한 빌드 |
| `simulator` | iOS 시뮬레이터 |
| `unknown` | 판단할 수 없음. Android와 웹에서는 항상 이 값입니다. |

**판단 방법**: iOS 16 이상에서는 StoreKit의 [`AppTransaction.environment`](https://developer.apple.com/documentation/storekit/apptransaction/environment)와 앱에 포함된 프로비저닝 프로필을 읽습니다. iOS 15이거나 StoreKit이 검증된 거래를 돌려주지 않으면 `AppTransaction` 대신 App Store 영수증 이름을 사용합니다. Promise는 거부되지 않습니다.

**로그인 창**: StoreKit은 네트워크가 필요할 수 있습니다. 로그인한 계정이 없으면 App Store 로그인 창을 띄울 수도 있으며, 주로 개발 빌드에서 나타납니다. 앱을 실행할 때마다 호출하지 말고 값이 필요할 때 호출하세요.

**Android**: Google Play는 앱이 어느 트랙에서 설치됐는지 알려 주지 않습니다. 설치한 스토어는 `installerPackageName`으로 읽으세요.

### `getInstallReferrer(): Promise<string>` {#getinstallreferrer-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

설치 리퍼러 정보를 읽습니다(Android Play Store).

```typescript
const referrer = await DeviceInfoModule.getInstallReferrer();
// Android with Play Services: referrer data
// iOS: "unknown"
```

**플랫폼**: Android 전용(Google Play Services 필요)

이 메서드는 Google Install Referrer 라이브러리를 사용합니다. 이 라이브러리는 앱에 `BIND_GET_INSTALL_REFERRER_SERVICE` 권한을 추가합니다. referrer가 필요 없다면 `android/gradle.properties`에서 제외하세요.

```properties
NitroDeviceInfo_enableInstallReferrer=false
```

이 경우 `getInstallReferrer()`는 `"unknown"`으로 resolve합니다.

### `isSideLoadingEnabled(): boolean` {#issideloadingenabled-boolean}

<span class="rp-badge rp-badge--tip">v1.4.2부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

사이드로딩(알 수 없는 출처의 설치)이 켜져 있는지 확인합니다.

```typescript
const canSideload = DeviceInfoModule.isSideLoadingEnabled();

if (canSideload) {
  console.warn('Device allows sideloading - potential security risk');
}
```

**플랫폼별 동작 차이**:
- **Android 7 이하**: 기기 전체에서 알 수 없는 출처를 허용하는지 반환합니다(`Settings.Global.INSTALL_NON_MARKET_APPS` 확인).
- **Android 8.0 이상**: 이 앱에 다른 앱을 설치할 권한이 있는지 반환합니다(`canRequestPackageInstalls()`로 앱별 권한 확인).
- **iOS**: 이 API는 항상 `false`를 반환하며 사이드로딩을 감지하지 않습니다.

**중요**: Android 8.0 이상에서는 다른 앱에 "알 수 없는 앱 설치"를 허용했더라도 이 앱에 별도로 허용하지 않았다면 `false`를 반환합니다.

**활용 예**:
- 보안 정책 적용
- 배포 경로 확인
- 기업 배포 확인

**플랫폼**: Android(iOS에서는 `false` 반환)

---

## 레거시 호환(API 2개) {#legacy-compatibility-2-apis}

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

---

## 성능 참고 사항 {#performance-notes}

동기 속성과 메서드는 호출한 스레드에서 실행합니다. 일부 API는 OS를 조회하거나 캐시를 초기화하므로 동기 호출이 즉시 완료된다는 뜻은 아닙니다.

Promise 메서드는 완료 시간을 보장하지 않습니다. iOS의 `getUserAgent()`는 처음 성공하는 호출에서 WebView를 초기화하고 결과를 캐시합니다. 렌더링 중 비용이 큰 API를 반복 호출하지 마세요.

### 캐시 {#caching}

다음 동기 메서드는 5초 캐시를 사용합니다.

- `getIpAddressSync()`
- `getMacAddressSync()`
- `getCarrierSync()`

캐시를 갱신할 때 OS를 조회합니다. 만료 후 다음 호출까지 이전 값이 남을 수 있습니다. 계속 바뀌는 배터리·오디오 상태에는 [React 훅](/ko/api/hooks)을 사용하세요.

실제 앱의 기기, OS, 빌드 모드, 캐시 상태에서 지연 시간을 측정하세요.

---

## 플랫폼 호환성 {#platform-compatibility-matrix}

같은 범주에 있는 속성·메서드도 지원 여부가 다릅니다. 각 API나 속성 묶음 옆의 배지를 확인하세요. [배지 정의](/ko/api/#availability-badges)와 [웹 제한](/ko/guide/web-support)을 참고하세요.

---

## 다음 단계 {#next-steps}

- [타입 정의](/ko/api/types)에서 TypeScript 타입 확인
- [사용 예제](/ko/examples/basic-usage) 확인
- `react-native-device-info`에서 전환하려면 [마이그레이션 가이드](/ko/api/migration) 확인
