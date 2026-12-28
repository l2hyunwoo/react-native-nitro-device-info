---
translationOf: guide/expo-setup.md
sourceCommit: 3d53f125a194764ed27ccee3131d5dbc8abaf0ec
---

# Expo 설정 {#expo-setup}

Expo 앱에 `@nitro-device-info/react-native`를 설치하고 앱을 다시 빌드합니다. [Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/)(`expo prebuild`)을 사용한다면 `ios/`나 `android/`를 직접 고치지 않아도 됩니다. 네이티브 설정이 필요한 몇몇 API를 위해 config plugin도 들어 있습니다.

## 요구 사항 {#requirements}

- [Expo 개발 빌드(development build)](https://docs.expo.dev/develop/development-builds/introduction/)나 EAS Build가 필요합니다. Expo Go에는 이 라이브러리의 네이티브 코드가 없습니다.
- React Native 0.88.0 이상, React 19.3.0 이상이 들어 있는 Expo SDK를 사용하세요.
- iOS 배포 대상(deployment target)이 16.0 이상이어야 하고 Swift Package Manager가 필요합니다. 2.x는 iOS에서 CocoaPods를 지원하지 않으므로, 설치하기 전에 Expo 프로젝트가 무엇을 쓰는지 확인하세요.
- Android에서 React Native 0.89를 쓴다면 `android/build.gradle`에 [임시 C++ 플래그](/ko/guide/v2#react-native-089-on-android)가 필요합니다. 이 파일은 Expo가 만들며, Expo에서 이 플래그를 넣어 확인해 보지는 않았습니다.

## 설치 {#install}

```bash
npx expo install @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887
```

그다음 `npx expo run:ios`, `npx expo run:android`, EAS Build 가운데 하나로 개발 빌드를 새로 만드세요. 라이브러리를 설치하기 전에 만든 빌드에는 네이티브 코드가 없습니다.

이제 대부분의 API를 쓸 수 있으며 앱 설정에 plugin을 적지 않아도 됩니다. 제대로 설치됐는지는 [값을 몇 개 읽어서](/ko/guide/getting-started#verify-installation) 확인하세요.

## config plugin이 필요한 경우 {#when-you-need-the-config-plugin}

일부 API가 사용하는 네이티브 기능에는 권한이나 entitlement가 필요합니다. 이 설정은 **선택 사항**이며 plugin은 요청한 항목만 추가합니다. 사용하지 않는 권한을 요청하면 앱 스토어 심사에서 거절될 수 있습니다. `app.json` 또는 `app.config.js`의 `plugins` 배열에 추가하고 필요한 옵션을 켜세요.

```json
{
  "expo": {
    "plugins": [
      [
        "@nitro-device-info/react-native",
        {
          "enableSerialNumber": true
        }
      ]
    ]
  }
}
```

Expo가 네이티브 디렉터리를 관리한다면 plugin 옵션을 바꾼 뒤 네이티브 디렉터리를 다시 생성하세요. `--clean`은 `ios/`와 `android/`를 삭제하고 다시 만듭니다. 직접 수정한 네이티브 코드는 실행 전에 따로 보관하세요.

```bash
npx expo prebuild --clean
```

prebuild 후 `npx expo run:ios`, `npx expo run:android` 또는 EAS Build로 네이티브 앱을 다시 빌드하고 설치하세요. JavaScript 서버만 재시작하면 네이티브 변경이 적용되지 않습니다.

### Plugin 옵션 {#plugin-options}

| 옵션 | 기본값 | 효과 |
| --- | --- | --- |
| `enableSerialNumber` | `false` | Android `READ_PHONE_STATE`를 선언합니다. 앱에서 런타임 권한을 별도로 요청해야 합니다. Android 10 이상은 일련번호 접근을 추가로 제한하므로 일반 앱은 권한을 받아도 대개 `undefined`를 받습니다. |
| `enableJailbreakUrlSchemes` | `false` | iOS `Info.plist`의 `LSApplicationQueriesSchemes`에 URL 스킴 다섯 개를 추가합니다. 앱이 이미 선언한 스킴은 그대로 둡니다. 선언하지 않으면 [URL 스킴 검사](/ko/api/device-integrity#declare-the-url-schemes) 결과는 항상 "없음"입니다. 추가한 스킴도 iOS의 선언 개수 제한에 포함됩니다. |

일련번호 옵션에서 plugin은 권한을 선언할 뿐 런타임에 요청하거나 [Android 일련번호 제한](https://developer.android.com/reference/android/os/Build#getSerial())을 우회하지 않습니다. 라이브러리는 처음 접근할 때 `serialNumber`를 캐시하므로 필요한 권한은 읽기 전에 요청하세요.

### 자동으로 추가하지 않는 설정 {#what-is-not-injected-by-design}

- **`getInstallReferrer()`**: Google의 Install Referrer 라이브러리가 이미 들어 있으므로 매니페스트나 Gradle 파일을 고치지 않아도 됩니다. referrer가 필요 없다면 [뺄 수 있습니다](/ko/api/application#getinstallreferrer-promisestring).
- **`getHasGms()`**: 라이브러리에 Google Play Services가 들어 있지 않습니다. 앱이나 다른 라이브러리가 `com.google.android.gms:play-services-base`를 넣지 않으면 Google Play Services가 있는 기기에서도 `false`를 반환합니다. [`getHasGms()`](/ko/api/platform-specific#gethasgms-boolean)를 참고하세요.
- **위치 및 통신사 API**: `getIsLocationEnabled()`와 통신사 getter는 사용자에게 권한을 요청하지 않고 시스템 상태를 읽습니다. `Info.plist`에 용도 설명을 적지 않아도 됩니다.
- **`isSideLoadingEnabled()`**: 바로 아래 절을 참고하세요.

## `isSideLoadingEnabled()`의 수동 설정 {#issideloadingenabled-requires-manual-setup}

`isSideLoadingEnabled()`는 `canRequestPackageInstalls()`를 호출합니다. 앱이 Android `REQUEST_INSTALL_PACKAGES` 권한을 선언해야 `true`를 반환할 수 있습니다. Google Play가 사용을 제한하는 권한이라서 plugin은 추가하지 않습니다. Google Play는 사용자가 직접 시작한 과정에서 패키지를 설치하는 앱에만 이 권한을 허용합니다. 사이드로딩 상태를 읽으려고 선언하면 Play 심사에서 거절될 수 있습니다.

앱이 이 조건에 맞는다면 앱 설정의 [`android.permissions`](https://docs.expo.dev/versions/latest/config/app/#permissions)에 `android.permission.REQUEST_INSTALL_PACKAGES`를 추가하고 Play Console 권한 신고에서 용도를 설명하세요. 권한이 없으면 `isSideLoadingEnabled()`는 `false`를 반환합니다.

## Device attestation(App Attest / Play Integrity) {#device-attestation-app-attest--play-integrity}

서버에서 검증할 device attestation 토큰을 발급하는 선택 패키지 `@nitro-device-integrity/react-native`에는 별도의 config plugin이 있습니다. 이 plugin은 2.x에서 아직 테스트하지 않았습니다.

```bash
npx expo install @nitro-device-integrity/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887
```

```json
{
  "expo": {
    "plugins": [
      [
        "@nitro-device-integrity/react-native",
        {
          "appAttest": true
        }
      ]
    ]
  }
}
```

| 옵션 | 기본값 | 효과 |
| --- | --- | --- |
| `appAttest` | `false` | iOS `com.apple.developer.devicecheck.appattest-environment` entitlement를 `development` 값으로 추가해 `DCAppAttestService`를 사용할 수 있게 합니다. |

Entitlement 값은 항상 `development`로 기록합니다. TestFlight나 App Store로 배포하는 빌드는 iOS가 이 값을 무시하고 자동으로 프로덕션 환경을 사용하므로 두 환경에서 같은 값을 사용할 수 있습니다.

:::warning Apple Developer 포털의 App Attest 기능도 필요합니다
Plugin은 entitlement를 기록하지만 App ID에서 App Attest 기능을 켤 수는 없습니다. Apple Developer 포털에서 App ID의 **App Attest**를 켜거나 EAS / Xcode 자동 서명으로 관리하세요. 기능이 없으면 빌드 서명이 실패합니다(오류 `0xE8008016`).
:::

Play Integrity(Android)와 DeviceCheck(iOS)는 entitlement나 권한이 필요하지 않습니다. Play Integrity의 런타임 `cloudProjectNumber`만 필요하므로 config plugin을 요구하지 않습니다.

## 결과 확인 {#verifying-the-result}

`npx expo prebuild --clean` 후 추가한 설정을 확인하세요.

- `enableSerialNumber`를 켰다면 `android/app/src/main/AndroidManifest.xml`에 `<uses-permission android:name="android.permission.READ_PHONE_STATE" />`가 있어야 합니다.
- `appAttest`를 켰다면 `ios/<app>/<app>.entitlements`에 `appattest-environment` 키가 있어야 합니다.
- `enableJailbreakUrlSchemes`를 켰다면 `ios/<앱 이름>/Info.plist`의 `LSApplicationQueriesSchemes`에 스킴 다섯 개가 있어야 합니다.

Plugin은 멱등성을 유지하므로 prebuild를 다시 실행해도 항목이 중복되지 않습니다.
