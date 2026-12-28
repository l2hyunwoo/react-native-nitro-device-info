---
translationOf: api/application.md
---

# 앱과 설치 {#app-and-installation}

앱 메타데이터, 시스템 언어, 앱을 설치한 경로를 읽습니다.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## 앱 메타데이터 {#application-metadata-9-apis}

앱의 버전과 식별자, 설치 시각을 읽습니다.

### `version: string` {#version-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

사용자에게 보이는 앱 버전을 읽습니다. iOS에서는 `CFBundleShortVersionString`, Android에서는 `versionName`입니다.

```typescript
const version = DeviceInfoModule.version;
// Example: "1.2.3"
```

### `buildNumber: string` {#buildnumber-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱의 빌드 번호를 읽습니다. iOS에서는 `CFBundleVersion`, Android에서는 `versionCode`입니다.

```typescript
const buildNumber = DeviceInfoModule.buildNumber;
// Example: "42" or "20231025"
```

### `bundleId: string` {#bundleid-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

iOS에서는 번들 ID, Android에서는 패키지 이름을 읽습니다.

```typescript
const bundleId = DeviceInfoModule.bundleId;
// Example: "com.company.app"
```

### `applicationName: string` {#applicationname-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기에 표시되는 앱 이름을 읽습니다.

```typescript
const appName = DeviceInfoModule.applicationName;
// Example: "My Awesome App"
```

### `readableVersion: string` {#readableversion-string}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

버전과 빌드 번호를 점으로 이어 붙인 문자열을 읽습니다.

```typescript
const readableVersion = DeviceInfoModule.readableVersion;
// Example: "1.2.3.42"
```

### `getFirstInstallTime(): Promise<number | undefined>` {#getfirstinstalltime-promisenumber}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS 16.0+: 제한적 지원</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱을 처음 설치한 시각을 epoch부터 센 밀리초로 읽습니다. iOS는 앱에 이 시각을 알려 주지 않으므로 Documents 디렉터리를 만든 시각을 대신 씁니다. 그 시각도 읽을 수 없으면 `undefined`입니다.

```typescript
const installTime = await DeviceInfoModule.getFirstInstallTime();
if (installTime !== undefined) {
  console.log(`Installed: ${new Date(installTime).toLocaleDateString()}`);
}
```

### `getLastUpdateTime(): Promise<number | undefined>` {#getlastupdatetime-promisenumber}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS 16.0+: 제한적 지원</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱을 마지막으로 업데이트한 시각을 epoch부터 센 밀리초로 읽습니다.

```typescript
const updateTime = await DeviceInfoModule.getLastUpdateTime();
if (updateTime !== undefined) {
  console.log(`Last Updated: ${new Date(updateTime).toLocaleDateString()}`);
}
```

iOS에서는 App Store에서 업데이트한 시각이 아니라 Documents 디렉터리가 마지막으로 바뀐 시각입니다. 그래서 iOS에서 업데이트 여부를 판단하는 데 쓰면 안 됩니다. 시각을 읽을 수 없으면 `undefined`입니다.

### `firstInstallTimeSync: number | undefined` {#firstinstalltimesync-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS 16.0+: 제한적 지원</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

`getFirstInstallTime()`과 같은 값을 `await` 없이 읽습니다. iOS에서는 한 번 읽은 값을 캐시하고, 읽을 수 없으면 `undefined`입니다.

```typescript
const firstInstallTimeSync = DeviceInfoModule.firstInstallTimeSync;
```

### `lastUpdateTimeSync: number | undefined` {#lastupdatetimesync-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

`getLastUpdateTime()`과 같은 값을 `await` 없이 읽습니다. iOS에서는 항상 `undefined`입니다.

```typescript
const lastUpdateTimeSync = DeviceInfoModule.lastUpdateTimeSync;
```

## 설치와 배포 {#installation--distribution-4-apis}

앱을 어디에서 받아 어떻게 설치했는지 읽습니다.

### `installerPackageName: string | undefined` {#installerpackagename-string}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱을 설치한 스토어를 읽습니다. iOS에서는 앱에 들어 있는 영수증으로 App Store와 TestFlight를 구분합니다. 직접 설치한 빌드에도 TestFlight 영수증이 있을 수 있으니, 이런 빌드까지 구분하려면 [`getInstallEnvironment()`](#getinstallenvironment-promiseinstallenvironment)를 쓰세요.

