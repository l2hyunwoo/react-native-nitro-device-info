---
translationOf: api/application.md
---

# 앱과 설치 {#app-and-installation}

앱 메타데이터, 시스템 언어, 앱을 설치한 경로를 읽습니다.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## 앱 메타데이터 {#application-metadata-9-apis}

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

### `getFirstInstallTime(): Promise<number | undefined>` {#getfirstinstalltime-promisenumber}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: 제한적 지원</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서는 Documents 디렉터리 생성 시각으로 설치 시각을 추정합니다. 조회할 수 없으면 `undefined`를 반환합니다.

앱 최초 설치 시각을 읽습니다(epoch 이후 밀리초).

```typescript
const installTime = await DeviceInfoModule.getFirstInstallTime();
if (installTime !== undefined) {
  console.log(`Installed: ${new Date(installTime).toLocaleDateString()}`);
}
```


### `getLastUpdateTime(): Promise<number | undefined>` {#getlastupdatetime-promisenumber}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: 제한적 지원</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

가장 최근 앱 갱신 시각을 읽습니다(epoch 이후 밀리초).

```typescript
const updateTime = await DeviceInfoModule.getLastUpdateTime();
if (updateTime !== undefined) {
  console.log(`Last Updated: ${new Date(updateTime).toLocaleDateString()}`);
}
```

**iOS 제한**: App Store 업데이트 시각이 아닌 Documents 디렉터리 수정 시각을 읽습니다. 조회할 수 없으면 `undefined`를 반환합니다.

### `firstInstallTimeSync: number | undefined` {#firstinstalltimesync-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: 제한적 지원</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서는 처음 접근할 때 Documents 디렉터리 생성 시각을 캐시합니다. 조회할 수 없으면 `undefined`를 반환합니다.

`getFirstInstallTime()`의 동기 버전입니다.

```typescript
const firstInstallTimeSync = DeviceInfoModule.firstInstallTimeSync;
```

### `lastUpdateTimeSync: number | undefined` {#lastupdatetimesync-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다. iOS에서는 `undefined`입니다.

```typescript
const lastUpdateTimeSync = DeviceInfoModule.lastUpdateTimeSync;
```

## 설치와 배포 {#installation--distribution-4-apis}

앱 설치와 배포 메타데이터입니다.

### `installerPackageName: string | undefined` {#installerpackagename-string}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

앱을 설치한 앱 스토어의 패키지 이름을 읽습니다.

```typescript
const installer = DeviceInfoModule.installerPackageName;
// iOS: "com.apple.AppStore", "com.apple.TestFlight"
// Android: "com.android.vending" (Play Store)
```

### `getInstallEnvironment(): Promise<InstallEnvironment>` {#getinstallenvironment-promiseinstallenvironment}

<span class="rp-badge rp-badge--info">iOS 16+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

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

**판단 방법**: iOS에서는 StoreKit의 [`AppTransaction.environment`](https://developer.apple.com/documentation/storekit/apptransaction/environment)와 앱에 포함된 프로비저닝 프로필을 읽습니다. StoreKit이 검증된 거래를 돌려주지 않으면 `AppTransaction` 대신 App Store 영수증 이름을 사용합니다. Promise는 거부되지 않습니다.

**로그인 창**: StoreKit은 네트워크가 필요할 수 있습니다. 로그인한 계정이 없으면 App Store 로그인 창을 띄울 수도 있으며, 주로 개발 빌드에서 나타납니다. 앱을 실행할 때마다 호출하지 말고 값이 필요할 때 호출하세요.

**Android**: Google Play는 앱이 어느 트랙에서 설치됐는지 알려 주지 않습니다. 설치한 스토어는 `installerPackageName`으로 읽으세요.

### `getInstallReferrer(): Promise<string | undefined>` {#getinstallreferrer-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

설치 리퍼러 정보를 읽습니다(Android Play Store).

```typescript
const referrer = await DeviceInfoModule.getInstallReferrer();
// Android with Play Services: referrer data
// iOS: undefined
```

**플랫폼**: Android 전용(Google Play Services 필요)

이 메서드는 Google Install Referrer 라이브러리를 사용합니다. 이 라이브러리는 앱에 `BIND_GET_INSTALL_REFERRER_SERVICE` 권한을 추가합니다. referrer가 필요 없다면 `android/gradle.properties`에서 제외하세요.

```properties
NitroDeviceInfo_enableInstallReferrer=false
```

이 경우 `getInstallReferrer()`는 `undefined`로 resolve합니다.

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

## 언어와 지역 {#localization-1-api}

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
