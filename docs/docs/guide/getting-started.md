# Getting Started

This guide will help you install and configure `@nitro-device-info/react-native` in your React Native project.

## Prerequisites

Before installing, ensure your project meets these requirements:

- **React Native**: 0.88.0 or higher
- **iOS**: Deployment target 16.0 or higher
- **tvOS**: Deployment target 16.0 or higher, with `react-native-tvos`
- **Android**: minSdkVersion 24 or higher (Android 7.0 Nougat)
- **Node.js**: Follow your React Native toolchain requirements. Repository development uses Node.js 22.

The platform values above are this library’s native build settings. React Native or Nitro can require a higher minimum.

## Installation

Install the library and its peer dependency using your preferred package manager:

```bash
# npm
npm install @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887

# yarn
yarn add @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887

# pnpm
pnpm add @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887
```

For a NitroUI app, install `@nitro-device-info/nitro-ui@next` instead (`bun add @nitro-device-info/nitro-ui@next`). See the [2.x guide](/guide/v2).

> **Important**: Install exactly `react-native-nitro-modules` and `nitro-core` `1.0.0-nightly.145.g8bde43445887`. Nitro v1 nightlies are not compatible with each other.

## Platform Setup

### iOS Configuration

Nitro v1 builds iOS with Swift Package Manager. Set the iOS deployment target to 16.0 or later first. Then set up the Swift packages from the app directory:

```sh
# App that uses CocoaPods: commit your changes, then convert it
npx react-native spm add --deintegrate --yes

# App that already uses Swift Package Manager
npx react-native spm update
```

See the [2.x guide](/guide/v2#react-native) for what the conversion changes.

Rebuild the iOS app after you set up the packages. Restarting Metro alone does not install native code.

### tvOS Configuration

<span class="rp-badge rp-badge--warning">Unreleased</span>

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

NitroUI has no tvOS support, so `@nitro-device-info/nitro-ui` does not run on tvOS. See [Platform Support](/api/platform-support) for the APIs without a value on tvOS.

### iOS Privacy Manifest

The Swift package ships `ios/PrivacyInfo.xcprivacy` as a resource of the `NitroDeviceInfo` target. Xcode copies the resource bundle of that target into the app when it builds the package. No privacy-specific config plugin option or manual copy into the app target is needed.

The declarations follow the resource-bundle pattern used by [Expo Device](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-device/ios/ExpoDevice.podspec#L23), with reasons selected for the APIs this library uses:

| API category | Library APIs | Declared reasons |
| --- | --- | --- |
| File timestamp | `getFirstInstallTime()` and `getLastUpdateTime()` read metadata inside the app container. `firstInstallTimeSync` reads metadata on its first access, then returns a cached value; `lastUpdateTimeSync` returns `undefined` on iOS. | `C617.1`, also used by [Expo Application](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-application/ios/PrivacyInfo.xcprivacy) |
| Disk space | `totalDiskCapacity`, `getFreeDiskStorage()` and their legacy variants | `E174.1`, `85F4.1`, also used by [Expo FileSystem](https://github.com/expo/expo/blob/5729befbfdb34e4be8880c19b3c5eff99bd04795/packages/expo-file-system/ios/PrivacyInfo.xcprivacy) |
| System boot time | `getUptime()` for elapsed time between app events or timers; `startupTime` for converting app-event uptime into an absolute timestamp | `35F9.1` for elapsed time/timers; `8FFB.1` for app-event timestamps |

These reasons have [Apple-defined usage limits](https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api). Disk-space data is for visible storage information or storage-dependent app behavior, with restrictions on sending it off-device.

On iOS, the supported uses of `getUptime()` and `startupTime` are limited to the app-event timing purposes in the table. Raw device uptime and boot timestamps must not be displayed or collected as general device information, sent off-device, or used for fingerprinting. Under `35F9.1`, only elapsed time between events within the app may be sent off-device. Under `8FFB.1`, only the resulting absolute timestamps of events within the app may be sent off-device. See the [timing API examples](../api/system.md#getuptime-number). Expo Device also declares `35F9.1`, but its declaration does not authorize broader usage of these APIs.

The library declares no collected data or tracking of its own. Your app remains responsible for declarations covering its own data collection, tracking, and other SDKs. Do not use these APIs for device fingerprinting.

After building or archiving the iOS app, verify that the app contains the library's `PrivacyInfo.xcprivacy`. For example, run `find <YourApp>.app -path '*NitroDeviceInfo*' -name PrivacyInfo.xcprivacy`. Existing app-level privacy manifests can remain in place.

### Android Configuration

**React Native 0.89:** add the temporary C++ flags from the [2.x guide](/guide/v2#react-native-089-on-android) to `android/build.gradle`. Without them, `react-native-nitro-modules` does not build.

Gradle autolinking registers the library when you rebuild your Android app. Permission-dependent APIs can still require configuration; see [Expo Setup](/guide/expo-setup).

### Expo apps

Use a development build or EAS Build. Expo Go does not include this native module. Follow [Expo Setup](/guide/expo-setup) for installation, native configuration, and rebuilding.

## Coding agents {#coding-agents}

Versions after 2.0.0-next.8 contain a `check` command and a [skill](https://agentskills.io) for coding agents. The skill matches the installed version: when to use the library, common mistakes, and how to migrate. Agents do not look inside `node_modules`, so link it into your project:

```sh
npx skills sync
```

This links the skills of all your dependencies into `.agents/skills`. Review them before use. Run the command again after you add a package.

## Verify Installation

To verify the installation was successful, add this code to your app:

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

console.log('Device ID:', DeviceInfoModule.deviceId);
console.log('Brand:', DeviceInfoModule.brand);
console.log('System Version:', DeviceInfoModule.systemVersion);
```

If you see device information logged to the console, the installation was successful!

## Next Steps

Now that you have the library installed, check out the [Quick Start](/guide/quick-start) guide to learn how to use it in your app.

You can also:
- Explore the [API Reference](/api/) for all available methods
- View [Examples](/examples/basic-usage) for common use cases
- Check out the [Migration Guide](/api/migration) if coming from `react-native-device-info`
