# react-native-nitro-device-info

React Native에서 기기, 배터리, 네트워크, 화면, 시스템 정보를 읽습니다. 대부분의 값은 속성이나 동기 메서드로 바로 읽고, 바뀌는 값은 React 훅으로 받습니다. [Nitro Modules](https://nitro.margelo.com/)로 만들었습니다.

[문서](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/) | [API 레퍼런스](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/api/) | [English](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/README.md)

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

## 설치

```sh
npm install react-native-nitro-device-info react-native-nitro-modules
```

iOS에는 CocoaPods가 필요합니다. 1.x는 React Native 0.89의 새 앱이 기본으로 쓰는 Swift Package Manager를 지원하지 않으므로 [먼저 CocoaPods로 바꾸세요](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/getting-started#ios-configuration). 그다음 Pod를 설치합니다.

```sh
cd ios && pod install
```

네이티브 앱을 다시 빌드하세요. 네이티브 코드가 바뀌었으므로 Metro만 재시작해서는 적용되지 않습니다.

iOS 15.1 이상, tvOS 15.1 이상(`react-native-tvos` 필요), Android API 24 이상에서 동작합니다. React Native와 Nitro 버전에 따라 더 높은 버전이 필요할 수 있습니다. Expo 앱에는 [개발 빌드(development build)](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/expo-setup)가 필요합니다. 웹에서는 브라우저에서 읽을 수 있는 값을 돌려주고, 나머지는 [대체 값](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/web-support)을 돌려줍니다.

## 값을 사용하기 전에

- 플랫폼에서 읽을 수 없는 값이면 대부분의 API가 `"unknown"`이나 `-1` 같은 대체 값을 돌려줍니다. 어떤 값인지는 [API 레퍼런스](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/api/)에 적혀 있습니다.
- Android에서 `model`은 `"panther"` 같은 기기의 코드 이름입니다. `"Pixel 7"` 같은 제품 이름이 필요하면 `deviceId`를 읽으세요.

## react-native-device-info에서 옮기기

```sh
npx react-native-nitro-device-info migrate
```

이 명령은 import를 함수 이름이 같은 `react-native-nitro-device-info/compat`으로 바꿉니다. 값이 다른 API가 몇 개 있으니 기존 패키지를 지우기 전에 [옮기기 안내](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/api/migration)를 읽으세요.

## 더 알아보기

- [시작하기](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/getting-started), [React 훅](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/react-hooks), [예제](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/examples/basic-usage)
- 설치한 패키지의 `docs/`에 영어 문서가 들어 있습니다.
- Play Integrity, App Attest, DeviceCheck 토큰이 필요하면 별도 패키지인 [react-native-nitro-device-integrity](https://github.com/l2hyunwoo/react-native-nitro-device-integrity/blob/main/README-ko.md)를 사용하세요. 토큰은 백엔드에서 검증해야 합니다.

## 라이선스

MIT
