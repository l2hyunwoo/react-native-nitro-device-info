---
translationOf: api/device.md
---

# 기기와 화면 {#device-and-display}

모델, 식별자, 하드웨어 기능, 화면 정보를 읽습니다.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## 기본 기기 정보 {#core-device-information-9-apis}

모두 `await` 없이 읽는 속성입니다.

### `deviceId: string` {#deviceid-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

iOS에서는 Apple이 모델마다 붙인 식별자이고, Android에서는 메인보드 이름(`Build.BOARD`)입니다. 1.x의 Android 값은 `Build.MODEL`이었습니다. [바뀐 값](/ko/guide/v2#android-model-values)을 참고하세요.

```typescript
const deviceId = DeviceInfoModule.deviceId;
// iOS: "iPhone14,2"
// tvOS: "AppleTV14,1"
// Mac Catalyst: "Mac16,5"
// Android: Build.BOARD (예: Pixel 7은 "panther")
```

### `brand: string` {#brand-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기의 브랜드 이름입니다. Android에서는 기기가 알려 주는 `Build.BRAND`를 그대로 반환합니다. 대소문자를 쓰는 방식이 제조사마다 다르니 비교할 때는 대소문자를 무시하세요.

```typescript
const brand = DeviceInfoModule.brand;
// iOS: "Apple"
// Android: Build.BRAND, such as "google" for a Pixel
```

### `model: string` {#model-string}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

iOS에서는 기기의 제품 이름입니다. 설치한 버전이 아직 모르는 새 기기에서는 일반적인 이름이 나옵니다.

Android에서는 제조사가 정한 모델 이름(`Build.MODEL`)입니다. 1.x에서는 `Build.DEVICE`였습니다. [바뀐 값](/ko/guide/v2#android-model-values)을 참고하세요.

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

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

운영체제의 버전입니다.

```typescript
const systemVersion = DeviceInfoModule.systemVersion;
// iOS: "15.0", "16.2.1"
// Android: "12", "13", "14"
```

### `deviceType: DeviceType` {#devicetype-devicetype}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱을 실행하는 기기의 종류입니다.

```typescript
const deviceType = DeviceInfoModule.deviceType;
// "Handset" | "Tablet" | "Tv" | "Desktop" | "GamingConsole" | "unknown"
```

iPhone·iPad 앱을 Apple silicon Mac에서 실행하면 값은 `"Desktop"`이 아닙니다. [iOS가 알려 주는 idiom](https://developer.apple.com/documentation/apple-silicon/adapting-ios-code-to-run-in-the-macos-environment)에 따라 iPad를 지원하는 앱은 `"Tablet"`, iPhone만 지원하는 앱은 `"Handset"`입니다. Mac인지 확인하려면 [`isiOSAppOnMac`](#isiosapponmac-boolean)을 사용하세요.

### `uniqueId: string | undefined` {#uniqueid-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기를 구별하는 식별자를 읽습니다. 같은 기기에서도 나중에 값이 바뀔 수 있습니다.

```typescript
const uniqueId = DeviceInfoModule.uniqueId;
// iOS: IDFV (Identifier for Vendor)
// Android: ANDROID_ID
// Example: "FCDBD8EF-62FC-4ECB-B2F5-92C9E79AC7F9"
```

- **iOS**: IDFV입니다. 한 기기에서 같은 개발사(vendor)의 앱이 함께 쓰는 식별자이며, 사용자가 그 앱을 모두 삭제하면 바뀔 수 있습니다.
- **Android**: ANDROID_ID입니다. 어떤 앱끼리 같은 값을 쓰고 언제 초기화되는지는 Android 버전에 따라 다릅니다.

플랫폼이 식별자를 주지 않으면 `undefined`입니다. 이 값으로 기기를 영구히 구별하거나 사용자 계정을 대신하지 마세요. [Apple IDFV](https://developer.apple.com/documentation/uikit/uidevice/identifierforvendor)와 [Android ANDROID_ID](https://developer.android.com/reference/android/provider/Settings.Secure#ANDROID_ID)를 참고하세요.

### `manufacturer: string` {#manufacturer-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기를 만든 회사입니다. Android에서는 기기가 알려 주는 `Build.MANUFACTURER`를 그대로 반환합니다.

```typescript
const manufacturer = DeviceInfoModule.manufacturer;
// iOS: "Apple"
// Android: Build.MANUFACTURER, such as "Google" for a Pixel
```

### `deviceName: string | undefined` {#devicename-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기 설정에 있는 기기 이름을 읽습니다.

```typescript
const deviceName = DeviceInfoModule.deviceName;
// Example: "John's iPhone", "My Galaxy S21"
```

iOS 16부터는 `"iPhone"` 같은 일반적인 이름이 나옵니다. 사용자가 정한 이름을 읽으려면 Apple에서 [별도 권한(entitlement)](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.device-information.user-assigned-device-name)을 받아야 합니다. 이름을 읽을 수 없으면 `undefined`입니다.

## 기기 기능 {#device-capabilities-10-apis}

어떤 종류의 기기인지, 어떤 하드웨어가 있는지 확인합니다.

### `isTablet: boolean` {#istablet-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

태블릿인지 확인합니다.

```typescript
const isTablet = DeviceInfoModule.isTablet;
// iPad → true
// iPhone → false
```

- **iOS**: iOS가 iPad라고 알려 주면(`UIDevice.userInterfaceIdiom`) `true`입니다.
- **Android**: 화면의 최소 너비가 600dp 이상이면 `true`입니다.

### `getIsTabletSized(): boolean` {#getistabletsized-boolean}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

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

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 27.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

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

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱을 iOS 시뮬레이터나 Android 에뮬레이터에서 실행하고 있는지 확인합니다.

```typescript
const isEmulator = DeviceInfoModule.isEmulator;
```

### `isiOSAppOnMac: boolean` {#isiosapponmac-boolean}

<span class="rp-badge rp-badge--tip">v1.13.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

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

<span class="rp-badge rp-badge--tip">v1.4.2부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

메모리가 이만한 기기가 고급 모델이던 해(year class)를 읽습니다. 기기 성능에 맞춰 앱이 할 일의 양을 정할 때 쓰세요.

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

출시 연도가 아니라 추정한 값입니다. Facebook의 device-year-class를 확장한 아래 표에서 메모리(RAM) 크기로 찾습니다.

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

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.9.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기에 카메라가 있는지 확인합니다. iOS 시뮬레이터에서는 `false`입니다.

```typescript
const hasCamera = DeviceInfoModule.isCameraPresent;
```

카메라 권한을 요청하지는 않습니다. `true`여도 카메라를 쓰려면 권한을 따로 받아야 합니다.

iOS에서 v1.9.0보다 오래된 버전은 항상 `true`를 반환합니다. [변경 내용](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/be976f0)을 참고하세요.

### `isPinOrFingerprintSet: boolean` {#ispinorfingerprintset-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.9.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

사용자가 PIN이나 지문, Face ID 같은 화면 잠금을 설정했는지 확인합니다. iOS에서는 기기 소유자를 확인할 방법이 있으면 `true`입니다. Face ID나 Touch ID가 잠겨서 암호를 입력해야 하는 경우도 여기에 들어갑니다. 암호를 설정하지 않았으면 `false`입니다.

```typescript
const isSecure = DeviceInfoModule.isPinOrFingerprintSet;
```

사용자를 인증하거나 인증 창을 띄우지는 않습니다. 읽을 때마다 다시 확인합니다.

iOS에서 v1.9.0보다 오래된 버전은 항상 `false`를 반환합니다. [변경 내용](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/801903e)을 참고하세요.

### `isHardwareKeyStoreAvailable: boolean` {#ishardwarekeystoreavailable-boolean}

<span class="rp-badge rp-badge--tip">v1.2.1부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android API 24+: 제한적 지원</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

플랫폼의 키 저장소를 쓸 수 있는지 확인합니다. Android에서는 `true`여도 하드웨어가 키를 보호한다는 뜻이 아닙니다.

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

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

Android가 메모리(RAM)가 적은 기기로 분류했는지 확인합니다.

```typescript
const isLowRam = DeviceInfoModule.isLowRamDevice;
// Android: true/false
// iOS: false
```

iOS와 웹에서는 항상 `false`입니다.

## 디스플레이와 화면 {#display--screen-9-apis}

화면의 모양과 밝기, 주사율을 읽습니다.

### `getHasNotch(): boolean | undefined` {#gethasnotch-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

iPhone에 노치가 있는지 확인합니다. Dynamic Island가 있는 iPhone에는 노치가 없으므로 `false`입니다. 이런 기기는 [`getHasDynamicIsland()`](#gethasdynamicisland-boolean)로 확인하세요.

```typescript
const hasNotch = DeviceInfoModule.getHasNotch();
// iPhone X, 11, 12, 13 → true
// iPhone SE, 8, 14 Pro, 15 → false
```

- iOS가 앱 창의 위쪽에 비워 두는 공간을 보고 판단합니다. 창이 나타나기 전에는 `false`이므로 앱을 시작하는 중에는 호출하지 마세요.
- iPad에서는 항상 `false`입니다. Android와 웹에서는 플랫폼이 알려 주지 않으므로 `undefined`입니다.
- 화면 내용이 노치에 가리지 않게 하려면 이 값 대신 `react-native-safe-area-context`의 여백(inset)을 쓰세요.

### `getHasDynamicIsland(): boolean` {#gethasdynamicisland-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

iPhone에 Dynamic Island가 있는지 확인합니다.

```typescript
const hasDynamicIsland = DeviceInfoModule.getHasDynamicIsland();
// iPhone 14 Pro, 15 Pro → true
// iPhone 14, 13 → false
```

이 메서드도 앱 창을 보고 판단하므로 창이 나타나기 전에는 `false`입니다. iPad, Android, 웹에서는 항상 `false`입니다.

### `isDisplayZoomed: boolean` {#isdisplayzoomed-boolean}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

사용자가 iOS 설정에서 디스플레이 확대를 켰는지 확인합니다.

```typescript
const isZoomed = DeviceInfoModule.isDisplayZoomed;
// iOS: true/false based on display zoom setting
// Android: false
```

### `getIsLandscape(): boolean` {#getislandscape-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기가 가로 방향인지 확인합니다. 플랫폼마다 보는 것이 다릅니다.

- **iOS**: 화면이 그려진 방향이 아니라 사용자가 **기기**를 든 방향을 봅니다. 기기를 눕혀 두면 화면이 가로여도 `false`입니다.
- **Android**: 화면 설정(configuration)의 방향을 봅니다.
- **웹**: 화면의 너비가 높이보다 크면 `true`입니다.

```typescript
const isLandscape = DeviceInfoModule.getIsLandscape();
```

레이아웃을 고를 때는 이 값 대신 React Native의 `useWindowDimensions()`로 너비와 높이를 비교하세요. 앱 창의 크기를 알려 주고, 창이 바뀌면 컴포넌트를 다시 렌더링합니다.

### `getBrightness(): number | undefined` {#getbrightness-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

화면 밝기를 읽습니다. `0`이 가장 어둡고 `1`이 가장 밝습니다. iOS에서만 값을 읽을 수 있습니다.

```typescript
const brightness = DeviceInfoModule.getBrightness();
if (brightness !== undefined) {
  console.log(`Brightness: ${(brightness * 100).toFixed(0)}%`);
}
// iOS: 0.0 to 1.0
// Android and web: undefined
```

### `getFontScale(): number` {#getfontscale-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

사용자가 시스템 설정에서 글자를 얼마나 키우거나 줄였는지 읽습니다. 기본 크기는 `1`입니다.

```typescript
const fontScale = DeviceInfoModule.getFontScale();
// Example: 1.0 (normal), 1.2 (large), 0.85 (small)
```

### `isLiquidGlassAvailable: boolean` {#isliquidglassavailable-boolean}

<span class="rp-badge rp-badge--tip">v1.2.1부터</span> <span class="rp-badge rp-badge--info">iOS 26+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱에서 iOS 26의 Liquid Glass 효과를 쓸 수 있는지 확인합니다.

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

6.2보다 낮은 Swift 컴파일러로 앱을 빌드했거나 앱의 `Info.plist`에서 `UIDesignRequiresCompatibility`를 `true`로 설정했다면 `false`입니다.

### `getRefreshRate(): number | undefined` {#getrefreshrate}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기본 화면의 현재 주사율(Hz)을 읽습니다. 소수 둘째 자리로 반올림합니다. 시스템은 전력을 아끼려고 주사율을 낮출 수 있습니다.

```typescript
const refreshRate = DeviceInfoModule.getRefreshRate(); // 120
```

iOS와 웹에서는 `undefined`입니다. iOS에는 현재 주사율을 읽는 API가 없으므로 [`getMaxRefreshRate()`](#getmaxrefreshrate)를 사용하세요. 변화를 받으려면 [`addRefreshRateListener()`](/ko/api/events#addrefreshratelistener)를 사용하세요.

### `getMaxRefreshRate(): number | undefined` {#getmaxrefreshrate}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기본 화면이 지원하는 가장 높은 주사율(Hz)을 읽습니다.

```typescript
const isHighRefreshRate = (DeviceInfoModule.getMaxRefreshRate() ?? 60) > 60;
```

웹에서는 `undefined`입니다.
