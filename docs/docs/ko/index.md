---
translationOf: index.md
layout: home
title: React Native 기기 정보 라이브러리
home:
  title: "Nitro Modules로\n읽는 기기 정보 ⚡️"
  lead: 기기, 배터리, 네트워크, 앱 정보를 속성, 메서드, 훅으로 읽습니다. iOS, Android, tvOS, Mac Catalyst에서 동작하고 웹에서는 대체 값을 돌려줍니다.
  install: npm install react-native-nitro-device-info react-native-nitro-modules
  mascot: { width: 334, height: 900 }
  actions:
    - { text: 설치하기, link: /ko/guide/getting-started }
    - { text: API 보기, link: /ko/api/ }
  tasksTitle: 무엇을 하려고 하나요?
  tasks:
    - text: Expo 앱에 설치하기
      link: /ko/guide/expo-setup
      details: 개발 빌드(development build)에서 동작합니다. 대부분의 API는 config plugin 없이 쓸 수 있습니다.
    - text: 값이 바뀔 때 화면 갱신하기
      link: /ko/guide/react-hooks
      details: 배터리, 헤드폰, 화면 밝기(iOS) 훅이 네이티브 이벤트를 받아 화면을 갱신합니다.
    - text: react-native-device-info에서 옮기기
      link: /ko/api/migration
      details: 명령 하나로 import를 바꾼 뒤 값이 다른 API를 확인합니다.
    - text: expo-device나 expo-application에서 옮기기
      link: /ko/api/migration#migrating-from-expo-device
      details: Expo용 진입점에서 같은 이름과 타입을 쓸 수 있습니다.
    - text: 플랫폼별 지원 여부 확인하기
      link: /ko/api/platform-support
      details: tvOS와 Mac Catalyst에서 대체 값을 돌려주는 API를 확인합니다.
    - text: 2.x 준비하기
      link: /ko/guide/prepare-for-v2
      details: 다음 주 버전에서 반환값이 바뀌는 API를 미리 확인합니다.
---

<LibraryHome>

<div>

## 같은 호출도 플랫폼마다 값이 다릅니다

속성을 읽거나 동기 메서드를 호출하면 값을 바로 받습니다. 플랫폼에서 읽을 수 없는 값이면 대부분의 API가 `-1` 같은 대체 값을 돌려줍니다. 어떤 값인지는 [API 레퍼런스](/ko/api/)에 적혀 있습니다.

```ts
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const { deviceId, model, apiLevel } = DeviceInfoModule;
const brightness = DeviceInfoModule.getBrightness();
```

Android에서 `model`은 기기의 코드 이름입니다. 제품 이름이 필요하면 `deviceId`를 읽으세요.

</div>

| 호출 | iPhone 13 Pro | Pixel 7 |
| --- | --- | --- |
| `deviceId` | `"iPhone14,2"` | `"Pixel 7"` |
| `model` | `"iPhone 13 Pro"` | `"panther"` |
| `apiLevel` | `-1` | `34` |
| `getBrightness()` | `0.62` | `-1` |

</LibraryHome>
