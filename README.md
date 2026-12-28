<p align="center">
  <img src="https://raw.githubusercontent.com/l2hyunwoo/react-native-nitro-device-info/main/docs/docs/public/mascot.png" height="180" alt="Nitro Device Info" />
</p>

# react-native-nitro-device-info

Read device, battery, network, and app information in React Native, with a migration path from `react-native-device-info`. Built on [Nitro Modules](https://nitro.margelo.com/).

[Documentation](https://l2hyunwoo.github.io/react-native-nitro-device-info/) | [한국어](README-ko.md) | [API reference](https://l2hyunwoo.github.io/react-native-nitro-device-info/api/) | [Releases](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases)

[![npm version](https://img.shields.io/npm/v/react-native-nitro-device-info.svg?style=flat-square)](https://www.npmjs.com/package/react-native-nitro-device-info) [![npm downloads](https://img.shields.io/npm/dm/react-native-nitro-device-info.svg?style=flat-square)](https://www.npmjs.com/package/react-native-nitro-device-info) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

- More than 100 typed properties and methods, plus React hooks that listen to native events.
- Compatibility entry points and a codemod for `react-native-device-info`, `expo-device`, and `expo-application`.
- Runs on iOS, Mac Catalyst, tvOS, Android, and Android TV. Web builds get fallback values.

## Installation

```sh
npm install react-native-nitro-device-info react-native-nitro-modules
```

iOS needs CocoaPods. New React Native 0.89 apps use Swift Package Manager by default, so [switch the app to CocoaPods first](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/getting-started#ios-configuration). Then install the pods:

```sh
cd ios && pod install
```

Rebuild the native app. Restarting Metro is not enough, because the native code changed. `react-native-nitro-modules` >=0.35.0 <1.0.0 is a required peer dependency.

| Platform | Minimum | Notes |
| --- | --- | --- |
| iOS, Mac Catalyst | 15.1 | Needs CocoaPods. |
| tvOS | 15.1 | Needs [`react-native-tvos`](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/getting-started#tvos-configuration). |
| Android, Android TV | API 24 | Linked by Gradle. |
| Expo | | Needs a development build. See [Expo setup](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/expo-setup). |
| Web | | Returns [fallback values](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/web-support). |

## Quick start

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

`useBatteryLevel()` updates the component when the battery level changes. To read a value once, read a property or call a method, and `await` the methods that return a Promise:

```ts
const version = DeviceInfoModule.version;
const freeBytes = DeviceInfoModule.getFreeDiskStorage();
const carrier = await DeviceInfoModule.getCarrier();
```

## Before you use a value

- **Android model names:** `model` is the device code name, such as `"panther"`. Read `deviceId` for the product name, such as `"Pixel 7"`.
- **Fallback values:** when a platform has no value, most APIs return `"unknown"`, `-1`, `false`, or an empty list. Check [platform support](https://l2hyunwoo.github.io/react-native-nitro-device-info/api/platform-support).
- **Identifiers:** `uniqueId` can change. Do not use it as an account or a permanent device identity.
- **Security:** root and jailbreak checks run on the device and can be bypassed. For tokens that your server verifies, use [`react-native-nitro-device-integrity`](https://github.com/l2hyunwoo/react-native-nitro-device-integrity).

## Migrate from another library

```sh
# react-native-device-info 15.x
npx react-native-nitro-device-info migrate

# expo-device and expo-application
npx react-native-nitro-device-info migrate --expo
```

The command rewrites your imports. Some values differ, so read the [migration guide](https://l2hyunwoo.github.io/react-native-nitro-device-info/api/migration) before you remove the old package.

The next major version changes what some APIs return when there is no value. See [Prepare for 2.x](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/prepare-for-v2).

## Use the docs with AI tools

- [llms.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/llms.txt) and [llms-full.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/llms-full.txt)
- [Skill for coding agents](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/getting-started#coding-agents): `npx skills sync`
- [MCP server](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/mcp-integration): `npx @react-native-nitro-device-info/mcp-server init`

## Contributing

See [CONTRIBUTING](CONTRIBUTING.md), the [showcase app](example/showcase/README.md), and the [benchmark app](example/benchmark/README.md).

## Acknowledgement

- [This Week in React #256](https://thisweekinreact.com/newsletter/256#react-native)
- NativeWeekly [Issue 3](https://nativeweekly.beehiiv.com/p/october-31-2025-issue-3) and [Issue 5](https://nativeweekly.beehiiv.com/p/nov-14-2025-issue-5)
- [The React Native Rewind](https://thereactnativerewind.com/issues-blog-post/a-nitro-revolution-building-games-in-react-native-and-a-new-era-of-navigation)

## License

MIT © [HyunWoo Lee](https://github.com/l2hyunwoo)
