---
description: "react-native-nitro-device-info와 Nitro Modules를 설치하고, iOS, Android, tvOS를 설정하고 확인합니다."
translationOf: guide/getting-started.md
sourceCommit: 2510f83b2ba9a2273320cc921befa8036fa3f6a3
---

# 시작하기 {#getting-started}

`react-native-nitro-device-info`를 설치하고 네이티브 앱을 다시 빌드한 뒤 값을 읽을 수 있는지 확인합니다. Expo를 쓴다면 이 페이지 대신 [Expo 설정](/ko/guide/expo-setup)을 따르세요.

## 요구 사항 {#prerequisites}

- **React Native**: 이 라이브러리가 정한 최소 버전은 없습니다. 설치한 Nitro Modules가 지원하는 버전을 사용하세요. 레포지터리 예제는 React Native 0.89.1을 사용합니다.
- **iOS**: 15.1 이상, CocoaPods를 쓰는 앱
- **tvOS**: 15.1 이상, `react-native-tvos` 필요
- **Android**: `minSdkVersion` 24(Android 7.0) 이상
- **Node.js**: 사용하는 React Native 버전에 필요한 버전

위 버전은 이 라이브러리만 놓고 본 최소 버전입니다. React Native나 Nitro에 더 높은 버전이 필요할 수 있습니다.

## 설치 {#installation}

라이브러리와 함께 Nitro Modules를 설치하세요.

```bash
# npm
npm install react-native-nitro-device-info react-native-nitro-modules

# yarn
yarn add react-native-nitro-device-info react-native-nitro-modules

# pnpm
pnpm add react-native-nitro-device-info react-native-nitro-modules
```

이 문서는 다음 버전을 설명합니다.

| 패키지 | 버전 |
| --- | --- |
| `react-native-nitro-device-info` | `1.13.0` |
| `react-native-nitro-modules`(필수 peer) | `>=0.35.0 <1.0.0` |
| `react-native`(peer) | `*` |
| `react`(peer) | `*` |

peer는 앱에서 직접 설치해야 하는 패키지입니다. `*`는 이 라이브러리가 어떤 버전이든 받아들인다는 뜻이지만, 설치한 Nitro Modules 버전에 필요한 React Native 최소 버전이 있을 수 있습니다.

## 플랫폼 설정 {#platform-setup}

### iOS 설정 {#ios-configuration}

**1.x에는 CocoaPods가 필요합니다.** `react-native-nitro-modules` 0.x에 `Package.swift`가 없어서 Swift Package Manager(SPM)로는 설치할 수 없습니다. React Native 0.89로 새로 만든 앱은 기본으로 SPM을 쓰므로 Pod를 설치하기 전에 확인하세요.

앱을 새로 만든다면 다음 명령으로 CocoaPods를 쓰는 앱을 만듭니다.

```sh
npx @react-native-community/cli init MyApp --skip-spm
```

이미 SPM을 쓰는 앱은 앱 디렉터리에서 다음 명령을 실행해 CocoaPods로 바꿉니다.

```sh
npx react-native spm deinit
```

CocoaPods를 쓰는 앱이 준비되면 Pod를 설치하세요.

```sh
cd ios && pod install && cd ..
```

### tvOS 설정 {#tvos-configuration}

<span class="rp-badge rp-badge--tip">v1.12.0부터</span>

tvOS용으로 빌드하지 않는다면 이 절은 건너뛰세요.

