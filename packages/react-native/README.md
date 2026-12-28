# @nitro-device-info/react-native

Device information for React Native on Nitro v1. Includes device, battery, network, display, and system APIs, React hooks, a web fallback, and an Expo config plugin. This is the 2.x prerelease of `react-native-nitro-device-info` with the same API. On Android, `model` and `deviceId` return [other values than in 1.x](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/docs/docs/guide/v2.md#android-model-values).

```sh
npm install @nitro-device-info/react-native@next \
  react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 \
  nitro-core@1.0.0-nightly.145.g8bde43445887
```

Nitro v1 builds iOS with Swift Package Manager. Set the iOS deployment target to 16.0 or later, run `npx react-native spm add --deintegrate --yes` in the app directory to convert a CocoaPods app (or `npx react-native spm update` if the app already uses Swift Package Manager), and rebuild the native app. tvOS 16.0 and later works with `react-native-tvos` and [a few extra steps](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/docs/docs/guide/getting-started.md#tvos-configuration). Android supports API 24 and later. React Native 0.88.0 or later is required. On Android, React Native 0.89 needs [one temporary Gradle setting](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/docs/docs/guide/v2.md#react-native-089-on-android). For Expo, add `"@nitro-device-info/react-native"` to `plugins` in `app.json` and run a prebuild.

On iOS, the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()` always finds nothing until your app [declares five schemes in `Info.plist`](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/device-integrity#declare-the-url-schemes). The other checks run without it.

See the [2.x guide](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/docs/docs/guide/v2.md) for the version table, the NitroUI package, and migration from 1.x. See the [API documentation](https://l2hyunwoo.github.io/react-native-nitro-device-info/api/) for method signatures and platform support.
