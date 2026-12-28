---
translationOf: api/index.md
sourceCommit: db826ad4836671c87ab00e38c3e3c941cc3b414f
---

# API 레퍼런스 개요 {#api-reference-overview}

필요한 값을 읽는 API를 찾고, 기기에 그 값이 없을 때 무엇이 돌아오는지 확인합니다.

## 어떤 API를 import해야 하나요? {#entry-points}

import할 경로를 먼저 고르세요. 기본 API와 호환 API(`/compat`), Expo용 API(`/compat/expo`)는 이름과 반환 타입이 달라서 한쪽 예제를 다른 쪽에 그대로 쓸 수 없습니다.

| import | 쓰는 곳 | 예시 |
| --- | --- | --- |
| `@nitro-device-info/react-native`의 `{ DeviceInfoModule }` | 새로 쓰는 코드. 네이티브 속성과 메서드로 값을 읽습니다 | `DeviceInfoModule.model` |
| `@nitro-device-info/react-native`의 `{ useBatteryLevel }` | 바뀌는 값을 따라가는 React 컴포넌트 | `number \| null` |
| `@nitro-device-info/react-native/compat`의 `DeviceInfo` | `react-native-device-info` 15.x에 맞춰 쓴 코드 | `DeviceInfo.getModel()` |
| `@nitro-device-info/react-native/compat`의 `{ useIsHeadphonesConnected }` | `react-native-device-info`와 같은 결과를 주는 훅 | `{ loading, result }` |
| `@nitro-device-info/react-native/compat/expo`의 `* as Device` | `expo-device`와 `expo-application`에 맞춰 쓴 코드 | `Device.modelName` |
| `@nitro-device-integrity/react-native`의 `{ DeviceIntegrityModule }` | 서버에서 검증하는 기기 증명(device attestation) | [기기 증명](/ko/api/device-attestation) 참고 |

