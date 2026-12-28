# API Reference Overview

Find the API for the value you need, and see what it returns when a device has no such value.

## Entry points

Choose the import first. The main API, the compatibility API (`/compat`), and the Expo API (`/compat/expo`) use different names and return types, so an example for one does not work with another.

| Import | Use it for | Example |
| --- | --- | --- |
| `{ DeviceInfoModule }` from `@nitro-device-info/react-native` | New code. Reads values from native properties and methods | `DeviceInfoModule.model` |
| `{ useBatteryLevel }` from `@nitro-device-info/react-native` | React components that follow a changing value | `number \| null` |
| `DeviceInfo` from `@nitro-device-info/react-native/compat` | Code written for `react-native-device-info` 15.x | `DeviceInfo.getModel()` |
| `{ useIsHeadphonesConnected }` from `@nitro-device-info/react-native/compat` | Hooks with the results of `react-native-device-info` | `{ loading, result }` |
| `* as Device` from `@nitro-device-info/react-native/compat/expo` | Code written for `expo-device` and `expo-application` | `Device.modelName` |
| `{ DeviceIntegrityModule }` from `@nitro-device-integrity/react-native` | Device attestation that your server verifies | See [Device Attestation](/api/device-attestation) |

In a NitroUI app, import `DeviceInfoModule` and the hooks from `@nitro-device-info/nitro-ui` instead. The names and results are the same as in the first two rows. That package has no `/compat` entry points and does not work on web or tvOS. See [NitroUI](/guide/v2#nitroui).

`DeviceInfo` from the main entry point is a TypeScript type, so you cannot read values from it. Use `DeviceInfoModule`. If you replace another library, start with the [Migration Guide](/api/migration).

## Native API by task

All of these belong to `DeviceInfoModule`. A name with parentheses is a method. A name without them is a property.

| Task | Example members | Reference |
| --- | --- | --- |
| Identify the model and OS | `deviceId`, `model`, `systemVersion`, `deviceType` | [Core Device Information](/api/device#core-device-information-9-apis) |
| Read identifiers | `uniqueId`, `manufacturer`, `deviceName` | [Core Device Information](/api/device#core-device-information-9-apis) |
| Check hardware | `isTablet`, `isEmulator`, `isiOSAppOnMac`, `isCameraPresent`, `isPinOrFingerprintSet` | [Device Capabilities](/api/device#device-capabilities-10-apis) |
| Support foldables | `getFoldPosture()`, `getIsTabletSized()` | [Device Capabilities](/api/device#device-capabilities-10-apis) |
| Read display information | `getHasNotch()`, `getHasDynamicIsland()`, `getIsLandscape()`, `getBrightness()`, `getRefreshRate()` | [Display & Screen](/api/device#display--screen-9-apis) |
| Read memory and storage | `totalMemory`, `getUsedMemory()`, `totalDiskCapacity`, `getFreeDiskStorage()` | [System Resources](/api/system#system-resources-10-apis) |
| Check heat and memory | `getThermalState()`, `getThermalHeadroom()`, `getAvailableMemory()` | [System Resources](/api/system#system-resources-10-apis) |
| Read battery state | `getBatteryLevel()`, `getPowerState()`, `getChargingState()` | [Battery & Power](/api/system#battery--power-6-apis) |
| Read app metadata | `version`, `buildNumber`, `bundleId`, `getFirstInstallTime()` | [Application Metadata](/api/application#application-metadata-9-apis) |
| Read network information | `getIpAddress()`, `getIpAddressSync()`, `getMacAddress()` | [Network](/api/connectivity#network-7-apis) |
| Read carrier information | `getCarrier()`, `getCarrierSync()`, `mobileCountryCode` | [Carrier Information](/api/connectivity#carrier-information-7-apis) |
| Check audio outputs | `isHeadphonesConnected()`, `getIsWiredHeadphonesConnected()` | [Audio Accessories](/api/connectivity#audio-accessories-4-apis) |
| Check location services | `isLocationEnabled()`, `getIsLocationEnabled()`, `getAvailableLocationProviders()` | [Location Services](/api/connectivity#location-services-3-apis) |
| Check Android features | `apiLevel`, `getHasGms()`, `hasSystemFeature(feature)`, `socModel`, `mediaPerformanceClass` | [Android Platform](/api/platform-specific#android-platform-20-apis) |
| Request Apple DeviceCheck or write an ID to Keychain | `getDeviceToken()`, `syncUniqueId()` | [iOS Platform](/api/platform-specific#ios-platform-2-apis) |
| Read installation information | `installerPackageName`, `getInstallEnvironment()`, `getInstallReferrer()`, `isSideLoadingEnabled()` | [Installation & Distribution](/api/application#installation--distribution-4-apis) |

The table shows examples. The linked pages list every member. To run code when a value changes, see [Event listeners](/api/events).

## Call and return contracts

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

const model: string = DeviceInfoModule.model;
const battery: number | undefined = DeviceInfoModule.getBatteryLevel();

async function readIpAddress(): Promise<string | undefined> {
  return await DeviceInfoModule.getIpAddress();
}
```

- **Property**: Read it without parentheses. The value can change between reads, for example when the user renames the device. `readonly` only means that you cannot assign to it.
- **Synchronous method**: Call it without `await`. Some methods ask the OS for the value, so they can take longer than a property read.
- **Promise-based method**: Use `await` in an async function. `getDeviceToken()` can reject, so catch the error there.
- **React hook**: Call it in a React component or in your own hook. The first render has no value yet. See the [Hooks API](/api/hooks).

Memory and storage are in bytes. Battery level and brightness are numbers from `0` to `1`.

### Fallback values {#fallback-values}

When a platform or a device has no value for an API, the API returns a fallback value and does not throw. The exception is `getDeviceToken()`, which rejects.

| Return type | Usual fallback value |
| --- | --- |
| A type with `undefined`, such as `string \| undefined` | `undefined` |
| `boolean` | `false` |
| `string`, and types such as `BatteryState` | `"unknown"` |
| `number` | `-1`. This happens only on web, for `totalMemory`, `getUptime()`, and `startupTime` |
| Array | `[]` |

Most APIs that can miss a value have `undefined` in their type, so TypeScript tells you where to handle it. In 1.x, these APIs returned values such as `"unknown"` and `-1`. `false` can also mean that the platform cannot answer. The section of each API tells you which value it returns. Hooks can differ from getters: without a battery level, `getBatteryLevel()` returns `undefined` and `useBatteryLevel()` returns `null`.

## Availability badges

Badges under each API show where and since when it works. In tables, each row has its own badges.

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

| Badge | Meaning |
| --- | --- |
| **Since v…** | The first 1.x npm release with this API in its current form (property or method). Older releases can return another type, or work on fewer platforms. |
| **iOS / Android** | Works on this OS version or later. The number is the OS version, not the package version. `(since v…)` in this badge means that this platform got a working implementation in a later release. |
| **Limited** | Works with restrictions, for example an estimate or a value that only some browsers give. Read the section before you use the result. |
| **Fallback** | Not supported. The API returns its [fallback value](#fallback-values). |
| **Rejects** | Not supported. The Promise rejects. |

- The package needs iOS 16.0+ and Android API 24+. Your React Native or Nitro version can need a higher version.
- **tvOS and Mac Catalyst** have no badges. [Platform Support](/api/platform-support) shows which APIs return a fallback value there.
- **Web** works with `@nitro-device-info/react-native`. `Web: limited` means that the value comes from the browser. You still get the fallback value when the browser does not have the API, when it blocks the API, or during server rendering.

### Versions {#version-evidence}

To see what each 2.x prerelease added, read the [changelog](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/packages/react-native/CHANGELOG.md). [Values that changed](/guide/v2#values-that-changed) lists the differences from 1.x.

## Platform and security limits

Support differs by platform even for APIs in the same group, so check the badges of each API. For browsers, see [Web Support](/guide/web-support).

[Local device integrity](/api/device-integrity) checks in this package are bypassable heuristics. [Device attestation](/api/device-attestation) requires the separate `@nitro-device-integrity/react-native` package and backend verification.

### Google Play Data safety {#data-safety}

The [Data safety form](https://support.google.com/googleplay/android-developer/answer/10787469) asks about data, not permissions. Declare a value if your app, or an SDK in it, sends it off the device or shares it with another app. You are responsible for the answer; this table is a starting point.

| API | Data type to check |
| --- | --- |
| `getMacAddress()`, `androidId`, `uniqueId`, `serialNumber` | Device or other IDs |
| `getIpAddress()` | Approximate location, if you use it to estimate the location |
| Battery, memory, and storage values | Diagnostics, if you use them to measure performance |
| `getInstallReferrer()`, carrier values | Not in the list of the form. Decide by how you use them |

### Features that this package does not include {#not-included}

| You need | Use |
| --- | --- |
| Root, jailbreak, or mock location checks that a server can verify | [`@nitro-device-integrity/react-native`](/api/device-attestation) |
| Network type and connection changes | `@react-native-community/netinfo` |
| Time zone and automatic time settings | `react-native-localize` |
| Position and size of the display cutout | `react-native-safe-area-context` (safe area insets) |
| Phone number | Ask the user |

## Types and source

Import types such as `DeviceInfo`, `PowerState`, and `DeviceType` with `import type`. [Type Definitions](/api/types) lists all of them.

This website describes the version that is on npm. If you installed an older release, check the type declarations in your `node_modules`. All signatures come from [`DeviceInfo.nitro.ts`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/packages/core/src/DeviceInfo.nitro.ts).
