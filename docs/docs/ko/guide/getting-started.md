---
translationOf: guide/getting-started.md
sourceCommit: db826ad4836671c87ab00e38c3e3c941cc3b414f
---

# 시작하기 {#getting-started}

React Native 프로젝트에 `@nitro-device-info/react-native`를 설치하고 설정합니다.

## 사전 요구 사항 {#prerequisites}

설치 전에 프로젝트가 다음 조건을 충족하는지 확인하세요.

- **React Native**: 0.88.0 이상
- **iOS**: 배포 대상 16.0 이상
- **tvOS**: 배포 대상 16.0 이상. `react-native-tvos`가 필요합니다.
- **Android**: minSdkVersion 24 이상(Android 7.0 Nougat)
- **Node.js**: React Native toolchain 요구 사항을 따르세요. 레포지터리 개발에는 Node.js 22를 사용합니다.

위 플랫폼별 최소 버전은 이 라이브러리의 네이티브 빌드에 설정한 값입니다. React Native나 Nitro는 더 높은 최소 버전을 요구할 수 있습니다.

## 설치 {#installation}

원하는 패키지 관리자로 라이브러리와 peer dependencies를 설치하세요.

```bash
# npm
npm install @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887

# yarn
yarn add @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887

# pnpm
pnpm add @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887
```

NitroUI 앱에는 `@nitro-device-info/nitro-ui@next`를 설치하세요(`bun add @nitro-device-info/nitro-ui@next`). [2.x 안내](/ko/guide/v2)를 참고하세요.

> **필수**: `react-native-nitro-modules`와 `nitro-core`는 정확히 `1.0.0-nightly.145.g8bde43445887`을 설치하세요. Nitro v1 nightly 버전끼리는 호환되지 않습니다.

## 플랫폼 설정 {#platform-setup}

### iOS 설정 {#ios-configuration}

Nitro v1은 iOS를 Swift Package Manager로 빌드합니다. iOS deployment target을 먼저 16.0 이상으로 설정한 뒤 앱 디렉터리에서 Swift 패키지를 설정하세요.

```sh
# CocoaPods를 쓰는 앱: 변경 사항을 커밋한 뒤 전환
npx react-native spm add --deintegrate --yes

# 이미 Swift Package Manager를 쓰는 앱
npx react-native spm update
```

