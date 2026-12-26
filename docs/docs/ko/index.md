---
translationOf: index.md
layout: home
title: React Native 기기 정보 라이브러리
home:
  title: "Nitro Modules로\n읽는 기기 정보 ⚡️"
  lead: 기기, 배터리, 네트워크, 앱 정보를 속성, 메서드, 훅으로 읽습니다. iOS, Android, tvOS, Mac Catalyst에서 동작하고 웹에서는 대체값을 반환합니다.
  install: npm install react-native-nitro-device-info react-native-nitro-modules
  mascot: { width: 334, height: 900 }
  actions:
    - { text: 설치하기, link: /ko/guide/getting-started }
    - { text: API 보기, link: /ko/api/ }
  tasksTitle: 무엇을 하려고 하나요?
  tasks:
    - text: Expo 앱에 설치하기
      link: /ko/guide/expo-setup
      details: development build를 사용하고, 필요한 API가 있을 때만 config plugin을 켭니다.
    - text: 값이 바뀔 때 화면 갱신하기
      link: /ko/guide/react-hooks
      details: 배터리, 헤드폰, 화면 밝기 훅이 네이티브 이벤트를 구독합니다.
    - text: react-native-device-info에서 옮기기
      link: /ko/api/migration
      details: 명령 하나로 import를 바꾼 뒤 값이 다른 API를 확인합니다.
    - text: expo-device나 expo-application에서 옮기기
      link: /ko/api/migration#migrating-from-expo-device
      details: Expo용 진입점은 같은 이름과 타입을 내보냅니다.
    - text: 플랫폼별 지원 여부 확인하기
      link: /ko/api/platform-support
      details: tvOS와 Mac Catalyst에서 대체값을 반환하는 API를 확인합니다.
    - text: 2.x 준비하기
      link: /ko/guide/prepare-for-v2
      details: 다음 주 버전에서 반환값이 바뀌는 API를 미리 확인합니다.
---

<LibraryHome>

<div>

## 같은 호출도 플랫폼마다 값이 다릅니다

속성과 동기 메서드는 값을 바로 반환합니다. 플랫폼에 해당 값이 없으면 대부분의 API가 `-1`처럼 문서에 적힌 대체값을 반환합니다.

```ts
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const { deviceId, model, apiLevel } = DeviceInfoModule;
const brightness = DeviceInfoModule.getBrightness();
```

</div>

| 호출 | iPhone 13 Pro | Pixel 7 |
| --- | --- | --- |
| `deviceId` | `"iPhone14,2"` | `"Pixel 7"` |
| `model` | `"iPhone 13 Pro"` | `"panther"` |
| `apiLevel` | `-1` | `34` |
| `getBrightness()` | `0.62` | `-1` |

</LibraryHome>
