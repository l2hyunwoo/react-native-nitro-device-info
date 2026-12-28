# Platform Support

The library runs on iOS, Mac Catalyst, tvOS, Android, Android TV, and web. This page covers tvOS, Mac Catalyst, and Android TV. For browsers, see [Web Support](/guide/web-support).

When a platform has no value for an API, the API does not throw. On Apple platforms, it returns the fallback value in the [table](#apple-platforms), which is `undefined` for most APIs.

## tvOS

<span class="rp-badge rp-badge--tip">Since v2.0.0-next.9</span> <span class="rp-badge rp-badge--info">tvOS 16.0+</span>

Only `@nitro-device-info/react-native` supports tvOS. Your app must use [`react-native-tvos`](https://github.com/react-native-tvos/react-native-tvos) in place of `react-native`. `@nitro-device-info/nitro-ui` does not support tvOS, because NitroUI 0.8.0 has no tvOS support. See [tvOS Configuration](/guide/getting-started#tvos-configuration).

- `deviceType` is `"Tv"` and `systemName` is `"tvOS"`.
- Apple TV has no battery, so the battery getters return their fallback value. `lowPowerMode` in `getPowerState()` is still a real value, and `addPowerStateListener()` reports when it changes.
- `getFontScale()` is `1` at the default text size of tvOS.
- `getAvailableLocationProviders()` returns `["network"]`, or `[]` when location services are off.
- React Native reports `Platform.OS === 'ios'` on tvOS. Use `Platform.isTV` to tell them apart.

## Mac Catalyst

A Mac Catalyst app uses the iOS code.

- `deviceId` is the Mac model identifier, such as `"Mac16,5"`.
- `isDeviceCompromised()` and `verifyDeviceIntegrity()` always return `false`. The jailbreak checks look for files that every Mac has.
- `deviceType` is `"Tablet"` and `model` is `"iPad"`, because UIKit reports an iPad by default. Use `Platform.isMacCatalyst` to detect a Mac.

## Android TV

Android TV uses the Android code, and `deviceType` is `"Tv"`.

Android reports level `0` for a TV without a battery. `getBatteryLevel()` is then `0` and `isLowBatteryLevel()` is `true`, so do not show battery information when `deviceType` is `"Tv"`.

## Apple platforms

✅ means that the API returns a real value. The other cells show the fallback value. For `getPowerState`, only the fields in the cell have a fallback value.

The table leaves out APIs that have no value on any Apple platform, such as `androidId`. The section of each API gives its fallback value. Find it in the [DeviceInfo reference](/api/device-info).

<!-- platform-support:start -->

| API | iOS | Mac Catalyst | tvOS | Notes |
| --- | --- | --- | --- | --- |
| `deviceId` | ✅ | ✅ | ✅ |  |
| `brand` | ✅ | ✅ | ✅ |  |
| `model` | ✅ | ✅ | ✅ | Mac Catalyst: Returns "iPad", the UIKit value. Use deviceId for the Mac model identifier. |
| `systemName` | ✅ | ✅ | ✅ |  |
| `systemVersion` | ✅ | ✅ | ✅ |  |
| `deviceType` | ✅ | ✅ | ✅ | Mac Catalyst: Returns "Tablet", because UIKit uses the iPad idiom by default. |
| `uniqueId` | ✅ | ✅ | ✅ |  |
| `manufacturer` | ✅ | ✅ | ✅ |  |
| `deviceName` | ✅ | ✅ | ✅ | iOS: Generic name on iOS 16+ without the user-assigned device name entitlement. |
| `isTablet` | ✅ | ✅ | ✅ | Mac Catalyst: Returns true, because UIKit uses the iPad idiom by default. |
| `getIsTabletSized` | ✅ | ✅ | ✅ | Mac Catalyst: Returns true, because UIKit uses the iPad idiom by default. |
| `getFoldPosture` | ✅ | `"unknown"` | `"unknown"` | iOS: Needs iOS 27.1+. |
| `isEmulator` | ✅ | ✅ | ✅ |  |
| `isiOSAppOnMac` | ✅ | ✅ | ✅ |  |
| `deviceYearClass` | ✅ | ✅ | ✅ |  |
| `isCameraPresent` | ✅ | ✅ | ✅ | tvOS: Continuity Camera on tvOS 17+. |
| `isPinOrFingerprintSet` | ✅ | ✅ | `false` | tvOS: No LocalAuthentication. |
| `isHardwareKeyStoreAvailable` | ✅ | ✅ | ✅ |  |
| `getHasNotch` | ✅ | `false` | `false` |  |
| `getHasDynamicIsland` | ✅ | `false` | `false` |  |
| `isDisplayZoomed` | ✅ | `false` | `false` |  |
| `getIsLandscape` | ✅ | `false` | `false` | tvOS: No device orientation. |
| `getBrightness` | ✅ | `undefined` | `undefined` | tvOS: No brightness API. |
| `getFontScale` | ✅ | ✅ | ✅ |  |
| `isLiquidGlassAvailable` | ✅ | ✅ | ✅ |  |
| `getMaxRefreshRate` | ✅ | ✅ | ✅ |  |
| `totalMemory` | ✅ | ✅ | ✅ |  |
| `getUsedMemory` | ✅ | ✅ | ✅ |  |
| `maxMemory` | ✅ | `undefined` | ✅ | Mac Catalyst: No memory limit for apps. |
| `getAvailableMemory` | ✅ | `undefined` | ✅ | Mac Catalyst: No memory limit for apps. |
| `getThermalState` | ✅ | ✅ | ✅ |  |
| `totalDiskCapacity` | ✅ | ✅ | ✅ |  |
| `getFreeDiskStorage` | ✅ | ✅ | ✅ |  |
| `getUptime` | ✅ | ✅ | ✅ |  |
| `startupTime` | ✅ | ✅ | ✅ |  |
| `getBatteryLevel` | ✅ | ✅ | `undefined` | tvOS: No battery API. |
| `getPowerState` | ✅ | ✅ | `{"batteryLevel":undefined,"batteryState":"unknown"}` | tvOS: lowPowerMode is a real value. |
| `getIsBatteryCharging` | ✅ | ✅ | `false` |  |
| `isLowBatteryLevel` | ✅ | ✅ | `false` |  |
| `getChargingState` | ✅ | ✅ | `{"status":"unknown","powerSource":"unknown"}` |  |
| `version` | ✅ | ✅ | ✅ |  |
| `buildNumber` | ✅ | ✅ | ✅ |  |
| `bundleId` | ✅ | ✅ | ✅ |  |
| `applicationName` | ✅ | ✅ | ✅ |  |
| `readableVersion` | ✅ | ✅ | ✅ |  |
| `getFirstInstallTime` | ✅ | ✅ | ✅ |  |
| `getLastUpdateTime` | ✅ | ✅ | ✅ |  |
| `firstInstallTimeSync` | ✅ | ✅ | ✅ |  |
| `getIpAddress` | ✅ | ✅ | ✅ |  |
| `getIpAddressSync` | ✅ | ✅ | ✅ |  |
| `getUserAgent` | ✅ | ✅ | `undefined` | tvOS: No WebKit. |
| `getWebViewVersion` | ✅ | ✅ | `undefined` | tvOS: No WebKit. |
| `getCarrier` | ✅ | `undefined` | `undefined` | iOS: Not the real value in apps built with the iOS 16.4 SDK or later, even with a SIM. CTCarrier is deprecated since iOS 16 and has no replacement. Mac Catalyst: No cellular modem. tvOS: No CoreTelephony. |
| `getCarrierSync` | ✅ | `undefined` | `undefined` | iOS: Not the real value in apps built with the iOS 16.4 SDK or later, even with a SIM. CTCarrier is deprecated since iOS 16 and has no replacement. Mac Catalyst: No cellular modem. tvOS: No CoreTelephony. |
| `carrierAllowsVOIP` | ✅ | `undefined` | `undefined` | iOS: Not the real value in apps built with the iOS 16.4 SDK or later, even with a SIM. CTCarrier is deprecated since iOS 16 and has no replacement. Mac Catalyst: No cellular modem. tvOS: No CoreTelephony. |
| `carrierIsoCountryCode` | ✅ | `undefined` | `undefined` | iOS: Not the real value in apps built with the iOS 16.4 SDK or later, even with a SIM. CTCarrier is deprecated since iOS 16 and has no replacement. Mac Catalyst: No cellular modem. tvOS: No CoreTelephony. |
| `mobileCountryCode` | ✅ | `undefined` | `undefined` | iOS: Not the real value in apps built with the iOS 16.4 SDK or later, even with a SIM. CTCarrier is deprecated since iOS 16 and has no replacement. Mac Catalyst: No cellular modem. tvOS: No CoreTelephony. |
| `mobileNetworkCode` | ✅ | `undefined` | `undefined` | iOS: Not the real value in apps built with the iOS 16.4 SDK or later, even with a SIM. CTCarrier is deprecated since iOS 16 and has no replacement. Mac Catalyst: No cellular modem. tvOS: No CoreTelephony. |
| `mobileNetworkOperator` | ✅ | `undefined` | `undefined` | iOS: Not the real value in apps built with the iOS 16.4 SDK or later, even with a SIM. CTCarrier is deprecated since iOS 16 and has no replacement. Mac Catalyst: No cellular modem. tvOS: No CoreTelephony. |
| `isHeadphonesConnected` | ✅ | ✅ | ✅ |  |
| `getIsHeadphonesConnected` | ✅ | ✅ | ✅ |  |
| `getIsWiredHeadphonesConnected` | ✅ | ✅ | ✅ |  |
| `getIsBluetoothHeadphonesConnected` | ✅ | ✅ | ✅ |  |
| `isLocationEnabled` | ✅ | ✅ | ✅ |  |
| `getIsLocationEnabled` | ✅ | ✅ | ✅ |  |
| `getAvailableLocationProviders` | ✅ | ✅ | ✅ | tvOS: Only "network", because Apple TV has no GPS. |
| `systemLanguage` | ✅ | ✅ | ✅ |  |
| `supportedAbis` | ✅ | ✅ | ✅ |  |
| `supported64BitAbis` | ✅ | ✅ | ✅ |  |
| `buildId` | ✅ | ✅ | ✅ |  |
| `getDeviceToken` | ✅ | ✅ | ✅ |  |
| `syncUniqueId` | ✅ | ✅ | ✅ |  |
| `installerPackageName` | ✅ | ✅ | ✅ |  |
| `getInstallEnvironment` | ✅ | ✅ | ✅ |  |
| `totalDiskCapacityOld` | ✅ | ✅ | ✅ |  |
| `getFreeDiskStorageOld` | ✅ | ✅ | ✅ |  |
| `isDeviceCompromised` | ✅ | `false` | ✅ | Mac Catalyst: The checks look for files that are part of macOS, such as /bin/bash. |
| `verifyDeviceIntegrity` | ✅ | `false` | ✅ | Mac Catalyst: The checks look for files that are part of macOS, such as /bin/bash. |
| `addPowerStateListener` | ✅ | ✅ | ✅ |  |
| `addChargingStateListener` | ✅ | ✅ | never called |  |
| `addLowPowerModeListener` | ✅ | ✅ | ✅ |  |
| `addHeadphonesListener` | ✅ | ✅ | ✅ |  |
| `addBrightnessListener` | ✅ | never called | never called |  |
| `addLocationEnabledListener` | ✅ | ✅ | ✅ |  |
| `addThermalStateListener` | ✅ | ✅ | ✅ |  |
| `addMemoryPressureListener` | ✅ | ✅ | ✅ |  |
| `addFoldPostureListener` | ✅ | never called | never called |  |

<!-- platform-support:end -->
