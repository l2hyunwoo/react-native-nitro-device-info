---
description: "react-native-nitro-device-info로 속성을 읽고, 메서드를 부르고, Promise를 기다립니다."
translationOf: guide/quick-start.md
sourceCommit: 3d53f125a194764ed27ccee3131d5dbc8abaf0ec
---

# 빠른 시작 {#quick-start}

먼저 [시작하기](/ko/guide/getting-started)나 [Expo 설정](/ko/guide/expo-setup)에 따라 라이브러리를 설치하고 네이티브 앱을 다시 빌드하세요.

예제는 패키지 루트에서 import합니다. `react-native-device-info`와 같은 방식의 함수를 쓰고 싶다면 [`/compat` 진입점](/ko/api/migration)을 사용하세요.

## 속성과 메서드, Promise 사용하기 {#read-a-property-call-a-method-await-a-promise}

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

// Properties: no parentheses and no await.
const model = DeviceInfoModule.model;
const isTablet = DeviceInfoModule.isTablet;

// Synchronous methods: parentheses, no await.
const batteryLevel = DeviceInfoModule.getBatteryLevel();
const hasGms = DeviceInfoModule.getHasGms();

// Promise-based methods: await inside an async function.
async function readNetworkInfo() {
  try {
    const [ipAddress, carrier] = await Promise.all([
      DeviceInfoModule.getIpAddress(),
      DeviceInfoModule.getCarrier(),
    ]);
    console.log({ ipAddress, carrier });
  } catch (error) {
    console.error('Could not read network information', error);
  }
}

console.log({ model, isTablet, hasGms });
console.log(batteryLevel < 0
  ? 'Battery: unavailable'
  : `Battery: ${Math.round(batteryLevel * 100)}%`);
void readNetworkInfo();
```

`getBatteryLevel()`은 배터리 잔량을 읽을 수 없으면 `-1`을 반환합니다. `getHasGms()`는 Google Play Services를 쓸 수 있는지 알려 줍니다. iOS에서는 `false`이고, Android에서도 앱에 [`play-services-base`](/ko/api/platform-specific#gethasgms-boolean)가 없으면 `false`입니다.

Promise가 끝나기까지 시간이 걸릴 수 있으니, 화면에 바로 필요한 값이라면 로딩 상태를 함께 보여 주세요.

## React에서 값이 바뀔 때 화면 갱신하기 {#display-changing-values-in-react}

getter를 호출하면 그 순간의 값을 받습니다. 값이 바뀔 때 컴포넌트도 바뀌어야 한다면 훅을 사용하세요.

```tsx
import { Text, View } from 'react-native';
import {
  DeviceInfoModule,
  useBatteryLevel,
} from 'react-native-nitro-device-info';

export default function DeviceInfoScreen() {
  const batteryLevel = useBatteryLevel();

  return (
    <View>
      <Text>Model: {DeviceInfoModule.model}</Text>
      <Text>OS: {DeviceInfoModule.systemVersion}</Text>
      <Text>Battery: {batteryLevel === null
        ? 'Loading or unavailable'
        : `${Math.round(batteryLevel * 100)}%`}</Text>
    </View>
  );
}
```

`useBatteryLevel()`은 컴포넌트가 마운트된 뒤에 잔량을 읽고, 시스템이 변화를 알리면 갱신합니다. 처음 읽기 전이나 잔량을 읽을 수 없을 때는 `null`을 반환합니다. 다른 훅은 [React 훅 가이드](/ko/guide/react-hooks)에 있습니다.

## 단위와 읽을 수 없는 값 확인하기 {#check-units-and-unsupported-values}

| 값 | 단위 또는 의미 | 쓰기 전에 확인할 것 |
| --- | --- | --- |
| `totalMemory`, `getUsedMemory()` | 바이트. 각각 기기의 RAM과 앱이 지금 쓰는 메모리 | 읽을 수 없는 플랫폼이 있습니다. |
| `getBatteryLevel()` | `0`에서 `1` 사이의 비율 | 읽을 수 없으면 `-1`입니다. |
| `getBrightness()` | iOS에서 `0`에서 `1` 사이의 비율 | Android에서는 `-1`입니다. |
| `apiLevel` | Android API 수준 | iOS에서는 `-1`입니다. |
| `uniqueId` | iOS의 `identifierForVendor`(IDFV) 또는 Android의 `ANDROID_ID` | 바뀔 수 있으니 계정이나 영구적인 기기 식별자로 쓰지 마세요. |

시그니처, 캐시, 권한, 플랫폼별 동작은 [DeviceInfo 모듈](/ko/api/device-info)에 있습니다. 웹에서는 [브라우저에서 읽을 수 있는 값](/ko/guide/web-support)을 돌려줍니다.

## 다음 단계 {#next-steps}

- [기본 사용법](/ko/examples/basic-usage): 하려는 일에 따라 묶은 예제
- [API 레퍼런스](/ko/api/): 속성, 메서드, 훅, 타입 전체
- [옮기기 안내](/ko/api/migration): `react-native-device-info`에서 옮기는 방법
