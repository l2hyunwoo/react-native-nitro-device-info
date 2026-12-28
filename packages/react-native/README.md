# @nitro-device-info/react-native

Read device, battery, network, display, and system information in React Native. Most values are properties or synchronous methods, and React hooks follow the values that change. Built on [Nitro Modules](https://nitro.margelo.com/) v1.

[Documentation](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/) | [API reference](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/) | [한국어](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/packages/react-native/README-ko.md)

> This is the 2.x prerelease of `react-native-nitro-device-info`. The API names are mostly the same, but [some values changed](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/v2#values-that-changed). For NitroUI apps, use [`@nitro-device-info/nitro-ui`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/packages/nitro-ui/README.md).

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

## Install

```sh
npm install @nitro-device-info/react-native@next \
  react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 \
  nitro-core@1.0.0-nightly.145.g8bde43445887
```

Nitro v1 nightlies do not work with each other, so install exactly these versions of the two Nitro packages. You need React Native 0.88.0 or later and React 19.3.0 or later.

**iOS 16.0+:** 2.x builds iOS with Swift Package Manager and does not support CocoaPods. Set the iOS deployment target to 16.0 or later first. Then run the command for your app in the app directory:

```sh
# App that uses CocoaPods: commit your changes, then convert it
npx react-native spm add --deintegrate --yes

# App that already uses Swift Package Manager
npx react-native spm update
```

Every native library in your app needs a `Package.swift`, so check them before you convert.

**Android API 24+:** React Native 0.89 needs [one temporary Gradle setting](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/v2#react-native-089-on-android).

**tvOS 16.0+:** Use `react-native-tvos` and follow [a few extra steps](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/getting-started#tvos-configuration).

**Expo:** Use a development build, and check the [requirements](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/expo-setup#requirements) first.

Then rebuild the native app. Restarting Metro is not enough, because the native code changed. On the web, you get [the values that a browser can provide](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/web-support).

## Before you use a value

- When a platform has no value, most APIs return `undefined`, so TypeScript shows you where to handle it.
- On Android, `model` is the product name, such as `"Pixel 7"`, and `deviceId` is the board name. These are [other values than in 1.x](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/v2#android-model-values).
- On iOS, the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()` always finds nothing until your app [declares five schemes in `Info.plist`](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/device-integrity#declare-the-url-schemes). The other checks run without it.

## Move to 2.x

```sh
# react-native-nitro-device-info 1.x
npx -p @nitro-device-info/react-native@next nitro-device-info migrate --from-1x

# react-native-device-info 15.x
npx -p @nitro-device-info/react-native@next nitro-device-info migrate

# expo-device and expo-application
npx -p @nitro-device-info/react-native@next nitro-device-info migrate --expo
```

The command changes your imports. Some values differ, so read the guide before you remove the old package: [from 1.x](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/v2) or [from another library](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/migration). If you come from 1.x, remove `react-native-nitro-device-info` before you build, because one Android app cannot contain both.

## More

- [Getting started](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/getting-started), [React hooks](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/react-hooks), and [examples](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/examples/basic-usage)
- For Play Integrity, App Attest, or DeviceCheck tokens, use the separate package [`@nitro-device-integrity/react-native`](https://github.com/l2hyunwoo/react-native-nitro-device-integrity/tree/v2). Your backend has to verify the tokens.

## License

MIT
