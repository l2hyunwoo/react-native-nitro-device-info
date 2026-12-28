---
translationOf: api/index.md
sourceCommit: db826ad4836671c87ab00e38c3e3c941cc3b414f
---

# API 레퍼런스 개요 {#api-reference-overview}

예제를 복사하기 전에 패키지 루트와 `/compat` 중 어떤 API를 사용할지 선택하세요. 두 API는 이름과 반환 타입이 다릅니다.

## 어떤 API를 import해야 하나요? {#entry-points}

| import | 용도 | 예시 |
| --- | --- | --- |
| `@nitro-device-info/react-native`의 `{ DeviceInfoModule }` | 네이티브 속성과 메서드 | `DeviceInfoModule.model` |
| `@nitro-device-info/react-native/compat`의 `DeviceInfo` | `react-native-device-info` 15.x 형식의 함수 | `DeviceInfo.getModel()` |
| `@nitro-device-info/react-native/compat/expo`의 `* as Device` | `expo-device`, `expo-application`과 같은 이름과 타입 | `Device.modelName` |
| `@nitro-device-info/react-native`의 `{ useBatteryLevel }` | 값을 반환하는 React 훅 | `number \| null` |
| `@nitro-device-info/react-native/compat`의 `{ useIsHeadphonesConnected }` | 호환 훅 결과 | `{ loading, result }` |
| `@nitro-device-integrity/react-native`의 `{ DeviceIntegrityModule }` | 백엔드에서 검증하는 device attestation | [device attestation](/ko/api/device-attestation) 참고 |

루트의 `DeviceInfo`는 TypeScript 타입이며 런타임에 사용하는 기본 객체가 아닙니다. 호환성 주의 사항은 [마이그레이션](/ko/api/migration)을 참고하세요.

## 지원 여부 배지 {#availability-badges}

각 API 섹션에는 최초 도입 버전과 현재 플랫폼 동작을 표시합니다. 속성을 묶어 설명하는 표에는 각 행에 배지를 표시합니다.

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

- **v…부터(Since)**: 이 멤버 이름과 속성·메서드 형태를 처음 배포한 버전입니다. 이전 릴리스는 반환 타입이나 동작이 다를 수 있습니다. 모든 플랫폼이 같은 릴리스에서 기능을 구현했다는 뜻은 아닙니다.
- **iOS / Android**: 동작하는 네이티브 구현을 뜻합니다. 숫자는 패키지 버전이 아닌 최소 OS 버전입니다. 플랫폼 배지 안의 별도 `v…부터(since v…)`는 실제 구현을 나중에 도입한 버전입니다. 현재 핵심 패키지는 iOS 16.0 이상과 Android API 24 이상이 필요합니다. 의존성에 따라 더 높은 최소 버전이 필요할 수 있습니다.
- **tvOS와 Mac Catalyst**: 배지를 표시하지 않습니다. fallback 값을 반환하는 API는 [플랫폼 지원](/ko/api/platform-support)에서 확인하세요.
- **제한적 지원(Limited)**: 추정값, 제한된 구현, 브라우저 API 의존성을 뜻합니다. 사용 전에 해당 섹션의 제한을 읽으세요.
- **fallback**: 지원하지 않는 작업에서 고정 기본값을 반환합니다. **reject**는 해당 플랫폼에서 메서드의 Promise가 reject된다는 뜻입니다.
- **미배포(Unreleased)**: `main`에는 있지만 npm에 배포하지 않은 구현입니다. 버전 번호가 아닙니다.

웹용 entry point와 fallback 값은 **v1.8.0**부터 사용할 수 있습니다. `웹: 제한적 지원` 배지는 브라우저에서 값을 읽는다는 뜻입니다. 브라우저 권한, API 지원 여부, SSR에 따라 fallback 값을 반환할 수 있습니다. fallback 값이 네이티브 기능을 제공하지는 않습니다.

iOS의 카메라 감지와 기기 인증 구현은 v1.9.0부터 사용할 수 있습니다. v1.8.3까지의 핵심 패키지 릴리스에도 이름은 있지만 iOS에서는 상수를 반환합니다.

### 버전 근거 {#version-evidence}

