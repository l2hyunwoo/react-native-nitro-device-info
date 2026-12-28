<p align="center">
  <img src="https://raw.githubusercontent.com/l2hyunwoo/react-native-nitro-device-info/main/docs/docs/public/mascot.png" height="180" alt="Nitro Device Info" />
</p>

# Nitro Device Info 2.x

Read device, battery, network, and app information in React Native, with a migration path from `react-native-device-info`. Built on [Nitro Modules](https://nitro.margelo.com/) v1.

[Documentation](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/) | [한국어](README-ko.md) | [API reference](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/) | [Releases](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases)

[![npm version](https://img.shields.io/npm/v/@nitro-device-info/react-native/next.svg?style=flat-square)](https://www.npmjs.com/package/@nitro-device-info/react-native) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

> **2.x is a prerelease.** The stable package is [`react-native-nitro-device-info`](https://github.com/l2hyunwoo/react-native-nitro-device-info/tree/main) 1.x.

- More than 100 typed properties and methods, plus React hooks that listen to native events.
- Compatibility entry points and a codemod for `react-native-device-info`, `expo-device`, and `expo-application`.
- Runs on iOS, Mac Catalyst, tvOS, Android, and Android TV. On the web, you get the values that a browser can provide.

| Package | Use it in |
| --- | --- |
| [`@nitro-device-info/react-native`](packages/react-native/README.md) | React Native apps |
| [`@nitro-device-info/nitro-ui`](packages/nitro-ui/README.md) | NitroUI apps |
| [`@nitro-device-info/mcp-server`](packages/mcp-server/README.md) | AI coding tools that support MCP |

## Installation

For a React Native app:

```sh
npm install @nitro-device-info/react-native@next \
  react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 \
  nitro-core@1.0.0-nightly.145.g8bde43445887
```

Nitro v1 nightlies do not work with each other, so install exactly these versions of the two Nitro packages.

2.x builds iOS with Swift Package Manager and does not support CocoaPods. Set the iOS deployment target to 16.0 or later first. Then run the command for your app in the app directory:

```sh
# App that uses CocoaPods: commit your changes, then convert it
npx react-native spm add --deintegrate --yes

# App that already uses Swift Package Manager
npx react-native spm update
```

Every native library in your app needs a `Package.swift`, so check them before you convert.

On Android, React Native 0.89 needs [one temporary Gradle setting](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/v2#react-native-089-on-android).

Rebuild the native app. Restarting Metro is not enough, because the native code changed.

| | Minimum | Notes |
| --- | --- | --- |
| React Native | 0.88.0 | Needs React 19.3.0 or later. |
| iOS | 16.0 | Needs Swift Package Manager. |
| tvOS | 16.0 | Needs `react-native-tvos` and [a few extra steps](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/getting-started#tvos-configuration). |
| Android | API 24 | Linked by Gradle. |
| Expo | | Needs a development build. Check the [requirements](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/expo-setup#requirements) first. |
| Web | | See [web support](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/web-support). |

For a NitroUI app, follow the [NitroUI package README](packages/nitro-ui/README.md).

## Quick start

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

`useBatteryLevel()` updates the component when the battery level changes. To read a value once, read a property or call a method, and `await` the methods that return a Promise:

```ts
const version = DeviceInfoModule.version;
const freeBytes = DeviceInfoModule.getFreeDiskStorage(); // number | undefined
const carrier = await DeviceInfoModule.getCarrier(); // string | undefined
```

## Before you use a value

- **Missing values:** when a platform has no value, most APIs return `undefined`, so TypeScript shows you where to handle it. Check [platform support](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/platform-support).
- **Identifiers:** `uniqueId` can change. Do not use it as an account or a permanent device identity.
- **Security:** root and jailbreak checks run on the device and can be bypassed. For tokens that your server verifies, use [`@nitro-device-integrity/react-native`](https://github.com/l2hyunwoo/react-native-nitro-device-integrity/tree/v2).
- **iOS integrity checks:** the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()` always finds nothing until your app [declares five schemes in `Info.plist`](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/device-integrity#declare-the-url-schemes). The other checks run without it.

## Migrate to 2.x

```sh
# react-native-nitro-device-info 1.x
npx -p @nitro-device-info/react-native@next nitro-device-info migrate --from-1x

# react-native-device-info 15.x
npx -p @nitro-device-info/react-native@next nitro-device-info migrate

# expo-device and expo-application
npx -p @nitro-device-info/react-native@next nitro-device-info migrate --expo
```

The command rewrites your imports. Some values differ, so read the guide before you remove the old package: [from 1.x](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/v2) or [from another library](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/migration). If you come from 1.x, remove `react-native-nitro-device-info` before you build, because one Android app cannot contain both.

## Use the docs with AI tools

- [llms.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/llms.txt) and [llms-full.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/llms-full.txt)
- [Skill for coding agents](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/getting-started#coding-agents): `npx skills sync`
- [MCP server](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/mcp-integration): `npx @nitro-device-info/mcp-server@next init`

## Contributing

See [CONTRIBUTING](CONTRIBUTING.md) and the [showcase app](example/showcase/README.md).

## Acknowledgement

- [This Week in React #256](https://thisweekinreact.com/newsletter/256#react-native)
- NativeWeekly [Issue 3](https://nativeweekly.beehiiv.com/p/october-31-2025-issue-3) and [Issue 5](https://nativeweekly.beehiiv.com/p/nov-14-2025-issue-5)
- [The React Native Rewind](https://thereactnativerewind.com/issues-blog-post/a-nitro-revolution-building-games-in-react-native-and-a-new-era-of-navigation)

## License

MIT © [HyunWoo Lee](https://github.com/l2hyunwoo)
