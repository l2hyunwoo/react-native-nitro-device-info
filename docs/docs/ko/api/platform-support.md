---
translationOf: api/platform-support.md
sourceCommit: db826ad4836671c87ab00e38c3e3c941cc3b414f
---

# 플랫폼 지원 {#platform-support}

이 라이브러리는 iOS, Mac Catalyst, tvOS, Android, Android TV, 웹에서 동작합니다. 여기서는 tvOS, Mac Catalyst, Android TV에서 다른 점을 설명합니다. 브라우저는 [웹 지원](/ko/guide/web-support)을 참고하세요.

플랫폼에 값이 없어도 API는 예외를 던지지 않습니다. Apple 플랫폼에서는 [표](#apple-platforms)에 적힌 대체 값을 반환하며, 대부분 `undefined`입니다.

## tvOS {#tvos}

<span class="rp-badge rp-badge--tip">v2.0.0-next.9부터</span> <span class="rp-badge rp-badge--info">tvOS 16.0+</span>

tvOS는 `@nitro-device-info/react-native`만 지원합니다. 앱에서 `react-native` 대신 [`react-native-tvos`](https://github.com/react-native-tvos/react-native-tvos)를 사용해야 합니다. NitroUI 0.8.0에 tvOS 지원이 없으므로 `@nitro-device-info/nitro-ui`는 tvOS를 지원하지 않습니다. [tvOS 설정](/ko/guide/getting-started#tvos-configuration)을 참고하세요.

- `deviceType`은 `"Tv"`, `systemName`은 `"tvOS"`입니다.
- Apple TV에는 배터리가 없으므로 배터리 getter는 대체 값을 반환합니다. `getPowerState()`의 `lowPowerMode`는 실제 값이며, 이 값이 바뀌면 `addPowerStateListener()`가 알려 줍니다.
- `getFontScale()`은 tvOS 기본 글자 크기에서 `1`입니다.
- `getAvailableLocationProviders()`는 `["network"]`를 반환하고, 위치 서비스가 꺼져 있으면 `[]`를 반환합니다.
- React Native는 tvOS에서도 `Platform.OS`를 `'ios'`로 알려 줍니다. 둘을 구분하려면 `Platform.isTV`를 사용하세요.

## Mac Catalyst {#mac-catalyst}

Mac Catalyst 앱은 iOS 코드를 사용합니다.

- `deviceId`는 `"Mac16,5"` 같은 Mac 모델 식별자입니다.
- `isDeviceCompromised()`와 `verifyDeviceIntegrity()`는 항상 `false`입니다. 탈옥 검사가 찾는 파일이 모든 Mac에 있기 때문입니다.
- UIKit이 기본적으로 iPad라고 알려 주므로 `deviceType`은 `"Tablet"`, `model`은 `"iPad"`입니다. Mac인지 확인하려면 `Platform.isMacCatalyst`를 사용하세요.

## Android TV {#android-tv}

Android TV는 Android 코드를 사용하며 `deviceType`은 `"Tv"`입니다.

배터리가 없는 TV에서 Android는 잔량을 `0`으로 알려 줍니다. 이때 `getBatteryLevel()`은 `0`, `isLowBatteryLevel()`은 `true`이므로 `deviceType`이 `"Tv"`이면 배터리 정보를 표시하지 마세요.

## Apple 플랫폼 {#apple-platforms}

✅는 실제 값을 반환한다는 뜻이고, 나머지 칸에는 대체 값을 적었습니다. `getPowerState`는 칸에 적힌 필드만 대체 값입니다.

`androidId`처럼 어느 Apple 플랫폼에도 값이 없는 API는 표에서 뺐습니다. 대체 값은 각 API 설명에 있으니 [DeviceInfo 레퍼런스](/ko/api/device-info)에서 찾아보세요.

<!-- platform-support:start -->

| API | iOS | Mac Catalyst | tvOS | 참고 |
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
| `addChargingStateListener` | ✅ | ✅ | 호출되지 않음 |  |
| `addLowPowerModeListener` | ✅ | ✅ | ✅ |  |
| `addHeadphonesListener` | ✅ | ✅ | ✅ |  |
| `addBrightnessListener` | ✅ | 호출되지 않음 | 호출되지 않음 |  |
| `addLocationEnabledListener` | ✅ | ✅ | ✅ |  |
| `addThermalStateListener` | ✅ | ✅ | ✅ |  |
| `addMemoryPressureListener` | ✅ | ✅ | ✅ |  |
| `addFoldPostureListener` | ✅ | 호출되지 않음 | 호출되지 않음 |  |

<!-- platform-support:end -->
