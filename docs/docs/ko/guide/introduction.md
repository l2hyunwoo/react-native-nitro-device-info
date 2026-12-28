---
translationOf: guide/introduction.md
sourceCommit: db826ad4836671c87ab00e38c3e3c941cc3b414f
---

# 소개 {#introduction}

`@nitro-device-info/react-native`는 모델, 배터리 잔량, 남은 저장 공간, 앱 버전처럼 기기와 앱에 관한 정보를 읽는 라이브러리입니다. 속성을 읽거나 메서드를 호출하면 되고, 바뀌는 값은 React 훅으로 받습니다. 네이티브 코드는 Swift와 Kotlin으로 작성했고 [Nitro Modules](https://nitro.margelo.com/)로 연결합니다.

## 이런 앱에 맞습니다 {#when-to-use-it}

- **Promise를 기다리지 않고 값을 읽고 싶을 때.** 대부분의 값은 속성이나 동기 메서드로 읽습니다. `getIpAddress()` 같은 일부 호출만 Promise를 반환합니다.
- **값이 바뀔 때 화면도 바뀌어야 할 때.** 배터리와 헤드폰, iOS의 화면 밝기를 읽는 [훅](/ko/guide/react-hooks)은 주기적으로 값을 다시 읽지 않고 네이티브 이벤트를 받습니다.
- **`react-native-device-info`에서 옮길 때.** `/compat` 진입점의 함수 이름이 같아서 명령 하나로 import만 바꾸면 됩니다. 값이 다른 API가 몇 개 있으며, 주요한 것은 [옮기기 안내](/ko/api/migration)에 있습니다.

다른 것을 쓰는 편이 나은 때도 있습니다.

- Expo 앱에서 모델, OS 버전, 앱 버전만 필요하다면 `expo-device`와 `expo-application`을 쓰면 됩니다.
- 운영체제의 종류나 버전만 알면 된다면 React Native의 `Platform`으로 충분할 수 있습니다.
- 2.x는 iOS에서 Swift Package Manager가 필요합니다. CocoaPods나 `react-native-nitro-modules` 0.x를 계속 써야 하는 앱이라면 안정판 패키지인 `react-native-nitro-device-info`를 쓰세요.
- NitroUI 앱에는 별도 패키지인 [`@nitro-device-info/nitro-ui`](/ko/guide/v2#nitroui)를 씁니다.
- Windows, visionOS, Expo Go는 지원하지 않습니다.

## 하려는 일에 맞는 문서 찾기 {#start-with-your-task}

| 하려는 일 | 먼저 읽을 문서 |
| --- | --- |
| React Native 앱에 설치하기 | [시작하기](/ko/guide/getting-started) |
| Expo 앱에 설치하기 | [Expo 설정](/ko/guide/expo-setup) |
| 기기 정보 읽기 | [빠른 시작](/ko/guide/quick-start) |
| 기기 상태가 바뀔 때 컴포넌트 갱신하기 | [React 훅 가이드](/ko/guide/react-hooks) |
| `react-native-device-info`에서 옮기기 | [옮기기 안내](/ko/api/migration) |
| 웹이나 서버 렌더링용으로 빌드하기 | [웹 지원](/ko/guide/web-support) |
| 시그니처나 플랫폼별 반환값 찾기 | [API 레퍼런스](/ko/api/) |
| AI 도우미에서 문서 사용하기 | [MCP 연동](/ko/guide/mcp-integration) |

## 네이티브 API와 호환 API 중 선택하기 {#choose-an-api-entry-point}

이 라이브러리는 두 곳에서 import할 수 있습니다. 이름과 반환 타입이 서로 다르니 섞어 쓰지 마세요.

새로 작성하는 코드에서는 패키지 루트에서 `DeviceInfoModule`을 import합니다.

```typescript
// Native API: named singleton, properties, and methods.
import { DeviceInfoModule } from '@nitro-device-info/react-native';
const model = DeviceInfoModule.model;
const battery = DeviceInfoModule.getBatteryLevel();
```

`react-native-device-info`를 쓰던 코드에서는 `/compat`에서 import합니다.

```typescript
// Compatibility API: react-native-device-info-style functions.
import DeviceInfo from '@nitro-device-info/react-native/compat';

async function readBattery() {
  return await DeviceInfo.getBatteryLevel();
}
const model = DeviceInfo.getModel();
```

`/compat`은 `react-native-device-info` 15.x에 맞춰져 있습니다. 옮기기 전에 [대체 값을 돌려주는 API와 동작이 다른 점](/ko/api/migration#compat-layer-caveats)을 확인하세요.

## 플랫폼과 반환값 {#platforms-and-return-values}

- **iOS**: 16.0 이상입니다.
- **tvOS**: 16.0 이상이며 `react-native-tvos`가 필요합니다. tvOS에서 NitroUI 앱은 지원하지 않습니다. [플랫폼 지원](/ko/api/platform-support)을 참고하세요.
- **Android**: API 24(Android 7.0) 이상입니다.
- **웹**: 브라우저에서 읽을 수 있는 값을 돌려주고, 나머지 API는 대체 값을 돌려줍니다. [웹 지원](/ko/guide/web-support)을 참고하세요.

위 버전은 이 라이브러리만 놓고 본 최소 버전입니다. React Native와 Nitro 버전에 따라 더 높은 버전이 필요할 수 있습니다.

동기 호출은 호출한 스레드에서 실행되고 값을 바로 돌려줍니다. 걸리는 시간은 호출마다 다를 수 있습니다.

플랫폼이 지원하지 않거나 읽을 수 없는 값은 `undefined`, `false`, 빈 컬렉션 가운데 하나로 옵니다. `DeviceType`처럼 정해진 문자열 가운데 하나를 돌려주는 타입은 대신 `"unknown"`을 돌려줍니다. 어떤 값이 오는지 API 레퍼런스에서 확인하고, 결과를 쓰기 전에 그 경우를 처리하세요.

## 기기 정보와 보안 {#device-information-and-security}

[로컬 무결성 검사](/ko/api/device-integrity)는 루팅 또는 탈옥 징후를 탐지합니다. 우회할 수 있는 검사이므로 기기의 신뢰성을 증명하지 않습니다.

백엔드에서 검증할 토큰이 필요하면 별도 선택 패키지인 [`@nitro-device-integrity/react-native`](/ko/api/device-attestation)를 사용하세요.

호출이 네이티브 코드에 닿는 과정과 성능을 재는 방법은 [Nitro Module을 사용하는 이유](/ko/guide/why-nitro-module)에 있습니다.
