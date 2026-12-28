---
description: "Nitro Device Info 1.x와 2.x에서 모두 동작하는 코드를 쓰고, 2.x에서 바뀌는 점을 확인합니다."
---

# 2.x 준비하기

2.x는 별도 패키지인 `@nitro-device-info/react-native`이며 지금은 사전 배포 버전입니다. 1.x의 값과 타입은 그대로이므로 지금 바꿔야 하는 것은 없습니다. 미리 준비하고 싶다면 아래에서 바뀌는 값을 확인하고 두 버전에서 모두 맞는 코드를 쓰세요.

## 바뀌는 점

1.x는 값이 없을 때 `"unknown"`이나 `-1` 같은 대체 값을 반환합니다. 2.x는 `undefined`를 반환하므로 처리해야 할 곳을 TypeScript가 알려 줍니다. 실제 값은 같습니다.

| 묶음 | API | 1.x에서 값이 없을 때 | 2.x |
| --- | --- | --- | --- |
| Android 빌드·앱 문자열 | `serialNumber`, `androidId`, `securityPatch`, `codename`, `incremental`, `board`, `bootloader`, `device`, `display`, `fingerprint`, `hardware`, `host`, `product`, `tags`, `type`, `radioVersion`, `socManufacturer`, `socModel`, `getInstallReferrer`, `baseOs` | `"unknown"` 또는 `""` | `undefined` |
| 식별자와 이름 | `uniqueId`, `syncUniqueId`, `deviceName`, `installerPackageName`, `getUserAgent`, `getWebViewVersion`, `buildId` | `"unknown"` 또는 `""` | `undefined` |
| 네트워크 | `getIpAddress`, `getIpAddressSync`, `getMacAddress`, `getMacAddressSync` | `"unknown"`, `""`, `"02:00:00:00:00:00"` | `undefined` |
| 통신사 | `getCarrier`, `getCarrierSync`, `carrierIsoCountryCode`, `mobileCountryCode`, `mobileNetworkCode`, `mobileNetworkOperator` | `"unknown"` 또는 `""`, iOS에서는 `"--"`나 `"65535"` | `undefined` |
| 숫자 | `apiLevel`, `apiLevelFull`, `lastUpdateTimeSync`, `getBrightness`, `getBatteryLevel`, `getPowerState`, `deviceYearClass`, `maxMemory`, `getAvailableMemory`, `getThermalHeadroom`, `getRefreshRate`, `getMaxRefreshRate`, `getBatteryCycleCount`, `mediaPerformanceClass` | `-1` (`getPowerState`는 `batteryLevel`) | `undefined` |
| 저장 공간·메모리·설치 시각 | `totalDiskCapacity`, `totalDiskCapacityOld`, `getFreeDiskStorage`, `getFreeDiskStorageOld`, `getUsedMemory`, `getFirstInstallTime`, `firstInstallTimeSync`, `getLastUpdateTime` | `-1`, iOS에서는 `0` | `undefined` |
| iOS에서 알 수 없는 값 | `previewSdkInt`, `getIsAirplaneMode`, `getIsDeveloperOptionsEnabled` | `0`, `false` | iOS에서 `undefined` |
| Android에서 알 수 없는 값 | `carrierAllowsVOIP`, `getHasNotch` | `true`, `false` | Android에서 `undefined`, `carrierAllowsVOIP`은 통신사가 없는 iOS에서도 `undefined` |
| Android 모델 | `model`, `deviceId` | `Build.DEVICE`, `Build.MODEL` | `Build.MODEL`, `Build.BOARD` |
| Windows | `isMouseConnected`, `isKeyboardConnected`, `hostNames`, `isTabletMode` | `false`, `[]` | 제거 |

`compat`과 `compat/expo`는 2.x에서도 1.x와 같은 값을 반환합니다. `compat`의 통신사 함수만 다릅니다.

- iOS가 `"--"`를 주면 `"unknown"`을 반환합니다.
- 전화 기능이 없는 Android 기기에서 `getCarrierSync()`는 `""`를 반환합니다.

패키지 루트의 훅은 두 개가 바뀝니다.

- `useBrightness`는 Android에서 `-1` 대신 `null`을 반환합니다.
- `usePowerState`의 `batteryLevel`은 읽을 수 없을 때 `-1` 대신 `undefined`입니다.

## 두 버전에서 모두 맞는 코드 {#write-code-that-works-in-both}

```ts
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const androidId = DeviceInfoModule.androidId;
if (androidId && androidId !== 'unknown') {
  // 실제 값
}

const battery = DeviceInfoModule.getBatteryLevel();
if (battery != null && battery >= 0) {
  // 실제 값
}
```

Android에서는 2.x의 `model` 값이 지금과 다릅니다. 지금의 `model` 값이 필요하면 두 버전에서 값이 같은 `device`를 읽으세요.

`isTablet` 값은 바뀌지 않으며, 기기의 종류를 알려 줍니다. `getIsTabletSized()`는 폴더블을 태블릿 크기로 펼친 동안에도 `true`입니다. 이 메서드는 화면 분할을 반영하지 않으므로, 앱 창의 크기는 `useWindowDimensions()`로 읽으세요.

## 디버그 빌드의 경고 {#development-warnings}

디버그 빌드를 실행할 때 2.x에서 바뀌는 값을 읽으면 API마다 한 번씩 콘솔에 경고가 나옵니다. 릴리스 빌드에서는 나오지 않습니다. 다음 경우에도 나오지 않습니다.

- `compat`, `compat/expo`, 훅
- `createDeviceInfo()`로 만든 객체
- 리스너가 받은 값
- 웹 빌드

## 2.x의 요구 사항 {#what-2x-needs}

- React Native 0.88 이상
- iOS 16 이상과 Swift Package Manager
- 패키지가 peer dependency로 지정한 Nitro v1 사전 배포 버전

1.x와 2.x는 네이티브 클래스 이름이 같아서 한 Android 앱에 함께 설치할 수 없습니다.

## 1.x 지원 {#support-for-1x}

2.x 정식 버전이 나온 뒤 6개월 동안 1.x에서는 보안 문제와 크래시만 고칩니다.
