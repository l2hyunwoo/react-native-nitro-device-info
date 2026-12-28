# react-native-nitro-device-info

Read device, battery, network, display, and system information in React Native. Most values are properties or synchronous methods, and React hooks follow the values that change. Built on [Nitro Modules](https://nitro.margelo.com/).

[Documentation](https://l2hyunwoo.github.io/react-native-nitro-device-info/) | [API reference](https://l2hyunwoo.github.io/react-native-nitro-device-info/api/) | [한국어](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/README-ko.md)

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

## Install

```sh
npm install react-native-nitro-device-info react-native-nitro-modules
```

iOS needs CocoaPods. 1.x does not support Swift Package Manager, which new React Native 0.89 apps use by default, so [switch the app to CocoaPods first](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/getting-started#ios-configuration). Then install the pods:

```sh
cd ios && pod install
```

Rebuild the native app. Restarting Metro is not enough, because the native code changed.

The package needs iOS 15.1+, tvOS 15.1+ (with `react-native-tvos`), or Android API 24+. Your React Native and Nitro versions can need a higher one. Expo apps need a [development build](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/expo-setup). On the web, you get the values that a browser can provide and [fallback values](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/web-support) for the rest.

## Before you use a value

- When a platform has no value, most APIs return a fallback value such as `"unknown"` or `-1`. The [API reference](https://l2hyunwoo.github.io/react-native-nitro-device-info/api/) lists it for each API.
- On Android, `model` is the device code name, such as `"panther"`. Read `deviceId` for the product name, such as `"Pixel 7"`.

## Move from react-native-device-info

```sh
npx react-native-nitro-device-info migrate
```

The command changes your imports to `react-native-nitro-device-info/compat`, which has the same function names. A few values differ, so read the [migration guide](https://l2hyunwoo.github.io/react-native-nitro-device-info/api/migration) before you remove the old package.

## More

- [Getting started](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/getting-started), [React hooks](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/react-hooks), and [examples](https://l2hyunwoo.github.io/react-native-nitro-device-info/examples/basic-usage)
- The installed package has the same English docs in `docs/`.
- For Play Integrity, App Attest, or DeviceCheck tokens, use the separate package [react-native-nitro-device-integrity](https://github.com/l2hyunwoo/react-native-nitro-device-integrity). Your backend has to verify the tokens.

## License

MIT