React Native 자체는 tvOS를 지원하지 않습니다. 앱의 `package.json`에서 `react-native`를 [`react-native-tvos`](https://github.com/react-native-tvos/react-native-tvos)로 바꾸세요.

```json
{
  "dependencies": {
    "react-native": "npm:react-native-tvos@<version>"
  }
}
```

`ios/Podfile`의 플랫폼을 tvOS로 설정하고 iOS와 같은 방법으로 Pod를 설치하세요.

```ruby
platform :tvos, min_ios_version_supported
```

CocoaPods는 tvOS를 지원하지 않는 라이브러리를 오류 없이 뺍니다. 앱을 실행했을 때 모듈이 없다면 `ios/Podfile.lock`에 `NitroDeviceInfo`가 있는지 확인하세요.

tvOS에서 값을 읽을 수 없는 API는 [플랫폼 지원](/ko/api/platform-support)에 있습니다.

### Android 설정 {#android-configuration}

Android 파일은 고치지 않아도 됩니다. 앱을 다시 빌드하면 Gradle이 라이브러리를 연결합니다.

일부 API는 앱에 권한이나 다른 라이브러리가 있어야 합니다. 예를 들어 `getHasGms()`는 앱에 [`play-services-base`](/ko/api/platform-specific#gethasgms-boolean)가 없으면 `false`를 반환합니다. 이런 조건은 [API 레퍼런스](/ko/api/)의 각 항목에 적혀 있습니다.

### Expo 앱 {#expo-apps}

개발 빌드(development build)나 EAS Build를 사용하세요. Expo Go에는 이 라이브러리의 네이티브 코드가 없습니다. 설치, 네이티브 설정, 다시 빌드하는 방법은 [Expo 설정](/ko/guide/expo-setup)에 있습니다.

## 앱 다시 빌드하기 {#rebuild-the-app}

네이티브 앱을 다시 빌드해서 설치하세요. 네이티브 코드가 바뀌었으므로 Metro만 재시작해서는 적용되지 않습니다.

```sh
npx react-native run-ios
npx react-native run-android
```

이 라이브러리나 Nitro Modules를 설치하거나 버전을 바꿀 때마다 다시 빌드해야 합니다.

## 설치 확인 {#verify-installation}

앱에 다음 코드를 추가하세요. `App.tsx`의 맨 위에 넣으면 됩니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

console.log('Device ID:', DeviceInfoModule.deviceId);
console.log('Brand:', DeviceInfoModule.brand);
console.log('System Version:', DeviceInfoModule.systemVersion);
```

콘솔에 기기의 값이 나오면 설치가 끝난 것입니다. 값 대신 오류가 나오면 네이티브 앱부터 다시 빌드해 보세요.

이제 [빠른 시작](/ko/guide/quick-start)으로 넘어가세요.

## 코딩 에이전트 {#coding-agents}

1.13.0부터 패키지에 코딩 에이전트용 [스킬](https://agentskills.io)이 들어 있습니다. 스킬은 라이브러리를 쓸 때와 쓰지 말아야 할 때, 자주 하는 실수, 옮기는 방법을 에이전트에게 알려 주며 내용은 설치한 버전에 맞습니다. 에이전트는 `node_modules` 안을 찾아보지 않으므로 스킬을 프로젝트에 연결하세요.

```sh
npx skills sync
```

모든 의존 패키지의 스킬이 `.agents/skills`에 연결됩니다. 쓰기 전에 내용을 확인하고, 패키지를 추가하면 명령을 다시 실행하세요.

`react-native-device-info`에서 옮기는 중이라면 패키지에 든 `check` 명령으로 값이 달라지는 호출을 일부 찾을 수 있습니다. 나머지를 확인하는 방법은 [옮기기 안내](/ko/api/migration#4-review-the-documented-caveats)에 있습니다. 이 명령은 파일을 읽기만 합니다.

```sh
npx react-native-nitro-device-info check
```

## iOS 개인정보 보호 매니페스트(privacy manifest) {#ios-privacy-manifest}

Apple은 앱과 SDK가 특정 API를 왜 쓰는지 선언하도록 요구합니다. 이 라이브러리에는 그 선언이 들어 있으므로 파일을 복사하거나 config plugin 옵션을 켜지 않아도 됩니다. 다만 선언한 목적으로만 API를 사용해야 합니다.

> **v1.9.0**: 매니페스트는 `1.9.0`부터 들어 있습니다. `1.8.3`에는 없습니다. [PR #144](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/144)를 참고하세요.

Pod가 `ios/PrivacyInfo.xcprivacy`를 `NitroDeviceInfo_privacy.bundle`에 넣고, CocoaPods가 이 번들을 앱에 복사합니다. Expo prebuild나 EAS Build에서 Pod를 설치할 때도 같습니다.

[Expo Device](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-device/ios/ExpoDevice.podspec#L23)와 같은 방식으로 넣었고, 이 라이브러리가 쓰는 API에 맞는 사유(approved reason, Apple이 허용한 API 사용 목적)를 선언했습니다.

| API 범주 | 라이브러리 API | 선언한 사유 |
| --- | --- | --- |
| 파일 타임스탬프 | `getFirstInstallTime()`과 `getLastUpdateTime()`은 앱 컨테이너 안의 메타데이터를 읽습니다. `firstInstallTimeSync`는 처음 접근할 때 메타데이터를 읽고 이후 캐시를 반환합니다. `lastUpdateTimeSync`는 iOS에서 `-1`을 반환합니다. | `C617.1`. [Expo Application](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-application/ios/PrivacyInfo.xcprivacy)도 사용합니다. |
| 디스크 공간 | `totalDiskCapacity`, `getFreeDiskStorage()` 및 레거시 API | `E174.1`, `85F4.1`. [Expo FileSystem](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-file-system/ios/PrivacyInfo.xcprivacy)도 사용합니다. |
| 시스템 부팅 시각 | `getUptime()`은 앱 이벤트 사이의 경과 시간이나 타이머에, `startupTime`은 앱 이벤트의 uptime을 절대 타임스탬프로 변환하는 데 사용합니다. | `35F9.1`: 경과 시간·타이머. `8FFB.1`: 앱 이벤트 타임스탬프. |

Apple은 사유마다 [할 수 있는 일을 제한](https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api)합니다.

- **디스크 공간**: 사용자에게 저장 공간을 보여 주거나 저장 공간에 따라 앱의 동작을 바꾸는 데 사용하세요. 기기 밖으로 보내는 데는 제한이 있습니다.
- **`getUptime()`과 `startupTime`**: iOS에서는 표에 적힌 앱 이벤트 시간 측정에만 사용하세요. 기기의 가동 시간이나 부팅 시각을 그대로 일반 기기 정보로 보여 주거나 수집하면 안 되고, 기기 밖으로 보내거나 핑거프린팅에 써도 안 됩니다.
  - `35F9.1`에서는 앱 안에서 일어난 이벤트 사이의 경과 시간만 기기 밖으로 보낼 수 있습니다.
  - `8FFB.1`에서는 앱 안에서 일어난 이벤트를 변환한 절대 타임스탬프만 기기 밖으로 보낼 수 있습니다.
  - Expo Device도 `35F9.1`을 선언하지만, 그렇다고 이 API를 더 넓은 용도로 쓸 수 있는 것은 아닙니다. [시간 측정 API 예제](../api/system.md#getuptime-number)를 참고하세요.
- **표에 있는 모든 API**: 기기 핑거프린팅에 사용하지 마세요.

라이브러리 자체는 데이터 수집이나 추적을 선언하지 않습니다. 앱이 수집하는 데이터와 추적, 다른 SDK에 필요한 선언은 앱에서 해야 합니다. 앱에 이미 매니페스트가 있다면 그대로 두어도 됩니다.

iOS 앱을 빌드하거나 아카이브한 뒤 앱에 `NitroDeviceInfo_privacy.bundle/PrivacyInfo.xcprivacy`가 있는지 확인하세요.

## 다음 단계 {#next-steps}

- [빠른 시작](/ko/guide/quick-start): 첫 값 읽기
- [예제](/ko/examples/basic-usage): 자주 하는 일에 쓰는 코드
- [API 레퍼런스](/ko/api/): 속성, 메서드, 훅 전체
- [옮기기 안내](/ko/api/migration): `react-native-device-info`에서 옮기는 방법