NitroUI 앱에서는 `DeviceInfoModule`과 훅을 `@nitro-device-info/nitro-ui`에서 import하세요. 이름과 결과는 표의 첫 두 행과 같습니다. 이 패키지에는 `/compat` 진입점이 없고, 웹과 tvOS에서는 동작하지 않습니다. [NitroUI](/ko/guide/v2#nitroui)를 참고하세요.

기본 경로에서 import한 `DeviceInfo`는 TypeScript 타입이라 값을 읽을 수 없습니다. 값은 `DeviceInfoModule`로 읽으세요. 다른 라이브러리를 쓰고 있었다면 [옮기기 안내](/ko/api/migration)부터 보세요.

## 작업별 네이티브 API {#native-api-by-task}

모두 `DeviceInfoModule`에서 읽습니다. 이름에 괄호가 있으면 메서드이고, 없으면 속성입니다.

| 작업 | 주요 멤버 | 레퍼런스 |
| --- | --- | --- |
| 모델과 OS 확인 | `deviceId`, `model`, `systemVersion`, `deviceType` | [기본 기기 정보](/ko/api/device#core-device-information-9-apis) |
| 식별자 읽기 | `uniqueId`, `manufacturer`, `deviceName` | [기본 기기 정보](/ko/api/device#core-device-information-9-apis) |
| 하드웨어 확인 | `isTablet`, `isEmulator`, `isiOSAppOnMac`, `isCameraPresent`, `isPinOrFingerprintSet` | [기기 기능](/ko/api/device#device-capabilities-10-apis) |
| 폴더블 지원 | `getFoldPosture()`, `getIsTabletSized()` | [기기 기능](/ko/api/device#device-capabilities-10-apis) |
| 디스플레이 정보 읽기 | `getHasNotch()`, `getHasDynamicIsland()`, `getIsLandscape()`, `getBrightness()`, `getRefreshRate()` | [디스플레이와 화면](/ko/api/device#display--screen-9-apis) |
| 메모리와 저장 공간 읽기 | `totalMemory`, `getUsedMemory()`, `totalDiskCapacity`, `getFreeDiskStorage()` | [시스템 리소스](/ko/api/system#system-resources-10-apis) |
| 발열과 여유 메모리 확인 | `getThermalState()`, `getThermalHeadroom()`, `getAvailableMemory()` | [시스템 리소스](/ko/api/system#system-resources-10-apis) |
| 배터리 상태 읽기 | `getBatteryLevel()`, `getPowerState()`, `getChargingState()` | [배터리와 전원](/ko/api/system#battery--power-6-apis) |
| 앱 메타데이터 읽기 | `version`, `buildNumber`, `bundleId`, `getFirstInstallTime()` | [앱 메타데이터](/ko/api/application#application-metadata-9-apis) |
| 네트워크 정보 읽기 | `getIpAddress()`, `getIpAddressSync()`, `getMacAddress()` | [네트워크](/ko/api/connectivity#network-7-apis) |
| 통신사 정보 읽기 | `getCarrier()`, `getCarrierSync()`, `mobileCountryCode` | [통신사 정보](/ko/api/connectivity#carrier-information-7-apis) |
| 오디오 출력 확인 | `isHeadphonesConnected()`, `getIsWiredHeadphonesConnected()` | [오디오 기기](/ko/api/connectivity#audio-accessories-4-apis) |
| 위치 서비스 확인 | `isLocationEnabled()`, `getIsLocationEnabled()`, `getAvailableLocationProviders()` | [위치 서비스](/ko/api/connectivity#location-services-3-apis) |
| Android 기능 확인 | `apiLevel`, `getHasGms()`, `hasSystemFeature(feature)`, `socModel`, `mediaPerformanceClass` | [Android 플랫폼](/ko/api/platform-specific#android-platform-20-apis) |
| Apple DeviceCheck 요청 또는 Keychain에 ID 기록 | `getDeviceToken()`, `syncUniqueId()` | [iOS 플랫폼](/ko/api/platform-specific#ios-platform-2-apis) |
| 설치 정보 읽기 | `installerPackageName`, `getInstallEnvironment()`, `getInstallReferrer()`, `isSideLoadingEnabled()` | [설치와 배포](/ko/api/application#installation--distribution-4-apis) |

표에는 대표적인 것만 적었습니다. 전체 목록은 연결된 쪽에 있습니다. 값이 바뀔 때 코드를 실행하려면 [이벤트 리스너](/ko/api/events)를 보세요.

## 속성·메서드·훅은 어떻게 사용하나요? {#call-and-return-contracts}

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

const model: string = DeviceInfoModule.model;
const battery: number | undefined = DeviceInfoModule.getBatteryLevel();

async function readIpAddress(): Promise<string | undefined> {
  return await DeviceInfoModule.getIpAddress();
}
```

- **속성**: 괄호 없이 읽습니다. 사용자가 기기 이름을 바꾼 경우처럼 읽을 때마다 값이 달라질 수 있습니다. `readonly`는 값을 대입할 수 없다는 뜻일 뿐입니다.
- **동기 메서드**: `await` 없이 호출합니다. OS에 값을 물어보는 메서드도 있어서 속성을 읽을 때보다 오래 걸릴 수 있습니다.
- **Promise 메서드**: 비동기 함수에서 `await`로 결과를 기다립니다. `getDeviceToken()`은 거부될 수 있으니 오류를 처리하세요.
- **React 훅**: React 컴포넌트나 직접 만든 훅 안에서 호출합니다. 처음 렌더링할 때는 아직 값이 없습니다. [훅 API](/ko/api/hooks)를 참고하세요.

메모리와 저장 공간의 단위는 바이트입니다. 배터리 잔량과 밝기는 `0`부터 `1` 사이의 수입니다.

### 대체 값 {#fallback-values}

플랫폼이나 기기에 값이 없으면 API는 예외를 던지지 않고 대체 값을 반환합니다. `getDeviceToken()`만 예외로, Promise가 거부됩니다.

| 반환 타입 | 주로 쓰는 대체 값 |
| --- | --- |
| `string \| undefined`처럼 `undefined`가 있는 타입 | `undefined` |
| `boolean` | `false` |
| `string`, 그리고 `BatteryState` 같은 타입 | `"unknown"` |
| `number` | `-1`. 웹의 `totalMemory`, `getUptime()`, `startupTime`만 해당 |
| 배열 | `[]` |

값이 없을 수 있는 API는 대부분 타입에 `undefined`가 있어서 어디에서 처리해야 하는지 TypeScript가 알려 줍니다. 1.x에서는 `"unknown"`이나 `-1` 같은 값을 반환했습니다. `false`는 플랫폼이 답을 알 수 없다는 뜻일 수도 있습니다. 어떤 값이 돌아오는지는 각 API 설명에 적었습니다. 훅은 getter와 다를 수 있습니다. 배터리 잔량을 읽을 수 없으면 `getBatteryLevel()`은 `undefined`를, `useBatteryLevel()`은 `null`을 반환합니다.

## 지원 여부 배지 {#availability-badges}

각 API 아래의 배지는 어느 플랫폼에서, 어느 버전부터 동작하는지 알려 줍니다. 표에서는 행마다 배지가 있습니다.

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

| 배지 | 뜻 |
| --- | --- |
| **v…부터** | 이 API가 지금과 같은 형태(속성 또는 메서드)로 npm에 처음 배포된 1.x 버전입니다. 그보다 오래된 버전에서는 반환 타입이 다르거나 동작하는 플랫폼이 적을 수 있습니다. |
| **iOS / Android** | 적힌 OS 버전부터 동작합니다. 숫자는 패키지 버전이 아니라 OS 버전입니다. 이 배지 안에 `(v…부터)`가 있으면 그 플랫폼에서는 나중 버전부터 제대로 동작한다는 뜻입니다. |
| **제한적 지원** | 추정한 값이거나 일부 브라우저만 주는 값처럼 제한이 있습니다. 결과를 쓰기 전에 설명을 읽으세요. |
| **대체 값** | 지원하지 않습니다. [대체 값](#fallback-values)을 반환합니다. |
| **거부됨** | 지원하지 않습니다. Promise가 거부됩니다. |

- 이 패키지에는 iOS 16.0 이상과 Android API 24 이상이 필요합니다. 사용하는 React Native나 Nitro 버전에 따라 더 높은 버전이 필요할 수 있습니다.
- **tvOS와 Mac Catalyst**는 배지로 표시하지 않습니다. 대체 값을 반환하는 API는 [플랫폼 지원](/ko/api/platform-support)에서 확인하세요.
- **웹**은 `@nitro-device-info/react-native`에서 지원합니다. `웹: 제한적 지원`은 브라우저가 주는 값이라는 뜻입니다. 브라우저에 그 API가 없거나 브라우저가 막았을 때, 그리고 서버에서 렌더링할 때는 대체 값이 돌아옵니다.

### 버전별 변경 {#version-evidence}

2.x 사전 배포 버전마다 무엇이 추가됐는지는 [변경 기록](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/packages/react-native/CHANGELOG.md)에서 확인하세요. 1.x와 다른 점은 [바뀐 값](/ko/guide/v2#values-that-changed)에 있습니다.

## 플랫폼과 보안 제한 {#platform-and-security-limits}

같은 묶음의 API라도 지원하는 플랫폼이 다르니 API마다 배지를 확인하세요. 브라우저에서 동작하는 방식은 [웹 지원 가이드](/ko/guide/web-support)에 있습니다.

이 패키지의 [로컬 기기 무결성 검사](/ko/api/device-integrity)는 특정 징후로 판단하는 검사이며 우회할 수 있습니다. [기기 증명](/ko/api/device-attestation)은 별도 `@nitro-device-integrity/react-native` 패키지와 백엔드 검증이 필요합니다.

### Google Play 데이터 보안 양식 {#data-safety}

[데이터 보안 양식](https://support.google.com/googleplay/android-developer/answer/10787469)은 권한이 아니라 데이터를 묻습니다. 앱이나 앱에 포함된 SDK가 값을 기기 밖으로 보내거나 다른 앱과 공유하면 신고하세요. 신고 책임은 앱 개발자에게 있으며, 아래 표는 확인을 시작하는 기준입니다.

| API | 확인할 데이터 유형 |
| --- | --- |
| `getMacAddress()`, `androidId`, `uniqueId`, `serialNumber` | 기기 또는 기타 ID |
| `getIpAddress()` | 위치를 추정하는 데 쓰면 대략적인 위치 |
| 배터리, 메모리, 저장 공간 값 | 성능 측정에 쓰면 진단 |
| `getInstallReferrer()`, 통신사 값 | 양식의 목록에 없습니다. 용도에 따라 판단하세요 |

### 이 패키지에 없는 기능 {#not-included}

| 필요한 기능 | 사용할 것 |
| --- | --- |
| 서버에서 검증할 수 있는 루팅·탈옥·모의 위치 검사 | [`@nitro-device-integrity/react-native`](/ko/api/device-attestation) |
| 네트워크 종류와 연결 변화 | `@react-native-community/netinfo` |
| 시간대와 자동 시간 설정 | `react-native-localize` |
| 디스플레이 컷아웃의 위치와 크기 | `react-native-safe-area-context`(safe area inset) |
| 전화번호 | 사용자에게 입력받으세요 |

## 타입과 소스 {#types-and-source}

`DeviceInfo`, `PowerState`, `DeviceType` 같은 타입은 `import type`으로 가져옵니다. 전체 목록은 [타입 정의](/ko/api/types)에 있습니다.

이 사이트는 npm에 배포된 버전을 설명합니다. 더 오래된 버전을 설치했다면 `node_modules`에 있는 타입 선언을 확인하세요. 모든 시그니처는 [`DeviceInfo.nitro.ts`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/packages/core/src/DeviceInfo.nitro.ts)에 있습니다.
