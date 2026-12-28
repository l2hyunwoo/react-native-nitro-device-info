# API Reference Overview

Choose the API entry point before copying an example. The root API and `/compat` API have different names and return types.

## Entry points

| Import | Purpose | Example |
| --- | --- | --- |
| `{ DeviceInfoModule }` from `@nitro-device-info/react-native` | Native properties and methods | `DeviceInfoModule.model` |
| `DeviceInfo` from `@nitro-device-info/react-native/compat` | `react-native-device-info` 15.x-style functions | `DeviceInfo.getModel()` |
| `* as Device` from `@nitro-device-info/react-native/compat/expo` | `expo-device` and `expo-application` names and types | `Device.modelName` |
| `{ useBatteryLevel }` from `@nitro-device-info/react-native` | React hook returning a value | `number \| null` |
| `{ useIsHeadphonesConnected }` from `@nitro-device-info/react-native/compat` | Compatibility hook result | `{ loading, result }` |
| `{ DeviceIntegrityModule }` from `@nitro-device-integrity/react-native` | Device attestation with backend verification | See [Device Attestation](/api/device-attestation) |

`DeviceInfo` from the root is a TypeScript type. It is not a default runtime object. See [Migration](/api/migration) for compatibility caveats.

## Availability badges

Each API section shows its introduction version and current platform behavior. Grouped properties have badges in their table rows.

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

- **Since** identifies the first published release with this member name and property or method form. Earlier releases may have different return types or behavior. It does not mean that every platform implemented the feature in that release.
- **iOS / Android** identifies a functional native implementation. The number is an OS minimum, not a package version. A separate `since v…` inside the platform badge identifies a later functional implementation. The current core package requires iOS 16.0+ and Android API 24+; dependencies can raise these minimums.
- **tvOS and Mac Catalyst** have no badges. See [Platform Support](/api/platform-support) for the APIs that return a fallback there.
- **Limited** identifies an estimate, restricted implementation, or browser API dependency. Read the section's limitations before using the result.
- **Fallback** identifies an unsupported operation that returns a fixed default. **Rejects** identifies a method that fails on that platform.
- **Unreleased** identifies an implementation on `main` that has not reached a published npm release. It is not a version number.

Web entry points and their fallback values are available from **v1.8.0**. A `Web: limited` badge identifies browser-derived values. Browser permissions, API availability, and SSR can still produce fallbacks. A fallback does not provide the native feature.

The iOS camera and device-authentication implementations are available from v1.9.0. Core releases through v1.8.3 expose those names but return constants on iOS.

### Version evidence

Introduction versions were checked against [published npm versions and their `gitHead` values](https://registry.npmjs.org/react-native-nitro-device-info). These source snapshots show the relevant member declarations:

| Published version | Source |
| --- | --- |
| v0.1.0 | [Initial interface](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/0.1.0/src/DeviceInfo.nitro.ts) |
| v1.1.0 | [Expanded interface](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.1.0/src/DeviceInfo.nitro.ts) |
| v1.2.0 | [Property-based interface](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.2.0/src/DeviceInfo.nitro.ts) |
| v1.2.1 | [Key-store and Liquid Glass declarations](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.2.1/src/DeviceInfo.nitro.ts) |
| v1.3.0 | [Runtime getter interface](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.3.0/src/DeviceInfo.nitro.ts) |
| v1.4.0 | [React hook exports](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.4.0/src/hooks/index.ts) |
| v1.4.2 | [Local integrity and Expo Device parity declarations](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.4.2/src/DeviceInfo.nitro.ts) |
| v1.5.0 | [Carrier and build-field declarations](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.5.0/packages/react-native-nitro-device-info/src/DeviceInfo.nitro.ts) |
| v1.8.0 | [Functional iOS async wrappers](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026) and [web entry point](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v1.8.0/packages/react-native-nitro-device-info/src/index.web.ts) |

## Native API by task

These members belong to `DeviceInfoModule`. Parentheses identify methods; entries without parentheses are properties.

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

For the remaining members, see the [complete DeviceInfo reference](/api/device-info).

## Call and return contracts

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

const model: string = DeviceInfoModule.model;
const battery: number | undefined = DeviceInfoModule.getBatteryLevel();

async function readIpAddress(): Promise<string | undefined> {
  return await DeviceInfoModule.getIpAddress();
}
```

- **Property**: Read without parentheses. A property can query the OS; `readonly` does not mean that the value is constant.
- **Synchronous method**: Call directly. Synchronous execution does not guarantee a fixed latency.
- **Promise-based method**: Await inside an async function and handle rejection where the API can fail.
- **React hook**: Call inside a React component or custom hook. See [Hooks API](/api/hooks) for loading values and update sources.

Memory and storage use bytes. Battery and brightness use fractions from `0` to `1` when available. For example, `getBatteryLevel()` returns `undefined` when unavailable, while `useBatteryLevel()` returns `null`.

## Platform and security limits

An unsupported API returns `undefined`, `false`, or an empty array, or it rejects. A `false` result can mean that a platform has no implementation. Check the individual API and the [Web Support guide](/guide/web-support).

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

[Local device integrity](/api/device-integrity) checks in this package are bypassable heuristics. [Device attestation](/api/device-attestation) requires the separate `@nitro-device-integrity/react-native` package and backend verification.

## Types and source

Import `DeviceInfo`, `PowerState`, `BatteryState`, `DeviceType`, `NavigationMode`, and `InstallEnvironment` with `import type`. See [Type Definitions](/api/types).

The current website follows the repository's `main` branch. For an older installed release, check that release's declarations. The signature source is [`DeviceInfo.nitro.ts`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/src/DeviceInfo.nitro.ts); native implementations define platform behavior.
