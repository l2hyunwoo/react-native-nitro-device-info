# Introduction

`@nitro-device-info/react-native` reads information about the device and your app, such as the model, battery level, free storage, and app version. You read a property or call a method, and React hooks follow the values that change. The native code is Swift and Kotlin, connected through [Nitro Modules](https://nitro.margelo.com/).

## When to use it {#when-to-use-it}

- **You want values without waiting for a Promise.** Most values are properties or synchronous methods. Only some calls, such as `getIpAddress()`, return a Promise.
- **Your screen has to follow a value.** The [hooks](/guide/react-hooks) for battery and headphones, and for brightness on iOS, listen to native events and do not poll.
- **You are replacing `react-native-device-info`.** The `/compat` entry point has the same function names, so one command changes your imports. A few values differ, and the [Migration Guide](/api/migration) lists the main ones.

Something else can be a better fit:

- An Expo app that needs only the model, OS version, or app version can use `expo-device` and `expo-application`.
- If you only need to know the operating system or its version, `Platform` from React Native can be enough.
- 2.x needs Swift Package Manager on iOS. If your app has to stay on CocoaPods or on `react-native-nitro-modules` 0.x, use the stable package, `react-native-nitro-device-info`.
- NitroUI apps use a separate package, [`@nitro-device-info/nitro-ui`](/guide/v2#nitroui).
- Windows, visionOS, and Expo Go are not supported.

## Start with your task

| Task | Read first |
| --- | --- |
| Install in a React Native app | [Getting Started](/guide/getting-started) |
| Install in an Expo app | [Expo Setup](/guide/expo-setup) |
| Read device information | [Quick Start](/guide/quick-start) |
| Update a component when device state changes | [React Hooks Guide](/guide/react-hooks) |
| Replace `react-native-device-info` | [Migration Guide](/api/migration) |
| Build for web or server rendering | [Web Support](/guide/web-support) |
| Look up a signature or the value that a platform returns | [API Reference](/api/) |
| Use the docs with an AI assistant | [MCP Integration](/guide/mcp-integration) |

## Choose an API entry point

You can import the library from two places. The names and return types are not the same, so do not mix them.

For new code, import `DeviceInfoModule` from the package root:

```typescript
// Native API: named singleton, properties, and methods.
import { DeviceInfoModule } from '@nitro-device-info/react-native';
const model = DeviceInfoModule.model;
const battery = DeviceInfoModule.getBatteryLevel();
```

For code that comes from `react-native-device-info`, import from `/compat`:

```typescript
// Compatibility API: react-native-device-info-style functions.
import DeviceInfo from '@nitro-device-info/react-native/compat';

async function readBattery() {
  return await DeviceInfo.getBatteryLevel();
}
const model = DeviceInfo.getModel();
```

`/compat` matches `react-native-device-info` 15.x. Before you migrate, read [which values are fallback values and what behaves differently](/api/migration#compat-layer-caveats).

## Platforms and return values

- **iOS**: 16.0 or later.
- **tvOS**: 16.0 or later, with `react-native-tvos`. NitroUI apps are not supported on tvOS. See [Platform Support](/api/platform-support).
- **Android**: API 24 (Android 7.0) or later.
- **Web**: You get the values that a browser can provide. Other APIs return fallback values. See [Web Support](/guide/web-support).

These are the minimums of this library. Your React Native and Nitro versions can need a higher one.

Synchronous calls run on the thread that calls them and return the value directly. How long a call takes can vary.

When a platform does not support a value or cannot read it, you get `undefined`, `false`, or an empty collection. Types with a fixed set of strings, such as `DeviceType`, use `"unknown"` instead. Look up the API to see which one it returns, and handle it before you use the result.

## Device information and security

[Local integrity checks](/api/device-integrity) detect root or jailbreak indicators. They are bypassable and do not prove that a device is trustworthy.

For tokens that your backend verifies, use the separate, optional [`@nitro-device-integrity/react-native` package](/api/device-attestation).

To see how a call reaches native code and how to measure it, read [Why Nitro Module](/guide/why-nitro-module).
