<p align="center">
  <img src="https://raw.githubusercontent.com/l2hyunwoo/react-native-nitro-device-info/main/docs/docs/public/mascot.png" height="180" alt="Nitro Device Info" />
</p>

# Nitro Device Info 2.x

[Nitro Modules](https://nitro.margelo.com/) v1로 React Native에서 기기, 배터리, 네트워크, 앱 정보를 읽습니다. `react-native-device-info`에서 옮기는 방법도 있습니다.

[문서](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/) | [English](README.md) | [API 레퍼런스](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/api/) | [릴리스](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases)

[![npm 버전](https://img.shields.io/npm/v/@nitro-device-info/react-native/next.svg?style=flat-square)](https://www.npmjs.com/package/@nitro-device-info/react-native) [![라이선스: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

> **2.x는 사전 배포 버전입니다.** 안정판은 1.x인 [`react-native-nitro-device-info`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/README-ko.md)입니다.

- 속성과 메서드 100개 이상을 타입과 함께 쓸 수 있고, React 훅은 네이티브 이벤트를 받아 값을 갱신합니다.
- `react-native-device-info`, `expo-device`, `expo-application`용 호환 진입점이 있고, 명령 하나로 import를 바꿀 수 있습니다.
- iOS, Mac Catalyst, tvOS, Android, Android TV에서 동작합니다. 웹에서는 브라우저에서 읽을 수 있는 값을 돌려줍니다.

| 패키지 | 쓰는 곳 |
| --- | --- |
| [`@nitro-device-info/react-native`](packages/react-native/README-ko.md) | React Native 앱 |
| [`@nitro-device-info/nitro-ui`](packages/nitro-ui/README.md) | NitroUI 앱 |
| [`@nitro-device-info/mcp-server`](packages/mcp-server/README-ko.md) | MCP를 지원하는 AI 코딩 도구 |

## 설치

React Native 앱에서는 다음과 같이 설치합니다.

```sh
npm install @nitro-device-info/react-native@next \
  react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 \
  nitro-core@1.0.0-nightly.145.g8bde43445887
```

Nitro v1 nightly는 버전끼리 호환되지 않으므로 두 Nitro 패키지를 정확히 이 버전으로 설치하세요.

2.x는 iOS를 Swift Package Manager로 빌드하며 CocoaPods를 지원하지 않습니다. 먼저 iOS 배포 대상(deployment target)을 16.0 이상으로 올린 다음, 앱 디렉터리에서 아래 명령 가운데 맞는 것을 실행하세요.

```sh
# CocoaPods를 쓰는 앱: 변경 사항을 커밋한 뒤 전환
npx react-native spm add --deintegrate --yes

# 이미 Swift Package Manager를 쓰는 앱
npx react-native spm update
```

앱에서 쓰는 모든 네이티브 라이브러리에 `Package.swift`가 있어야 하니 전환하기 전에 확인하세요.

Android에서 React Native 0.89를 쓴다면 [임시 Gradle 설정](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/v2#react-native-089-on-android) 하나가 필요합니다.

네이티브 앱을 다시 빌드하세요. 네이티브 코드가 바뀌었으므로 Metro만 재시작해서는 적용되지 않습니다.

| | 최소 버전 | 참고 |
| --- | --- | --- |
| React Native | 0.88.0 | React 19.3.0 이상이 필요합니다. |
| iOS | 16.0 | Swift Package Manager가 필요합니다. |
| tvOS | 16.0 | `react-native-tvos`와 [추가 설정](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/getting-started#tvos-configuration)이 필요합니다. |
| Android | API 24 | Gradle이 자동으로 연결합니다. |
| Expo | | 개발 빌드(development build)가 필요합니다. 먼저 [요구 사항](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/expo-setup#requirements)을 확인하세요. |
| 웹 | | [웹 지원](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/web-support)을 참고하세요. |

NitroUI 앱에서는 [NitroUI 패키지 README](packages/nitro-ui/README.md)를 따르세요.

## 빠른 시작

```tsx
import { Text } from 'react-native';
import {
  DeviceInfoModule,
  useBatteryLevel,
} from '@nitro-device-info/react-native';

export function DeviceSummary() {
  const battery = useBatteryLevel();

  return (
    <Text>
      {DeviceInfoModule.model}, battery{' '}
      {battery === null ? 'unavailable' : `${Math.round(battery * 100)}%`}
    </Text>
  );
}
```

`useBatteryLevel()`은 배터리 잔량이 바뀔 때 컴포넌트를 갱신합니다. 값을 한 번만 읽으려면 속성을 읽거나 메서드를 호출하세요. Promise를 반환하는 메서드는 `await`로 기다립니다.

```ts
const version = DeviceInfoModule.version;
const freeBytes = DeviceInfoModule.getFreeDiskStorage(); // number | undefined
const carrier = await DeviceInfoModule.getCarrier(); // string | undefined
```

## 값을 사용하기 전에

- **없는 값:** 플랫폼에서 읽을 수 없는 값이면 대부분의 API가 `undefined`를 돌려주므로, 처리해야 할 곳을 TypeScript가 알려 줍니다. [플랫폼 지원](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/api/platform-support)을 확인하세요.
- **식별자:** `uniqueId`는 바뀔 수 있습니다. 계정이나 영구적인 기기 식별자로 사용하지 마세요.
- **보안:** 루팅과 탈옥 검사는 기기 안에서 실행되므로 우회할 수 있습니다. 서버에서 검증할 토큰이 필요하면 [`@nitro-device-integrity/react-native`](https://github.com/l2hyunwoo/react-native-nitro-device-integrity/tree/v2)를 사용하세요.
- **iOS 무결성 검사:** `isDeviceCompromised()`와 `verifyDeviceIntegrity()`의 URL 스킴 검사는 앱이 [`Info.plist`에 스킴 다섯 개를 선언](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/api/device-integrity#declare-the-url-schemes)하지 않으면 결과가 항상 "없음"입니다. 나머지 검사는 선언하지 않아도 실행됩니다.

## 2.x로 옮기기

```sh
# react-native-nitro-device-info 1.x
npx -p @nitro-device-info/react-native@next nitro-device-info migrate --from-1x

# react-native-device-info 15.x
npx -p @nitro-device-info/react-native@next nitro-device-info migrate

# expo-device and expo-application
npx -p @nitro-device-info/react-native@next nitro-device-info migrate --expo
```

이 명령은 import를 바꿉니다. 값이 다른 API가 있으니 기존 패키지를 지우기 전에 [1.x에서 옮기기](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/v2)나 [다른 라이브러리에서 옮기기](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/api/migration)를 읽으세요. 1.x에서 옮긴다면 빌드하기 전에 `react-native-nitro-device-info`를 제거하세요. 한 Android 앱에 두 패키지를 함께 넣을 수 없습니다.

## AI 도구에서 문서 사용하기

- [llms.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/llms.txt), [llms-full.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/llms-full.txt)
- [코딩 에이전트용 스킬](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/getting-started#coding-agents): `npx skills sync`
- [MCP 서버](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/mcp-integration): `npx @nitro-device-info/mcp-server@next init`

## 기여하기

[기여 안내](CONTRIBUTING-ko.md)와 [showcase 앱](example/showcase/README-ko.md)을 참고하세요.

## 소개된 곳

- [This Week in React #256](https://thisweekinreact.com/newsletter/256#react-native)
- NativeWeekly [Issue 3](https://nativeweekly.beehiiv.com/p/october-31-2025-issue-3), [Issue 5](https://nativeweekly.beehiiv.com/p/nov-14-2025-issue-5)
- [The React Native Rewind](https://thereactnativerewind.com/issues-blog-post/a-nitro-revolution-building-games-in-react-native-and-a-new-era-of-navigation)

## 라이선스

MIT © [HyunWoo Lee](https://github.com/l2hyunwoo)
