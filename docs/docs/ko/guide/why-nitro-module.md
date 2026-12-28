---
description: "JavaScript 호출이 Nitro Modules를 거쳐 Swift와 Kotlin에 닿는 과정과 동기 접근의 비용을 설명합니다."
translationOf: guide/why-nitro-module.md
sourceCommit: 3d53f125a194764ed27ccee3131d5dbc8abaf0ec
---

# Nitro Module을 사용하는 이유 {#why-nitro-module}

[Nitro Modules](https://nitro.margelo.com/)를 쓰면 JavaScript에서 Swift와 Kotlin 코드를 직접 호출하고 그 호출에서 바로 결과를 받을 수 있습니다. 그래서 모델이나 배터리 잔량을 Promise나 로딩 상태 없이 렌더링 중에 읽을 수 있습니다.

Nitro는 JSI(JavaScript Interface)를 사용합니다. JSI는 JavaScript가 네이티브 객체를 가지고 있으면서 직접 호출할 수 있게 하는 React Native의 계층입니다. `DeviceInfoModule`도 이런 객체이며, Nitro에서는 HybridObject라고 합니다.

## JavaScript 호출이 네이티브 코드에 닿는 과정 {#how-a-call-reaches-native-code}

1. `DeviceInfo.nitro.ts`에 속성, 메서드, 반환 타입을 선언합니다.
2. Nitro의 코드 생성기인 Nitrogen이 이 파일로 C++, Swift, Kotlin 바인딩을 만듭니다.
3. `DeviceInfoModule`은 처음 사용할 때 네이티브 객체를 만듭니다.
4. 속성을 읽거나 메서드를 호출하면 바인딩을 거쳐 Swift나 Kotlin 코드가 실행됩니다.

네이티브 코드가 캐시해 둔 값을 돌려주는 API도 있고, 호출할 때마다 운영체제에서 읽는 API도 있습니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const model = DeviceInfoModule.model; // Synchronous property.
const battery = DeviceInfoModule.getBatteryLevel(); // Synchronous method.

async function readIpAddress() {
  return await DeviceInfoModule.getIpAddress(); // Promise-based method.
}
```

## 동기 호출을 쓸 때 알아 둘 점 {#synchronous-access-and-its-limits}

동기 속성과 메서드는 모델이나 앱 버전처럼 컴포넌트에서 한 번만 읽으면 되는 값에 쓰세요.

동기 호출은 호출한 스레드에서 실행되므로 그 스레드는 결과가 나올 때까지 기다립니다. 운영체제에 묻거나 캐시를 채우는 API도 있어서 호출 한 번에 1밀리초가 넘게 걸릴 수 있습니다.

이름만으로는 동기 호출인지 알 수 없고, 다른 기기 정보 라이브러리와도 다를 수 있습니다. 속성인지, 동기 메서드인지, Promise를 반환하는 메서드인지는 [API 레퍼런스](/ko/api/)에서 확인하세요.

## React 훅은 네이티브 이벤트를 받습니다 {#react-hooks-listen-to-native-events}

훅은 값이 바뀔 때 네이티브 이벤트를 받고, 컴포넌트가 마운트 해제되면 더는 받지 않습니다. 주기적으로 값을 다시 읽지 않습니다.

라이브러리는 이벤트를 받는 곳이 있을 때만 시스템의 변화를 지켜봅니다. 마지막 리스너를 제거하면 지켜보는 일도 멈춥니다. 훅마다 언제 갱신되는지는 [React 훅 가이드](/ko/guide/react-hooks)에 있습니다.

## 패키지 루트와 `/compat` API의 차이 {#migration-uses-a-separate-entry-point}

패키지 루트의 API에서는 `DeviceInfoModule.model`처럼 속성을 읽습니다. `/compat`의 API에서는 `DeviceInfo.getModel()`처럼 함수를 호출합니다.

`/compat`은 `react-native-device-info` 15.x에 맞춰져 있습니다. 일부 메서드는 대체 값을 돌려주고, 플랫폼에 따라 다르게 동작하는 메서드도 있습니다. import 경로를 바꾸기 전에 [옮기기 안내](/ko/api/migration)를 읽어 보세요.

## 앱에서 성능 측정하기 {#measure-in-your-app}

이 문서에는 호출에 걸리는 시간이나 다른 라이브러리와 비교한 속도가 없으니 앱에서 쓰는 호출을 직접 재 보세요. 저장소의 [벤치마크 앱](https://github.com/l2hyunwoo/react-native-nitro-device-info/tree/main/example/benchmark)에서 시작하면 됩니다.

기기, OS, 라이브러리 버전, 빌드 모드와 함께 값이 이미 캐시에 있었는지도 적어 두세요. 호출마다 걸린 시간뿐 아니라 렌더링에 미치는 영향도 재야 합니다.

## 다음 단계 {#next-steps}

- [시작하기](/ko/guide/getting-started): 라이브러리 설치와 네이티브 프로젝트 설정
- [빠른 시작](/ko/guide/quick-start): 속성, 메서드, React에서 쓰는 방법
- [API 레퍼런스](/ko/api/): 시그니처와 플랫폼별 차이
