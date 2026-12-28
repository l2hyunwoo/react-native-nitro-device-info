---
description: "DeviceInfoModule을 가져오고, 속성과 메서드마다 설명이 있는 쪽을 찾습니다."
translationOf: api/device-info.md
sourceCommit: 2510f83b2ba9a2273320cc921befa8036fa3f6a3
---

# DeviceInfo 모듈 {#deviceinfo-module}

모든 기기 정보는 `DeviceInfoModule` 객체에서 읽습니다. 여기서는 API를 설명하는 쪽을 찾고, 시간이 걸리는 호출이 무엇인지 확인합니다.

이 패키지에는 iOS 15.1 이상과 Android API 24 이상이 필요합니다. 사용하는 React Native나 Nitro 버전에 따라 더 높은 버전이 필요할 수 있습니다. 웹에서는 v1.8.0부터 동작합니다.

## import {#import}

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## API 찾기 {#find-an-api}

| 쪽 | 예 |
| --- | --- |
| [기기와 화면](/ko/api/device) | `deviceId`, `isTablet`, `getHasNotch()` |
| [시스템, 배터리, CPU](/ko/api/system) | `totalMemory`, `getBatteryLevel()`, `supportedAbis` |
| [네트워크, 통신사, 오디오, 위치](/ko/api/connectivity) | `getIpAddress()`, `getCarrier()`, `isHeadphonesConnected()` |
| [앱과 설치](/ko/api/application) | `version`, `bundleId`, `getInstallEnvironment()` |
| [이벤트 리스너](/ko/api/events) | `addThermalStateListener()` |
| [Android, iOS, 레거시 API](/ko/api/platform-specific) | `apiLevel`, `getHasGms()`, `getDeviceToken()` |

## 성능 참고 사항 {#performance-notes}

속성이나 동기 메서드를 읽는 동안 JavaScript는 결과를 기다립니다. OS에 물어보거나 캐시를 먼저 채우는 API도 있어서 호출에 시간이 걸릴 수 있습니다. 렌더링할 때마다 다시 읽지 말고, 한 번 읽어 저장해 두거나 [훅](/ko/api/hooks)을 쓰세요.

Promise 메서드가 끝나는 데 걸리는 시간은 기기와 OS에 따라 다릅니다. iOS에서 `getUserAgent()`를 처음 호출하면 WebView를 만들기 때문에 그다음 호출보다 오래 걸립니다.

### 캐시 {#caching}

다음 동기 메서드는 결과를 5초 동안 캐시합니다.

- `getIpAddressSync()`
- `getMacAddressSync()`
- `getCarrierSync()`

5초 안에는 값이 바뀌었더라도 같은 결과가 나오고, 5초가 지난 뒤 처음 호출할 때 OS에 다시 물어봅니다. 배터리나 헤드폰 상태를 계속 따라가려면 [React 훅](/ko/api/hooks)을 쓰세요.

앱에서 호출이 얼마나 걸리는지 알고 싶다면 실제 기기에서 릴리스 빌드로 재 보세요.

## 플랫폼 호환성 {#platform-compatibility-matrix}

같은 쪽에 있는 API라도 지원하는 플랫폼이 다르니 API마다 배지를 확인하세요. 배지의 뜻은 [개요](/ko/api/#availability-badges)에 있습니다. 브라우저에서 동작하는 API는 [웹 지원](/ko/guide/web-support)에서, tvOS와 Mac Catalyst에서 동작하는 API는 [플랫폼 지원](/ko/api/platform-support)에서 확인하세요.

## 다음 단계 {#next-steps}

- [타입 정의](/ko/api/types)에서 타입마다 어떤 값이 있고 무슨 뜻인지 확인합니다.
- [사용 예제](/ko/examples/basic-usage)에서 동작하는 컴포넌트를 가져다 씁니다.
- `react-native-device-info`를 쓰고 있었다면 [옮기기 안내](/ko/api/migration)를 따라 하세요.
