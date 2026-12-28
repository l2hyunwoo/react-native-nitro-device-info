---
description: "DeviceInfoModule을 가져오고, 속성과 메서드마다 설명이 있는 쪽을 찾습니다."
translationOf: api/device-info.md
sourceCommit: 2510f83b2ba9a2273320cc921befa8036fa3f6a3
---

# DeviceInfo 모듈 {#deviceinfo-module}

DeviceInfo 모듈의 전체 API 문서입니다. API를 선택하기 전에 [지원 여부 배지 설명](/ko/api/#availability-badges)을 읽으세요.

네이티브 빌드의 최소 버전은 iOS 15.1과 Android API 24입니다. 의존성은 더 높은 최소 버전을 요구할 수 있습니다. 웹용 entry point와 fallback 값은 v1.8.0에서 추가했습니다.

## import {#import}

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## API 찾기 {#find-an-api}

| 페이지 | 예 |
| --- | --- |
| [기기와 화면](/ko/api/device) | `deviceId`, `isTablet`, `getHasNotch()` |
| [시스템, 배터리, CPU](/ko/api/system) | `totalMemory`, `getBatteryLevel()`, `supportedAbis` |
| [네트워크, 통신사, 오디오, 위치](/ko/api/connectivity) | `getIpAddress()`, `getCarrier()`, `isHeadphonesConnected()` |
| [앱과 설치](/ko/api/application) | `version`, `bundleId`, `getInstallEnvironment()` |
| [이벤트 리스너](/ko/api/events) | `addThermalStateListener()` |
| [Android, iOS, 레거시 API](/ko/api/platform-specific) | `apiLevel`, `getHasGms()`, `getDeviceToken()` |

## 성능 참고 사항 {#performance-notes}

동기 속성과 메서드는 호출한 스레드에서 실행합니다. 일부 API는 OS를 조회하거나 캐시를 초기화하므로 동기 호출이 즉시 완료된다는 뜻은 아닙니다.

Promise 메서드는 완료 시간을 보장하지 않습니다. iOS의 `getUserAgent()`는 처음 성공하는 호출에서 WebView를 초기화하고 결과를 캐시합니다. 렌더링 중 비용이 큰 API를 반복 호출하지 마세요.

### 캐시 {#caching}

다음 동기 메서드는 5초 캐시를 사용합니다.

- `getIpAddressSync()`
- `getMacAddressSync()`
- `getCarrierSync()`

캐시를 갱신할 때 OS를 조회합니다. 만료 후 다음 호출까지 이전 값이 남을 수 있습니다. 계속 바뀌는 배터리·오디오 상태에는 [React 훅](/ko/api/hooks)을 사용하세요.

실제 앱의 기기, OS, 빌드 모드, 캐시 상태에서 지연 시간을 측정하세요.

## 플랫폼 호환성 {#platform-compatibility-matrix}

같은 범주에 있는 속성·메서드도 지원 여부가 다릅니다. 각 API나 속성 묶음 옆의 배지를 확인하세요. [배지 정의](/ko/api/#availability-badges)와 [웹 제한](/ko/guide/web-support)을 참고하세요.

## 다음 단계 {#next-steps}

- [타입 정의](/ko/api/types)에서 TypeScript 타입 확인
- [사용 예제](/ko/examples/basic-usage) 확인
- `react-native-device-info`에서 전환하려면 [마이그레이션 가이드](/ko/api/migration) 확인
