---
description: "Write code that works in 1.x and 2.x of Nitro Device Info, and see what 2.x changes."
---

# Prepare for 2.x

2.x is a separate package, `@nitro-device-info/react-native`, and is a prerelease now. 1.x keeps its values and types, so you do not have to change anything today. If you want to be ready, check the values below and write code that works in both versions.

## What changes

1.x returns a fallback value such as `"unknown"` or `-1` when there is no value. 2.x returns `undefined`, so TypeScript shows you where to handle it. Real values stay the same.

| Group | API | 1.x without a value | 2.x |
| --- | --- | --- | --- |
| Android build and app strings | `serialNumber`, `androidId`, `securityPatch`, `codename`, `incremental`, `board`, `bootloader`, `device`, `display`, `fingerprint`, `hardware`, `host`, `product`, `tags`, `type`, `radioVersion`, `socManufacturer`, `socModel`, `getInstallReferrer`, `baseOs` | `"unknown"` or `""` | `undefined` |
| Identifiers and names | `uniqueId`, `syncUniqueId`, `deviceName`, `installerPackageName`, `getUserAgent`, `getWebViewVersion`, `buildId` | `"unknown"` or `""` | `undefined` |
| Network | `getIpAddress`, `getIpAddressSync`, `getMacAddress`, `getMacAddressSync` | `"unknown"`, `""`, or `"02:00:00:00:00:00"` | `undefined` |
| Carrier | `getCarrier`, `getCarrierSync`, `carrierIsoCountryCode`, `mobileCountryCode`, `mobileNetworkCode`, `mobileNetworkOperator` | `"unknown"` or `""`; `"--"` or `"65535"` on iOS | `undefined` |
| Numbers | `apiLevel`, `apiLevelFull`, `lastUpdateTimeSync`, `getBrightness`, `getBatteryLevel`, `getPowerState`, `deviceYearClass`, `maxMemory`, `getAvailableMemory`, `getThermalHeadroom`, `getRefreshRate`, `getMaxRefreshRate`, `getBatteryCycleCount`, `mediaPerformanceClass` | `-1` (`batteryLevel` for `getPowerState`) | `undefined` |
| Storage, memory, install time | `totalDiskCapacity`, `totalDiskCapacityOld`, `getFreeDiskStorage`, `getFreeDiskStorageOld`, `getUsedMemory`, `getFirstInstallTime`, `firstInstallTimeSync`, `getLastUpdateTime` | `-1`, or `0` on iOS | `undefined` |
| Not known on iOS | `previewSdkInt`, `getIsAirplaneMode`, `getIsDeveloperOptionsEnabled` | `0`, `false` | `undefined` on iOS |
| Not known on Android | `carrierAllowsVOIP`, `getHasNotch` | `true`, `false` | `undefined` on Android; `carrierAllowsVOIP` also on iOS without a carrier |
| Model on Android | `model`, `deviceId` | `Build.DEVICE`, `Build.MODEL` | `Build.MODEL`, `Build.BOARD` |
| Windows | `isMouseConnected`, `isKeyboardConnected`, `hostNames`, `isTabletMode` | `false`, `[]` | Removed |

`compat` and `compat/expo` keep their 1.x values in 2.x. Only the carrier functions of `compat` differ:

- When iOS gives `"--"`, they return `"unknown"`.
- `getCarrierSync()` returns `""` on Android devices without telephony.

Two hooks from the package root change:

- `useBrightness` returns `null` instead of `-1` on Android.
- In `usePowerState`, `batteryLevel` is `undefined` instead of `-1` when it cannot be read.

## Write code that works in both

```ts
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const androidId = DeviceInfoModule.androidId;
if (androidId && androidId !== 'unknown') {
  // a real value
}

const battery = DeviceInfoModule.getBatteryLevel();
if (battery != null && battery >= 0) {
  // a real value
}
```

On Android, `model` has another value in 2.x. If you need the value that `model` has now, read `device`, which is the same in both versions.

`isTablet` keeps its value. It tells the type of the device. `getIsTabletSized()` is also `true` while a foldable is open to the size of a tablet. It does not follow split screen, so read the size of the app window from `useWindowDimensions()`.

## Development warnings

When you run a debug build, the console warns once per API if you read a value that changes in 2.x. Release builds do not warn. These reads do not warn either:

- `compat`, `compat/expo`, and the hooks
- objects from `createDeviceInfo()`
- values that a listener receives
- the web build

## What 2.x needs

- React Native 0.88 or later
- iOS 16 or later, with Swift Package Manager
- the Nitro v1 prerelease that the package names as its peer dependency

You cannot install 1.x and 2.x in one Android app, because their native classes have the same names.

## Support for 1.x

After the stable release of 2.x, 1.x gets only security and crash fixes for six months.
