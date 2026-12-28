---
description: "루트 API와 /compat API 가운데 고르고, 지원 배지의 뜻을 확인합니다."
translationOf: api/index.md
sourceCommit: 2510f83b2ba9a2273320cc921befa8036fa3f6a3
---

# API 레퍼런스 개요 {#api-reference-overview}

필요한 값을 읽는 API를 찾고, 기기에 그 값이 없을 때 무엇이 돌아오는지 확인합니다.

## 어떤 API를 import해야 하나요? {#entry-points}

import할 경로를 먼저 고르세요. 기본 API와 호환 API(`/compat`), Expo용 API(`/compat/expo`)는 이름과 반환 타입이 달라서 한쪽 예제를 다른 쪽에 그대로 쓸 수 없습니다.

| import | 쓰는 곳 | 예시 |
| --- | --- | --- |
| `react-native-nitro-device-info`의 `{ DeviceInfoModule }` | 새로 쓰는 코드. 네이티브 속성과 메서드로 값을 읽습니다 | `DeviceInfoModule.model` |
| `react-native-nitro-device-info`의 `{ useBatteryLevel }` | 바뀌는 값을 따라가는 React 컴포넌트 | `number \| null` |
| `react-native-nitro-device-info/compat`의 `DeviceInfo` | `react-native-device-info` 15.x에 맞춰 쓴 코드 | `DeviceInfo.getModel()` |
| `react-native-nitro-device-info/compat`의 `{ useIsHeadphonesConnected }` | `react-native-device-info`와 같은 결과를 주는 훅 | `{ loading, result }` |
| `react-native-nitro-device-info/compat/expo`의 `* as Device` | `expo-device`와 `expo-application`에 맞춰 쓴 코드 | `Device.modelName` |
| `react-native-nitro-device-integrity`의 `{ DeviceIntegrityModule }` | 서버에서 검증하는 기기 증명(device attestation) | [기기 증명](/ko/api/device-attestation) 참고 |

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
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const model: string = DeviceInfoModule.model;
const battery: number = DeviceInfoModule.getBatteryLevel();

async function readIpAddress(): Promise<string> {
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

| 타입 | 주로 쓰는 대체 값 |
| --- | --- |
| `string` | `"unknown"` 또는 `""`. iOS와 웹의 MAC 주소는 항상 `"02:00:00:00:00:00"` |
| `number` | `-1`. 저장 공간, 사용 중인 메모리, 설치 시각은 iOS에서 `0` |
| `boolean` | `false`. `carrierAllowsVOIP`는 iOS와 Android에서 `true` |
| 배열 | `[]` |

결과를 화면에 보여 주거나 저장하기 전에 대체 값인지 확인하세요. `false`는 플랫폼이 답을 알 수 없다는 뜻일 수도 있습니다. 어떤 값이 돌아오는지는 각 API 설명에 적었습니다. 훅은 getter와 다를 수 있습니다. 배터리 잔량을 읽을 수 없으면 `getBatteryLevel()`은 `-1`을, `useBatteryLevel()`은 `null`을 반환합니다.

## 지원 여부 배지 {#availability-badges}

각 API 아래의 배지는 어느 플랫폼에서, 어느 버전부터 동작하는지 알려 줍니다. 표에서는 행마다 배지가 있습니다.

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

| 배지 | 뜻 |
| --- | --- |
| **v…부터** | 이 API가 지금과 같은 형태(속성 또는 메서드)로 npm에 처음 배포된 버전입니다. 그보다 오래된 버전에서는 반환 타입이 다르거나 동작하는 플랫폼이 적을 수 있습니다. |
| **iOS / Android** | 적힌 OS 버전부터 동작합니다. 숫자는 패키지 버전이 아니라 OS 버전입니다. 이 배지 안에 `(v…부터)`가 있으면 그 플랫폼에서는 나중 버전부터 제대로 동작한다는 뜻입니다. |
| **제한적 지원** | 추정한 값이거나 일부 브라우저만 주는 값처럼 제한이 있습니다. 결과를 쓰기 전에 설명을 읽으세요. |
| **대체 값** | 지원하지 않습니다. [대체 값](#fallback-values)을 반환합니다. |
| **거부됨** | 지원하지 않습니다. Promise가 거부됩니다. |

- 이 패키지에는 iOS 15.1 이상과 Android API 24 이상이 필요합니다. 사용하는 React Native나 Nitro 버전에 따라 더 높은 버전이 필요할 수 있습니다.
- **tvOS와 Mac Catalyst**는 배지로 표시하지 않습니다. 대체 값을 반환하는 API는 [플랫폼 지원](/ko/api/platform-support)에서 확인하세요.
- **웹**은 v1.8.0부터 지원합니다. `웹: 제한적 지원`은 브라우저가 주는 값이라는 뜻입니다. 브라우저에 그 API가 없거나 브라우저가 막았을 때, 그리고 서버에서 렌더링할 때는 대체 값이 돌아옵니다.

### 버전별 변경 {#version-evidence}

버전마다 무엇이 추가됐는지는 [변경 기록](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/CHANGELOG.md)에서 확인하세요.

## 플랫폼과 보안 제한 {#platform-and-security-limits}

같은 묶음의 API라도 지원하는 플랫폼이 다르니 API마다 배지를 확인하세요. 브라우저에서 동작하는 방식은 [웹 지원 가이드](/ko/guide/web-support)에 있습니다.

이 패키지의 [로컬 기기 무결성 검사](/ko/api/device-integrity)는 특정 징후로 판단하는 검사이며 우회할 수 있습니다. [기기 증명](/ko/api/device-attestation)은 별도 `react-native-nitro-device-integrity` 패키지와 백엔드 검증이 필요합니다.

## 타입과 소스 {#types-and-source}

`DeviceInfo`, `PowerState`, `DeviceType` 같은 타입은 `import type`으로 가져옵니다. 전체 목록은 [타입 정의](/ko/api/types)에 있습니다.

이 사이트는 npm에 배포된 버전을 설명합니다. 더 오래된 버전을 설치했다면 `node_modules`에 있는 타입 선언을 확인하세요. 모든 시그니처는 [`DeviceInfo.nitro.ts`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/src/DeviceInfo.nitro.ts)에 있습니다.