```typescript
const installer = DeviceInfoModule.installerPackageName;
// iOS: "com.apple.AppStore", "com.apple.TestFlight"
// Android: "com.android.vending" (Play Store)
```

스토어를 알 수 없으면 `undefined`입니다.

### `getInstallEnvironment(): Promise<InstallEnvironment>` {#getinstallenvironment-promiseinstallenvironment}

<span class="rp-badge rp-badge--tip">v1.10.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

실행 중인 앱을 어떻게 설치했는지 읽습니다. TestFlight 빌드에서 의견 보내기 버튼을 보여 주는 데 쓸 수 있습니다. 이 버튼은 App Review 심사 중에도 보입니다.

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

**판단 방법**: iOS에서는 StoreKit의 [`AppTransaction.environment`](https://developer.apple.com/documentation/storekit/apptransaction/environment)와 앱에 포함된 프로비저닝 프로필을 읽습니다. StoreKit이 검증된 거래를 돌려주지 않으면 `AppTransaction` 대신 App Store 영수증 이름을 사용합니다. Promise는 거부되지 않습니다.

**로그인 창**: StoreKit은 네트워크가 필요할 수 있습니다. 로그인한 계정이 없으면 App Store 로그인 창을 띄울 수도 있으며, 주로 개발 빌드에서 나타납니다. 앱을 실행할 때마다 호출하지 말고 값이 필요할 때 호출하세요.

**Android**: Google Play는 앱이 어느 트랙에서 설치됐는지 알려 주지 않습니다. 설치한 스토어는 `installerPackageName`으로 읽으세요.

### `getInstallReferrer(): Promise<string | undefined>` {#getinstallreferrer-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

설치 리퍼러를 읽습니다. 사용자가 앱을 설치하러 들어온 링크에 적힌 정보를 Google Play가 전해 주는 문자열이며, 어떤 캠페인으로 들어왔는지 알아볼 때 씁니다. iOS이거나 Google Play가 리퍼러를 주지 않으면 `undefined`입니다.

```typescript
const referrer = await DeviceInfoModule.getInstallReferrer();
// Android from Google Play: referrer data
// iOS: undefined
```

이 메서드는 Google Install Referrer 라이브러리를 사용합니다. 이 라이브러리는 앱에 `BIND_GET_INSTALL_REFERRER_SERVICE` 권한을 추가합니다. 설치 리퍼러가 필요 없다면 `android/gradle.properties`에서 제외하세요.

```properties
NitroDeviceInfo_enableInstallReferrer=false
```

그러면 `getInstallReferrer()`의 결과는 `undefined`입니다.

### `isSideLoadingEnabled(): boolean` {#issideloadingenabled-boolean}

<span class="rp-badge rp-badge--tip">v1.4.2부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱 스토어가 아닌 곳에서 받은 앱을 설치할 수 있는지(사이드로딩) 확인합니다. 결과의 뜻은 Android 버전에 따라 다릅니다.

```typescript
const canSideload = DeviceInfoModule.isSideLoadingEnabled();

if (canSideload) {
  console.warn('Apps from outside the store can be installed');
}
```

- **Android 8.0 이상**: 사용자가 **이 앱**에 다른 앱을 설치할 권한을 줬으면 `true`입니다(`canRequestPackageInstalls()`). 앱에 `REQUEST_INSTALL_PACKAGES` 권한을 선언해야 합니다. 다른 앱의 권한은 알 수 없습니다. 사용자가 브라우저에만 "알 수 없는 앱 설치"를 허용했다면 `false`입니다.
- **Android 7 이하**: 기기 전체에서 알 수 없는 출처를 허용했으면 `true`입니다(`Settings.Global.INSTALL_NON_MARKET_APPS`).
- **iOS**: 항상 `false`입니다. iOS에서는 사이드로딩을 감지하지 않습니다.

## 언어와 지역 {#localization-1-api}

사용자가 고른 언어를 읽습니다.

### `systemLanguage: string` {#systemlanguage-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

시스템 언어를 BCP 47 태그로 읽습니다. `ko-KR`처럼 언어에 지역이나 문자를 붙이는 표준 코드입니다. 지역이 없을 수도 있으니 앞부분만 비교하세요.

```typescript
const language = DeviceInfoModule.systemLanguage;

if (language.startsWith('ko')) {
  console.log('Korean device detected');
} else if (language.startsWith('ja')) {
  console.log('Japanese device detected');
}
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
