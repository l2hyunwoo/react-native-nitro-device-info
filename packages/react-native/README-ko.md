# @nitro-device-info/react-native

React Native에서 기기, 배터리, 네트워크, 화면, 시스템 정보를 읽습니다. 대부분의 값은 속성이나 동기 메서드로 바로 읽고, 바뀌는 값은 React 훅으로 받습니다. [Nitro Modules](https://nitro.margelo.com/) v1로 만들었습니다.

[문서](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/) | [API 레퍼런스](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/api/) | [English](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/packages/react-native/README.md)

> `react-native-nitro-device-info`의 2.x 사전 배포 버전입니다. API 이름은 대부분 같지만 [바뀐 값](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/v2#values-that-changed)이 있습니다. NitroUI 앱에서는 [`@nitro-device-info/nitro-ui`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/packages/nitro-ui/README.md)를 사용하세요.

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

## 설치

```sh
npm install @nitro-device-info/react-native@next \
  react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 \
  nitro-core@1.0.0-nightly.145.g8bde43445887
```

Nitro v1 nightly는 버전끼리 호환되지 않으므로 두 Nitro 패키지를 정확히 이 버전으로 설치하세요. React Native 0.88.0 이상과 React 19.3.0 이상이 필요합니다.

**iOS 16.0 이상:** 2.x는 iOS를 Swift Package Manager로 빌드하며 CocoaPods를 지원하지 않습니다. 먼저 iOS 배포 대상(deployment target)을 16.0 이상으로 올린 다음, 앱 디렉터리에서 아래 명령 가운데 맞는 것을 실행하세요.

```sh
# CocoaPods를 쓰는 앱: 변경 사항을 커밋한 뒤 전환
npx react-native spm add --deintegrate --yes

# 이미 Swift Package Manager를 쓰는 앱
npx react-native spm update
```

앱에서 쓰는 모든 네이티브 라이브러리에 `Package.swift`가 있어야 하니 전환하기 전에 확인하세요.

**Android API 24 이상:** React Native 0.89를 쓴다면 [임시 Gradle 설정](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/v2#react-native-089-on-android) 하나가 필요합니다.

**tvOS 16.0 이상:** `react-native-tvos`를 쓰고 [추가 설정](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/getting-started#tvos-configuration)을 따르세요.

**Expo:** 개발 빌드(development build)를 쓰고, 먼저 [요구 사항](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/expo-setup#requirements)을 확인하세요.

그다음 네이티브 앱을 다시 빌드합니다. 네이티브 코드가 바뀌었으므로 Metro만 재시작해서는 적용되지 않습니다. 웹에서는 [브라우저에서 읽을 수 있는 값](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/web-support)을 돌려줍니다.

## 값을 사용하기 전에

- 플랫폼에서 읽을 수 없는 값이면 대부분의 API가 `undefined`를 돌려주므로, 처리해야 할 곳을 TypeScript가 알려 줍니다.
- Android에서 `model`은 `"Pixel 7"` 같은 제품 이름이고 `deviceId`는 보드 이름입니다. [1.x와 다른 값](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/v2#android-model-values)입니다.
- iOS에서 `isDeviceCompromised()`와 `verifyDeviceIntegrity()`의 URL 스킴 검사는 앱이 [`Info.plist`에 스킴 다섯 개를 선언](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/api/device-integrity#declare-the-url-schemes)하지 않으면 결과가 항상 "없음"입니다. 나머지 검사는 선언하지 않아도 실행됩니다.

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

## 더 알아보기

- [시작하기](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/getting-started), [React 훅](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/guide/react-hooks), [예제](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/examples/basic-usage)
- Play Integrity, App Attest, DeviceCheck 토큰이 필요하면 별도 패키지인 [`@nitro-device-integrity/react-native`](https://github.com/l2hyunwoo/react-native-nitro-device-integrity/tree/v2)를 사용하세요. 토큰은 백엔드에서 검증해야 합니다.

## 라이선스

MIT
