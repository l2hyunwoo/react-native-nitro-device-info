---
description: "Install react-native-nitro-device-info and Nitro Modules, set up iOS, Android, and tvOS, and verify it."
---

# Getting Started

Install `react-native-nitro-device-info`, rebuild your native app, and check that you can read a value. If you use Expo, follow [Expo Setup](/guide/expo-setup) instead.

## Requirements {#prerequisites}

- **React Native**: This library sets no minimum version. Use one that your version of Nitro Modules supports. The repository examples use React Native 0.89.1.
- **iOS**: 15.1 or later, in an app that uses CocoaPods
- **tvOS**: 15.1 or later, with `react-native-tvos`
- **Android**: `minSdkVersion` 24 (Android 7.0) or higher
- **Node.js**: The version that your React Native version needs

These are the minimums of this library. React Native or Nitro can need a higher one.

## Installation

Install the library together with Nitro Modules:

```bash
# npm
npm install react-native-nitro-device-info react-native-nitro-modules

# yarn
yarn add react-native-nitro-device-info react-native-nitro-modules

# pnpm
pnpm add react-native-nitro-device-info react-native-nitro-modules
```

This page describes these versions:

| Package | Version |
| --- | --- |
| `react-native-nitro-device-info` | `1.13.0` |
| `react-native-nitro-modules` (required peer) | `>=0.35.0 <1.0.0` |
| `react-native` (peer) | `*` |
| `react` (peer) | `*` |

A peer is a package that your app has to install itself. `*` means that this library accepts any version, but your Nitro Modules version can still need a minimum React Native version.

## Platform Setup

### iOS Configuration

**1.x needs CocoaPods.** It does not support Swift Package Manager (SPM), because `react-native-nitro-modules` 0.x has no `Package.swift`. New React Native 0.89 apps use SPM by default, so check this before you install the pods.

To create a new app with CocoaPods:

```sh
npx @react-native-community/cli init MyApp --skip-spm
```

To switch an existing app from SPM to CocoaPods, run this in the app directory:

```sh
npx react-native spm deinit
```

When your app uses CocoaPods, install the pods:

```sh
cd ios && pod install && cd ..
```

### tvOS Configuration

<span class="rp-badge rp-badge--tip">Since v1.12.0</span>

Skip this section if you do not build for tvOS.

React Native itself does not support tvOS. Use [`react-native-tvos`](https://github.com/react-native-tvos/react-native-tvos) in its place in the `package.json` of your app:

```json
{
  "dependencies": {
    "react-native": "npm:react-native-tvos@<version>"
  }
}
```

In `ios/Podfile`, set the platform to tvOS. Then install the pods as on iOS:

```ruby
platform :tvos, min_ios_version_supported
```

CocoaPods leaves out a library without tvOS support and prints no error. If the module is missing when you run the app, check that `ios/Podfile.lock` lists `NitroDeviceInfo`.

Some APIs have no value on tvOS. See [Platform Support](/api/platform-support).

### Android Configuration

You do not have to change any Android files. Gradle links the library when you rebuild the app.

A few APIs need a permission or another library in your app. For example, `getHasGms()` returns `false` without [`play-services-base`](/api/platform-specific#gethasgms-boolean). The [API Reference](/api/) says so where it applies.

### Expo apps

Use a development build or EAS Build. Expo Go does not contain the native code of this library. [Expo Setup](/guide/expo-setup) covers installation, native configuration, and rebuilding.

## Rebuild the app {#rebuild-the-app}

Build and install the native app again. Restarting Metro is not enough, because the native code changed:

```sh
npx react-native run-ios
npx react-native run-android
```

Do this each time you install or update this library or Nitro Modules.

## Verify Installation

Add this code to your app, for example at the top of `App.tsx`:

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

console.log('Device ID:', DeviceInfoModule.deviceId);
console.log('Brand:', DeviceInfoModule.brand);
console.log('System Version:', DeviceInfoModule.systemVersion);
```

If the console shows the values of your device, the library is installed. If you get an error instead, rebuild the native app first.

Continue with the [Quick Start](/guide/quick-start).

## Coding agents {#coding-agents}

From 1.13.0, the package contains a [skill](https://agentskills.io) for coding agents. The skill tells an agent when to use the library and when not to, which mistakes are common, and how to migrate. It matches the version that you installed. Agents do not look inside `node_modules`, so link the skill into your project:

```sh
npx skills sync
```

This links the skills of all your dependencies into `.agents/skills`. Review them before use. Run the command again after you add a package.

If you are moving from `react-native-device-info`, the `check` command in the package lists some of the calls whose value changes. The [Migration Guide](/api/migration#4-review-the-documented-caveats) has the full steps. The command only reads files:

```sh
npx react-native-nitro-device-info check
```

## iOS privacy manifest {#ios-privacy-manifest}

Apple requires apps and SDKs to declare why they use certain APIs. This library comes with that declaration, so you do not have to copy a file or turn on a config plugin option. You do have to keep to the uses that it declares.

> **v1.9.0**: The manifest is included from `1.9.0`. It is not in `1.8.3`. See [PR #144](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/144).

The pod puts `ios/PrivacyInfo.xcprivacy` in `NitroDeviceInfo_privacy.bundle`, and CocoaPods copies this bundle into the app. The same happens when Expo prebuild or EAS Build installs the pod.

It is packaged in the same way as in [Expo Device](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-device/ios/ExpoDevice.podspec#L23), with the reasons that match the APIs of this library:

| API category | Library APIs | Declared reasons |
| --- | --- | --- |
| File timestamp | `getFirstInstallTime()` and `getLastUpdateTime()` read metadata inside the app container. `firstInstallTimeSync` reads metadata on its first access, then returns a cached value; `lastUpdateTimeSync` returns `-1` on iOS. | `C617.1`, also used by [Expo Application](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-application/ios/PrivacyInfo.xcprivacy) |
| Disk space | `totalDiskCapacity`, `getFreeDiskStorage()` and their legacy variants | `E174.1`, `85F4.1`, also used by [Expo FileSystem](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-file-system/ios/PrivacyInfo.xcprivacy) |
| System boot time | `getUptime()` for elapsed time between app events or timers; `startupTime` for converting app-event uptime into an absolute timestamp | `35F9.1` for elapsed time/timers; `8FFB.1` for app-event timestamps |

Apple [limits what you can do](https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api) under each reason:

- **Disk space**: Use it to show storage information to the user or for app behavior that depends on storage. Sending it off the device is restricted.
- **`getUptime()` and `startupTime`**: On iOS, use them only for the app-event timing in the table. Do not display or collect raw device uptime or boot timestamps as general device information, send them off the device, or use them for fingerprinting.
  - Under `35F9.1`, only elapsed time between events within the app may be sent off the device.
  - Under `8FFB.1`, only the resulting absolute timestamps of events within the app may be sent off the device.
  - Expo Device also declares `35F9.1`, but that does not allow broader use of these APIs. See the [timing API examples](../api/system.md#getuptime-number).
- **All of these APIs**: Do not use them for device fingerprinting.

The library declares no collected data or tracking of its own. You still have to declare the data that your app collects, its tracking, and what other SDKs need. If your app already has a privacy manifest, you can keep it.

After you build or archive the iOS app, check that it contains `NitroDeviceInfo_privacy.bundle/PrivacyInfo.xcprivacy`.

## Next Steps

- [Quick Start](/guide/quick-start): read your first values
- [Examples](/examples/basic-usage): code for common tasks
- [API Reference](/api/): all properties, methods, and hooks
- [Migration Guide](/api/migration): move from `react-native-device-info`