도입 버전은 [배포된 npm 버전과 `gitHead` 값](https://registry.npmjs.org/react-native-nitro-device-info)을 대조했습니다. 다음 소스 스냅샷에서 멤버 선언을 확인할 수 있습니다.

| 배포 버전 | 소스 |
| --- | --- |
| v0.1.0 | [초기 인터페이스](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/0.1.0/src/DeviceInfo.nitro.ts) |
| v1.1.0 | [확장 인터페이스](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.1.0/src/DeviceInfo.nitro.ts) |
| v1.2.0 | [속성 기반 인터페이스](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.2.0/src/DeviceInfo.nitro.ts) |
| v1.2.1 | [키 저장소와 Liquid Glass 선언](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.2.1/src/DeviceInfo.nitro.ts) |
| v1.3.0 | [런타임 getter 인터페이스](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.3.0/src/DeviceInfo.nitro.ts) |
| v1.4.0 | [React 훅 export](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.4.0/src/hooks/index.ts) |
| v1.4.2 | [로컬 무결성과 Expo Device 대응 선언](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.4.2/src/DeviceInfo.nitro.ts) |
| v1.5.0 | [통신사와 빌드 필드 선언](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.5.0/packages/react-native-nitro-device-info/src/DeviceInfo.nitro.ts) |
| v1.8.0 | [동작하는 iOS 비동기 래퍼](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026)와 [웹용 entry point](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.8.0/packages/react-native-nitro-device-info/src/index.web.ts) |

## 작업별 네이티브 API {#native-api-by-task}

다음 멤버는 `DeviceInfoModule`에 속합니다. 괄호가 있으면 메서드, 없으면 속성입니다.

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

나머지 멤버는 [전체 DeviceInfo 레퍼런스](/ko/api/device-info)를 참고하세요.

## 속성·메서드·훅은 어떻게 사용하나요? {#call-and-return-contracts}

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

const model: string = DeviceInfoModule.model;
const battery: number | undefined = DeviceInfoModule.getBatteryLevel();

async function readIpAddress(): Promise<string | undefined> {
  return await DeviceInfoModule.getIpAddress();
}
```

- **속성**: 괄호 없이 읽습니다. 속성도 OS를 조회할 수 있습니다. `readonly`가 상수라는 뜻은 아닙니다.
- **동기 메서드**: 직접 호출합니다. 동기 실행이 고정 지연 시간을 보장하지는 않습니다.
- **Promise 메서드**: 비동기 함수에서 await로 결과를 기다리고 실패할 수 있는 API의 reject를 처리하세요.
- **React 훅**: React 컴포넌트 또는 커스텀 훅 안에서 호출하세요. 초기값과 갱신 시점은 [훅 API](/ko/api/hooks)를 참고하세요.

메모리와 저장 공간 단위는 바이트입니다. 배터리와 밝기는 조회할 수 있을 때 `0`~`1`의 비율입니다. 예를 들어 배터리 잔량을 읽을 수 없으면 `getBatteryLevel()`은 `undefined`, `useBatteryLevel()`은 `null`을 반환합니다.

## 플랫폼과 보안 제한 {#platform-and-security-limits}

지원하지 않는 API는 `undefined`, `false`, 빈 배열을 반환하거나 reject됩니다. `false`는 플랫폼에 구현이 없다는 뜻일 수도 있습니다. 개별 API와 [웹 지원 가이드](/ko/guide/web-support)를 확인하세요.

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

이 패키지의 [로컬 기기 무결성 검사](/ko/api/device-integrity)는 특정 징후로 판단하는 검사이며 우회할 수 있습니다. [device attestation](/ko/api/device-attestation)은 별도 `@nitro-device-integrity/react-native` 패키지와 백엔드 검증이 필요합니다.

## 타입과 소스 {#types-and-source}

`DeviceInfo`, `PowerState`, `BatteryState`, `DeviceType`, `NavigationMode`, `InstallEnvironment`는 `import type`으로 import하세요. [타입 정의](/ko/api/types)를 참고하세요.

현재 웹사이트는 레포지터리의 `main` 브랜치를 기준으로 작성합니다. 이전 릴리스를 설치했다면 해당 릴리스의 선언을 확인하세요. API 시그니처의 원본은 [`DeviceInfo.nitro.ts`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/src/DeviceInfo.nitro.ts)이며 네이티브 구현이 플랫폼 동작을 정의합니다.
