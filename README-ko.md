<p align="center">
  <img src="https://raw.githubusercontent.com/l2hyunwoo/react-native-nitro-device-info/main/docs/docs/public/mascot.png" height="180" alt="Nitro Device Info" />
</p>

# react-native-nitro-device-info

React Native에서 기기, 배터리, 네트워크, 앱 정보를 읽습니다. `react-native-device-info`에서 옮겨 올 수 있습니다. [Nitro Modules](https://nitro.margelo.com/)로 만들었습니다.

[문서](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/) | [English](README.md) | [API 레퍼런스](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/api/) | [릴리스](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases)

[![npm 버전](https://img.shields.io/npm/v/react-native-nitro-device-info.svg?style=flat-square)](https://www.npmjs.com/package/react-native-nitro-device-info) [![npm 다운로드](https://img.shields.io/npm/dm/react-native-nitro-device-info.svg?style=flat-square)](https://www.npmjs.com/package/react-native-nitro-device-info) [![라이선스: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

- 속성과 메서드 100개 이상을 타입과 함께 쓸 수 있고, React 훅은 네이티브 이벤트를 받아 값을 갱신합니다.
- `react-native-device-info`, `expo-device`, `expo-application`용 호환 진입점이 있고, 명령 하나로 import를 바꿀 수 있습니다.
- iOS, Mac Catalyst, tvOS, Android, Android TV에서 동작합니다. 웹 빌드에서는 대체 값을 돌려줍니다.

## 설치

```sh
npm install react-native-nitro-device-info react-native-nitro-modules
```

iOS에는 CocoaPods가 필요합니다. React Native 0.89로 새로 만든 앱은 기본으로 Swift Package Manager를 쓰므로 [먼저 CocoaPods로 바꾸세요](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/getting-started#ios-configuration). 그다음 Pod를 설치합니다.

```sh
cd ios && pod install
```

네이티브 앱을 다시 빌드하세요. 네이티브 코드가 바뀌었으므로 Metro만 재시작해서는 적용되지 않습니다. `react-native-nitro-modules` >=0.35.0 <1.0.0은 필수 peer dependency입니다.

| 플랫폼 | 최소 버전 | 참고 |
| --- | --- | --- |
| iOS, Mac Catalyst | 15.1 | CocoaPods가 필요합니다. |
| tvOS | 15.1 | [`react-native-tvos`](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/getting-started#tvos-configuration)가 필요합니다. |
| Android, Android TV | API 24 | Gradle이 자동으로 연결합니다. |
| Expo | | 개발 빌드(development build)가 필요합니다. [Expo 설정](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/expo-setup)을 참고하세요. |
| 웹 | | [대체 값](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/web-support)을 돌려줍니다. |

## 빠른 시작

```tsx
import { Text } from 'react-native';
import {
  DeviceInfoModule,
  useBatteryLevel,
} from 'react-native-nitro-device-info';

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
const freeBytes = DeviceInfoModule.getFreeDiskStorage();
const carrier = await DeviceInfoModule.getCarrier();
```

## 값을 사용하기 전에

- **Android 모델 이름:** `model`은 `"panther"` 같은 기기의 코드 이름입니다. `"Pixel 7"` 같은 제품 이름이 필요하면 `deviceId`를 읽으세요.
- **대체 값:** 플랫폼에서 읽을 수 없는 값이면 대부분의 API가 `"unknown"`, `-1`, `false`, 빈 목록 가운데 하나를 돌려줍니다. [플랫폼 지원](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/api/platform-support)을 확인하세요.
- **식별자:** `uniqueId`는 바뀔 수 있습니다. 계정이나 영구적인 기기 식별자로 사용하지 마세요.
- **보안:** 루팅과 탈옥 검사는 기기 안에서 실행되므로 우회할 수 있습니다. 서버에서 검증할 토큰이 필요하면 [`react-native-nitro-device-integrity`](https://github.com/l2hyunwoo/react-native-nitro-device-integrity)를 사용하세요.

## 다른 라이브러리에서 옮기기

```sh
# react-native-device-info 15.x
npx react-native-nitro-device-info migrate

# expo-device and expo-application
npx react-native-nitro-device-info migrate --expo
```

이 명령은 import를 바꿉니다. 일부 값은 기존 라이브러리와 다르므로, 기존 패키지를 지우기 전에 [옮기기 안내](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/api/migration)를 읽으세요.

다음 주 버전에서는 값이 없을 때 일부 API의 반환값이 바뀝니다. [2.x 준비하기](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/prepare-for-v2)를 참고하세요.

## AI 도구에서 문서 사용하기

- [llms.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/llms.txt), [llms-full.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/llms-full.txt)
- [코딩 에이전트용 스킬](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/getting-started#coding-agents): `npx skills sync`
- [MCP 서버](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/mcp-integration): `npx @react-native-nitro-device-info/mcp-server init`

## 기여하기

[기여 안내](CONTRIBUTING-ko.md), [showcase 앱](example/showcase/README-ko.md), [benchmark 앱](example/benchmark/README-ko.md)을 참고하세요.

## 소개된 곳

- [This Week in React #256](https://thisweekinreact.com/newsletter/256#react-native)
- NativeWeekly [Issue 3](https://nativeweekly.beehiiv.com/p/october-31-2025-issue-3), [Issue 5](https://nativeweekly.beehiiv.com/p/nov-14-2025-issue-5)
- [The React Native Rewind](https://thereactnativerewind.com/issues-blog-post/a-nitro-revolution-building-games-in-react-native-and-a-new-era-of-navigation)

## 라이선스

MIT © [HyunWoo Lee](https://github.com/l2hyunwoo)