전환할 때 바뀌는 내용은 [2.x 안내](/ko/guide/v2#react-native)를 참고하세요.

패키지를 설정한 뒤 iOS 앱을 다시 빌드하세요. Metro만 재시작하면 네이티브 코드가 설치되지 않습니다.

### tvOS 설정 {#tvos-configuration}

<span class="rp-badge rp-badge--warning">미배포</span>

React Native 자체는 tvOS를 지원하지 않습니다. 앱의 `package.json`에서 [`react-native-tvos`](https://github.com/react-native-tvos/react-native-tvos)로 바꾸세요. 이 라이브러리는 `0.89.0-0`에서 확인했습니다.

```json
{
  "dependencies": {
    "react-native": "npm:react-native-tvos@0.89.0-0"
  }
}
```

1. Xcode 프로젝트에서 `TVOS_DEPLOYMENT_TARGET`과 `IPHONEOS_DEPLOYMENT_TARGET`을 모두 16.0 이상으로 설정하세요. `react-native spm`은 tvOS 앱에서도 iOS 값을 읽습니다.
2. `react-native-tvos`의 빌드된 tvOS 파일을 `react-native spm`의 캐시에 넣으세요. `react-native-tvos` 0.89.0-0에서 이 명령은 파일을 React Native의 Maven 그룹에서 찾다가 404 오류로 멈춥니다. [`spm-artifacts.sh`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/.github/fixtures/tvos/spm-artifacts.sh)를 앱 디렉터리에 복사하고 `bash spm-artifacts.sh`를 실행하세요. debug와 release 파일을 내려받습니다.
3. iOS와 같은 방법으로 Swift 패키지를 설정하고 tvOS용으로 앱을 빌드하세요.

NitroUI는 tvOS를 지원하지 않으므로 `@nitro-device-info/nitro-ui`는 tvOS에서 동작하지 않습니다. tvOS에 값이 없는 API는 [플랫폼 지원](/ko/api/platform-support)에서 확인하세요.

### iOS privacy info manifest {#ios-privacy-manifest}

Swift 패키지는 `ios/PrivacyInfo.xcprivacy`를 `NitroDeviceInfo` 타깃의 리소스로 제공합니다. Xcode는 패키지를 빌드할 때 이 타깃의 리소스 번들을 앱에 복사합니다. 개인정보 보호 전용 config plugin 옵션을 켜거나 앱 타깃에 직접 복사할 필요는 없습니다.

privacy info manifest는 [Expo Device](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-device/ios/ExpoDevice.podspec#L23)와 같은 리소스 번들 방식으로 포함하며 이 라이브러리가 사용하는 API에 맞춰 `approved reason`(Apple이 허용한 API 사용 목적)을 선언했습니다.

| API 범주 | 라이브러리 API | 선언한 approved reason |
| --- | --- | --- |
| 파일 타임스탬프 | `getFirstInstallTime()`과 `getLastUpdateTime()`은 앱 컨테이너 안의 메타데이터를 읽습니다. `firstInstallTimeSync`는 처음 접근할 때 메타데이터를 읽고 이후 캐시를 반환합니다. `lastUpdateTimeSync`는 iOS에서 `undefined`를 반환합니다. | `C617.1`. [Expo Application](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-application/ios/PrivacyInfo.xcprivacy)도 사용합니다. |
| 디스크 공간 | `totalDiskCapacity`, `getFreeDiskStorage()` 및 레거시 API | `E174.1`, `85F4.1`. [Expo FileSystem](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-file-system/ios/PrivacyInfo.xcprivacy)도 사용합니다. |
| 시스템 부팅 시각 | `getUptime()`은 앱 이벤트 사이의 경과 시간이나 타이머에, `startupTime`은 앱 이벤트의 uptime을 절대 타임스탬프로 변환하는 데 사용합니다. | `35F9.1`: 경과 시간·타이머. `8FFB.1`: 앱 이벤트 타임스탬프. |

각 `approved reason`에는 [Apple이 정한 사용 제한](https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api)이 적용됩니다. 디스크 공간 데이터는 사용자에게 저장 공간을 보여 주거나 저장 공간에 따라 앱을 동작시키는 데 사용하며, 기기 밖으로 전송하는 데 제한이 있습니다.

iOS에서 `getUptime()`과 `startupTime`은 표에 적힌 앱 이벤트 시간 측정 목적으로만 사용해야 합니다. 원시 기기 가동 시간과 부팅 타임스탬프를 일반 기기 정보로 표시·수집하거나 기기 밖으로 전송하거나 핑거프린팅에 사용하면 안 됩니다. `35F9.1`에서는 앱 내 이벤트 사이의 경과 시간만 기기 밖으로 전송할 수 있습니다. `8FFB.1`에서는 앱 내 이벤트를 변환한 절대 타임스탬프만 기기 밖으로 전송할 수 있습니다. [시간 측정 API 예제](../api/system.md#getuptime-number)를 참고하세요. Expo Device도 `35F9.1`을 선언하지만, 이 선언이 더 넓은 용도를 허용하지는 않습니다.

라이브러리 자체는 데이터 수집이나 추적을 선언하지 않습니다. 앱의 데이터 수집·추적과 다른 SDK에 필요한 선언은 앱에서 관리해야 합니다. 이 API를 기기 핑거프린팅에 사용하지 마세요.

iOS 앱을 빌드하거나 아카이브한 뒤 라이브러리의 `PrivacyInfo.xcprivacy`가 앱에 포함됐는지 확인하세요. 예를 들어 `find <YourApp>.app -path '*NitroDeviceInfo*' -name PrivacyInfo.xcprivacy`를 실행합니다. 기존 앱 수준의 privacy info manifest는 그대로 둘 수 있습니다.

### Android 설정 {#android-configuration}

**React Native 0.89:** [2.x 안내](/ko/guide/v2#react-native-089-on-android)의 임시 C++ 플래그를 `android/build.gradle`에 추가하세요. 없으면 `react-native-nitro-modules`가 빌드되지 않습니다.

Android 앱을 다시 빌드하면 Gradle의 autolinking으로 라이브러리를 등록합니다. 권한이 필요한 API에는 추가 설정이 필요할 수 있습니다. [Expo 설정](/ko/guide/expo-setup)을 참고하세요.

### Expo 앱 {#expo-apps}

개발 빌드 또는 EAS Build를 사용하세요. Expo Go에는 이 네이티브 모듈이 없습니다. 설치, 네이티브 설정, 재빌드 절차는 [Expo 설정](/ko/guide/expo-setup)을 따르세요.

## 코딩 에이전트 {#coding-agents}

2.0.0-next.8 다음 버전부터 `check` 명령과 설치한 버전에 맞는 [스킬](https://agentskills.io)이 들어 있습니다. 라이브러리를 쓸 때와 쓰지 말아야 할 때, 자주 하는 실수, 옮기는 방법을 담았습니다. 에이전트는 `node_modules` 안을 찾아보지 않으므로 프로젝트에 연결하세요.

```sh
npx skills sync
```

모든 의존 패키지의 스킬을 `.agents/skills`에 연결합니다. 쓰기 전에 내용을 확인하세요. 패키지를 추가하면 다시 실행하세요.

## 설치 확인 {#verify-installation}

앱에 다음 코드를 추가하세요.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

console.log('Device ID:', DeviceInfoModule.deviceId);
console.log('Brand:', DeviceInfoModule.brand);
console.log('System Version:', DeviceInfoModule.systemVersion);
```

콘솔에 기기 정보가 출력되면 설치가 완료된 것입니다.

## 다음 단계 {#next-steps}

앱에서 API를 사용하는 방법은 [빠른 시작](/ko/guide/quick-start)에서 확인하세요.

- [API 레퍼런스](/ko/api/): 사용 가능한 전체 API
- [예제](/ko/examples/basic-usage): 자주 쓰는 활용 방법
- [마이그레이션 가이드](/ko/api/migration): `react-native-device-info`에서 전환하는 방법
