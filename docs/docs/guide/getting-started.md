# Getting Started

Install `@nitro-device-info/react-native`, rebuild your native app, and check that you can read a value. If you use Expo, follow [Expo Setup](/guide/expo-setup) instead.

## Requirements {#prerequisites}

- **React Native**: 0.88.0 or later
- **React**: 19.3.0 or later
- **iOS**: 16.0 or later, in an app that uses Swift Package Manager (SPM)
- **tvOS**: 16.0 or later, with `react-native-tvos`
- **Android**: `minSdkVersion` 24 (Android 7.0) or higher
- **Node.js**: The version that your React Native version needs

These are the minimums of this library. React Native or Nitro can need a higher one.

## Installation

Install the library together with the two Nitro packages that it needs:

```bash
# npm
npm install @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887

# yarn
yarn add @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887

# pnpm
pnpm add @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887
```

> **Important**: Nitro v1 nightlies do not work with each other, so install `react-native-nitro-modules` and `nitro-core` at exactly `1.0.0-nightly.145.g8bde43445887`.

If you build with NitroUI instead of React Native, install `@nitro-device-info/nitro-ui@next` (`bun add @nitro-device-info/nitro-ui@next`) and follow the [NitroUI section of the 2.x guide](/guide/v2#nitroui).

## Platform Setup

### iOS Configuration

2.x builds iOS with Swift Package Manager (SPM) and does not support CocoaPods. First set the iOS deployment target of your app to 16.0 or later. Then run the command for your app in the app directory:

```sh
# App that uses CocoaPods: commit your changes, then convert it
npx react-native spm add --deintegrate --yes

# App that already uses Swift Package Manager
npx react-native spm update
```

The first command removes CocoaPods from the app, and every native dependency then needs a `Package.swift`. The [2.x guide](/guide/v2#react-native) explains what the conversion changes.

### tvOS Configuration

<span class="rp-badge rp-badge--tip">Since v2.0.0-next.9</span>

Skip this section if you do not build for tvOS.

React Native itself does not support tvOS. Use [`react-native-tvos`](https://github.com/react-native-tvos/react-native-tvos) in its place in the `package.json` of your app. This library is tested with `0.89.0-0`:

```json
{
  "dependencies": {
    "react-native": "npm:react-native-tvos@0.89.0-0"
  }
}
```

1. In the Xcode project, set both `TVOS_DEPLOYMENT_TARGET` and `IPHONEOS_DEPLOYMENT_TARGET` to 16.0 or later. `react-native spm` reads the iOS value, also for a tvOS app.
2. Put the prebuilt tvOS files of `react-native-tvos` in the cache of `react-native spm`. In `react-native-tvos` 0.89.0-0, the command looks for them in the Maven group of React Native and stops with a 404 error. Copy [`spm-artifacts.sh`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/.github/fixtures/tvos/spm-artifacts.sh) into the app directory and run `bash spm-artifacts.sh`. It downloads the debug and release files.
3. Set up the Swift packages as on iOS, and build the app for tvOS.

Some APIs have no value on tvOS. See [Platform Support](/api/platform-support). `@nitro-device-info/nitro-ui` does not run on tvOS, because NitroUI has no tvOS support.

### Android Configuration

**React Native 0.89:** add the temporary C++ flags from the [2.x guide](/guide/v2#react-native-089-on-android) to `android/build.gradle`. Without them, `react-native-nitro-modules` does not build. React Native 0.88 does not need them.

Gradle links the library when you rebuild the app.

A few APIs need a permission or another library in your app. For example, `getHasGms()` returns `false` without [`play-services-base`](/api/platform-specific#gethasgms-boolean). The [API Reference](/api/) says so where it applies.

### Expo apps

Use a development build or EAS Build. Expo Go does not contain the native code of this library. [Expo Setup](/guide/expo-setup) covers installation, native configuration, and rebuilding.

## Rebuild the app {#rebuild-the-app}

Build and install the native app again. Restarting Metro is not enough, because the native code changed:

```sh
npx react-native run-ios
npx react-native run-android
```

Do this each time you install or update this library or one of the Nitro packages.

## Verify Installation

Add this code to your app, for example at the top of `App.tsx`:

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

console.log('Device ID:', DeviceInfoModule.deviceId);
console.log('Brand:', DeviceInfoModule.brand);
console.log('System Version:', DeviceInfoModule.systemVersion);
```

If the console shows the values of your device, the library is installed. If you get an error instead, rebuild the native app first.

Continue with the [Quick Start](/guide/quick-start).

## Coding agents {#coding-agents}

From 2.0.0-next.9, the package contains a [skill](https://agentskills.io) for coding agents. The skill tells an agent when to use the library and when not to, which mistakes are common, and how to migrate. It matches the version that you installed. Agents do not look inside `node_modules`, so link the skill into your project:

```sh
npx skills sync
```

This links the skills of all your dependencies into `.agents/skills`. Review them before use. Run the command again after you add a package.

If you are moving from `react-native-device-info`, the `check` command in the package lists some of the calls whose value changes. The [Migration Guide](/api/migration#4-review-the-documented-caveats) has the full steps. The command only reads files:

```sh
npx -p @nitro-device-info/react-native nitro-device-info check
```

## iOS privacy manifest {#ios-privacy-manifest}

Apple requires apps and SDKs to declare why they use certain APIs. This library comes with that declaration, so you do not have to copy a file or turn on a config plugin option. You do have to keep to the uses that it declares.

The Swift package has `ios/PrivacyInfo.xcprivacy` as a resource of the `NitroDeviceInfo` target. Xcode copies the resource bundle of that target into the app when it builds the package.

It is packaged in the same way as in [Expo Device](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-device/ios/ExpoDevice.podspec#L23), with the reasons that match the APIs of this library:

| API category | Library APIs | Declared reasons |
| --- | --- | --- |
| File timestamp | `getFirstInstallTime()` and `getLastUpdateTime()` read metadata inside the app container. `firstInstallTimeSync` reads metadata on its first access, then returns a cached value; `lastUpdateTimeSync` returns `undefined` on iOS. | `C617.1`, also used by [Expo Application](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-application/ios/PrivacyInfo.xcprivacy) |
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

After you build or archive the iOS app, check that the `PrivacyInfo.xcprivacy` of the library is in it. For example, run `find <YourApp>.app -path '*NitroDeviceInfo*' -name PrivacyInfo.xcprivacy`.

## Next Steps

- [Quick Start](/guide/quick-start): read your first values
- [Examples](/examples/basic-usage): code for common tasks
- [API Reference](/api/): all properties, methods, and hooks
- [Migration Guide](/api/migration): move from `react-native-device-info`
