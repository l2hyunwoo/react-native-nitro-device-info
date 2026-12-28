# @nitro-device-info/nitro-ui

Read device, battery, network, display, and system information in NitroUI apps. It has the same `DeviceInfoModule` API and runtime hooks as [`@nitro-device-info/react-native`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/packages/react-native/README.md).

[Documentation](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/v2#nitroui) | [API reference](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/)

```ts
import { DeviceInfoModule } from '@nitro-device-info/nitro-ui';

const model = DeviceInfoModule.model;
const battery = DeviceInfoModule.getBatteryLevel(); // 0 to 1, or undefined
```

To follow a value that changes, use a hook such as `useBatteryLevel()`.

## Install

This is a prerelease, so install it with the `next` tag:

```sh
bun add @nitro-device-info/nitro-ui@next
```

You need `nitro-ui-core` `>=0.8.0 <0.9.0`, React 19.3.0 or later, and iOS 16.0 or later.

You do not have to add any code to your app. `nitro-ui prepare` links the package. Rebuild the app after you install it:

```sh
bun run ios
bun run android
```

## Before you use a value

- When a platform has no value, most APIs return `undefined`, so TypeScript shows you where to handle it.
- The package has no web version, Expo plugin, or `/compat` entry points, and it does not support tvOS.
- On iOS, the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()` always finds nothing until your app [declares five schemes in `Info.plist`](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/device-integrity#declare-the-url-schemes). The other checks run without it.

See the [2.x guide](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/v2) for the version table and the values that changed since 1.x.

## License

MIT
