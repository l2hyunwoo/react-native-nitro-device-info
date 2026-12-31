# react-native-nitro-device-info

Release dates for v1.5.0–v1.8.3 use npm publication timestamps (UTC).

## 2.0.0-next.11

### Patch Changes

- 817b922: `migrate --from-1x` now prints `npm uninstall react-native-nitro-device-info`. Before, the command also listed the `compat` import paths, which are not package names.
- 2f19def: Rewrite the READMEs. The React Native and NitroUI READMEs on npm now have a code example, the install steps, and what to check before you use a value. The MCP server README starts with the quick setup.

## 2.0.0-next.10

### Minor Changes

- 58fbd02: Expo config plugin: add the `enableJailbreakUrlSchemes` option, off by default. It declares the five URL schemes that `isDeviceCompromised()` and `verifyDeviceIntegrity()` look for on iOS and keeps the schemes that your app already declares.

### Patch Changes

- c4314fc: Docs: iOS apps must declare five URL schemes in `Info.plist` for the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()`. Without the declaration, this check always finds nothing. The other checks are not affected. The device integrity page has the entries to add.
- 62f3cb5: Say in the npm description and keywords what the package does.

## 2.0.0-next.9

### Minor Changes

- fcd59df: Add `npx -p @nitro-device-info/react-native nitro-device-info check`, which lists the calls whose value changes after a move from `react-native-device-info`. `migrate` now prints the same list. The package also contains a skill for coding agents.
- 916c3d4: Add `isiOSAppOnMac`. It is `true` when an iPhone or iPad app runs on a Mac with Apple silicon ("Designed for iPad"), and `false` in Mac Catalyst apps and on every other platform. `deviceType` does not change.
- d36d8b1: Support tvOS 16.0+ in React Native apps that use `react-native-tvos`. APIs without a value on tvOS, such as the battery getters, return `undefined` or their documented fallback. NitroUI does not support tvOS.

### Patch Changes

- 79b859f: Find other installed apps on Android 11 and later. In apps that target API 30 or higher, the checks that look for an installed app failed there unless the app declared the package itself. For example, `getHasHms()` returned `false` when Huawei Mobile Services was installed. The results of `getHasHms()` and of other APIs that use these checks can change after this update.

  The library manifest now declares the 13 packages that it looks up in `<queries>`. They also appear in the merged manifest of your app. No permissions are added.

- d36d8b1: Mac Catalyst: `deviceId` is now the Mac model identifier instead of the CPU architecture, and the jailbreak checks no longer report every Mac as compromised. `getBrightness()` is now `undefined` instead of `-1`.
- 48deb37: The device tests in this repository now use only the simulator or device that you name. The package code did not change.
- 60eee9b: Android: moved root detection and the year class into their own source files. The behavior and the API did not change.

## 2.0.0-next.8

### Patch Changes

- b8395d0: Android: `getInstallReferrer()` now uses only the first answer from the install referrer service. A second answer could crash the app. It also closes the connection when the service disconnects or the call is cancelled.
- 1d014a8: iOS: split the native source into one file per feature. The behavior and the API did not change.

## 2.0.0-next.7

### Minor Changes

- e029915: Add charging details, refresh rate, chip, and WebView information.

  - `getChargingState()` and `addChargingStateListener()` report the charging status, including `"notCharging"`, and the power source: AC, USB, wireless, or dock. iOS does not tell the kind of charger and reports `"external"`.
  - `getRefreshRate()` and `addRefreshRateListener()` follow the refresh rate of the main display on Android. `getMaxRefreshRate()` also works on iOS.
  - `getWebViewVersion()` returns the version of the Android WebView or of iOS WebKit.
  - Android only: `getBatteryCycleCount()` (Android 14+), `mediaPerformanceClass`, `socManufacturer`, `socModel` (Android 12+), and `getIsDeveloperOptionsEnabled()`.

- 9bdca7f: Add fold posture and a tablet check for foldables.

  - `getFoldPosture()` and `addFoldPostureListener()` report whether a foldable is closed, half open, or open (iOS 27.1+ and Android).
  - `getIsTabletSized()` is like `isTablet`, but is also `true` while a foldable is open to the size of a tablet. `isTablet` does not change.
  - NitroUI apps on Android now include Jetpack Window. React Native already includes the same version.

- 912890c: Add thermal state and memory pressure.

  - `getThermalState()` and `addThermalStateListener()` report how hot the device is, with the same values on iOS and Android 10+.
  - `getThermalHeadroom(forecastSeconds)` tells how close the device is to severe throttling (Android 11+, `undefined` elsewhere).
  - `getAvailableMemory()` returns available memory in bytes.
  - `addMemoryPressureListener()` reports when the system asks the app to free memory. Since Android 14, the system does not ask apps on screen.

- 8b54cdf: **Breaking:** return `undefined` when there is no value, instead of a placeholder such as `"unknown"`, `""`, `-1`, or `0`.

  - The types of the affected members now include `undefined`, so TypeScript shows where to handle it. Real values are the same. See the list in the 2.x guide.
  - `getIsAirplaneMode()`, `getIsDeveloperOptionsEnabled()`, and `previewSdkInt` on iOS, and `carrierAllowsVOIP` and `getHasNotch()` on Android, return `undefined`, because the platform does not tell the answer.
  - `useBrightness` returns `null` on Android, and `batteryLevel` in `usePowerState` can be `undefined`.
  - `isMouseConnected`, `isKeyboardConnected`, `hostNames`, and `isTabletMode` are removed. They were for Windows, which this package does not support.
  - `/compat` and `/compat/expo` keep the 1.x values, except for the iOS carrier placeholder `"--"`, which is now `"unknown"`, and `getCarrierSync()` on Android devices without telephony, which is now `""`.
  - `nitro-device-info migrate --from-1x` changes 1.x imports and lists the lines to check.
  - The `react` peer dependency is now `>=19.3.0`, the lowest version that is tested.

### Patch Changes

- ffce522: Importing the package no longer throws where Nitro is not installed, such as in server rendering. Nitro now loads when you first read a value.

## 2.0.0-next.6

### Minor Changes

- a96f4b4: Add `@nitro-device-info/react-native/compat/expo`, a drop-in replacement for `expo-device` and `expo-application`. `migrate --expo` rewrites their imports. `buildId` now returns the OS build version on iOS instead of `"unknown"`.
- 6204238: Update the 2.x packages for React Native 0.89 and NitroUI 0.8. `@nitro-device-info/react-native` now requires `react-native-nitro-modules` and `nitro-core` `1.0.0-nightly.145.g8bde43445887`. `@nitro-device-info/nitro-ui` now requires `nitro-ui-core` `>=0.8.0 <0.9.0` and stays on Nitro `1.0.0-alpha.nightly.137.gd4793c40b8b8`, the version that NitroUI 0.8 pins. On Android, React Native 0.89 apps need one temporary Gradle setting, which the 2.x guide describes.

### Patch Changes

- e641feb: On iOS, `addLocationEnabledListener()` no longer blocks JavaScript until the system location services answer. Until then, other events also arrive on time, and removing listeners does not wait.
- 6204238: iOS: an incremental build after a package upgrade now compiles Swift files that the new version adds. In NitroUI apps, Xcode could reuse the old file list and fail with `cannot find ... in scope`.

## 2.0.0-next.5

### Minor Changes

- 8b7e2b6: Add the native event listeners from 1.x and stop polling in the hooks.

  - New methods: `addPowerStateListener`, `addLowPowerModeListener`, `addHeadphonesListener`, `addBrightnessListener` (iOS), and `addLocationEnabledListener`. Each one returns an unsubscribe function.
  - All seven hooks now use native events instead of timers. Their return values did not change.
  - Android: `lowPowerMode` in `getPowerState()` and `usePowerState()` now reports Battery Saver. It was always `false` before.

- 8b7e2b6: Android: set `NitroDeviceInfo_enableInstallReferrer=false` in `gradle.properties` to leave out the Install Referrer library and its permission. `getInstallReferrer()` then resolves to `"unknown"`.

### Patch Changes

- 6686c5f: NitroUI on Android: remove the system observers of all event listeners as soon as JavaScript reloads. Before, they stayed registered until the next garbage collection.

## 2.0.0-next.4

### Minor Changes

- 382a56c: **Breaking change on Android:** `DeviceInfoModule.model` now returns `Build.MODEL` instead of `Build.DEVICE`, and `DeviceInfoModule.deviceId` returns `Build.BOARD` instead of `Build.MODEL`. Read `device` for the earlier `model` value and `model` for the earlier `deviceId` value. `getModel()` and `getDeviceId()` in `compat` return the same new values, which match `react-native-device-info`. iOS values stay the same. This applies to the React Native and NitroUI packages.
- d87b0ba: Add `apiLevelFull` and `getInstallEnvironment()` from 1.x.

  - `apiLevelFull`: the Android API level with the minor version (`Build.VERSION.SDK_INT_FULL`, for example `3600001` for Android 16 QPR2). Below Android 16 the value is `apiLevel * 100000`. Returns `-1` on iOS and web.
  - `getInstallEnvironment()`: tells App Store, TestFlight, development, ad hoc, and enterprise builds apart on iOS. Returns `"unknown"` on Android and web.

### Patch Changes

- 382a56c: Fix `npx -p @nitro-device-info/react-native nitro-device-info migrate`, which failed with `Cannot find module 'jscodeshift/src/Runner'`. The command now has no dependencies and keeps the quote style of each import. The iOS setup docs now give the Swift Package Manager command that also converts existing CocoaPods apps.
- 382a56c: Android: fix minified (R8) release builds of apps without Google Play services. They failed with `Missing class com.google.android.gms.common.GoogleApiAvailability`. In these apps, `getHasGms()` returns `false`.

## 2.0.0-next.3

### Patch Changes

- 72a1018: NitroUI: ship the iOS privacy manifest (`PrivacyInfo.xcprivacy`) with the NitroUI package, as the React Native package already does.

## 2.0.0-next.2

### Patch Changes

- a2ec3e7: Polling hooks stop polling and log the error when a native read throws, instead of throwing from a timer callback.

## 2.0.0-next.1

### Patch Changes

- 6c961b2: Ship the iOS privacy manifest in the Swift package and document the 2.x installation.

## 1.9.3

### Patch Changes

- 79b79c6: iOS: fix builds with `use_frameworks! :linkage => :dynamic`. The podspec now declares the React Native dependencies (`install_modules_dependencies`, `React-jsi`, `React-callinvoker`) like the Nitro template, so `NitroDeviceInfo.framework` links the JSI symbols instead of failing with `Undefined symbols: facebook::jsi::*` in Release. The Nitro spec type is renamed to `NitroDeviceType` so the generated `DeviceType.hpp` no longer shadows react-native-vision-camera's header of the same name; the public `DeviceType` TypeScript type is unchanged. See https://github.com/l2hyunwoo/react-native-nitro-device-info/issues/179

## 1.9.2

### Patch Changes

- 2346bf5: iOS: `getUsedMemory()` now returns `phys_footprint` (what jetsam and Xcode's memory gauge use) instead of `resident_size`, and `maxMemory` returns the app's jetsam limit (`getUsedMemory()` + `os_proc_available_memory()`) instead of `-1`. `maxMemory` stays `-1` when `os_proc_available_memory()` returns 0: no limit applies (e.g. the Simulator) or the app has already exceeded its limit.

## 1.9.1

### Patch Changes

- 3d7b31e: Include core package READMEs and package-specific repository metadata in npm archives. Preserve the MCP server's bundled specifications and documentation, including the updated attestation API reference.
- b49b108: Read the Android serial number and `ANDROID_ID` only when the app reads `serialNumber` or `androidId`. Reading other build properties, such as `fingerprint`, no longer reads these device identifiers. The returned values do not change.
- 1f5c630: Rebuild the native bindings with Nitro 0.37.1 and verify support for React Native 0.88. The `react-native-nitro-modules` requirement stays at `>=0.35.0 <1.0.0`. Android builds also no longer fail when the host app enables AGP 9 built-in Kotlin.
- 251d344: Update the example apps to React Native Harness 1.6.0.

## 1.9.0

Changes since v1.8.3:

- Bundle the iOS privacy manifest and document timing API usage limits.
- Implement iOS camera-hardware and configured device-authentication checks.
- Correct Android wired/Bluetooth headphone detection and reuse the cached MAC lookup.
- Preserve unavailable battery readings as `-1`; `useBatteryLevel()` and `useBatteryLevelIsLow()` return `null` for unavailable readings and low-battery checks exclude them.
- Keep web battery readings current, return the unsupported airplane-mode fallback, and fix browser resolution of hooks and `/compat` imports.
- Add packed-package web regression tests and complete Korean documentation.

Upgrade note: iOS previously returned `0` for an unavailable battery. Handle `-1` in core and compat getters before displaying percentages, and handle `null` in `useBatteryLevel()` and `useBatteryLevelIsLow()`. Reinstall pods and rebuild native apps to include native fixes and `NitroDeviceInfo_privacy.bundle/PrivacyInfo.xcprivacy`.

See the [full release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/CHANGELOG.md) for migration details and package scope.

## 1.8.3 - 2026-10-09

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.8.3) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.8.2...v1.8.3)

### Changed

- Extend Apple model lookup with 23 hardware identifiers across iPhone, iPad, Apple TV, and Apple Vision Pro. ([#142](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/142))
- Include screen sizes in iPad Air M2 marketing names. The iPhone Duo mapping follows AppleDB and has not been verified on a physical device. ([#142](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/142))

### Security

- Update and patch dependencies in the library and documentation workspaces. Add security regression checks and migrate documentation to Rspress 2. ([#140](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/140))
- Restrict GitHub Actions workflow token permissions. ([#141](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/141))

## 1.8.2 - 2026-08-09

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.8.2) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.8.1...v1.8.2)

### Fixed

- Ship Android consumer ProGuard rules to preserve native module classes and prevent crashes in release builds with R8 enabled. ([#131](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/131))

## 1.8.1 - 2026-07-05

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.8.1) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.8.0...v1.8.1)

### Fixed

- Return `false` from `getHasNotch()` on iPad, including models with a home indicator. ([#122](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/122))

## 1.8.0 - 2026-06-16

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.8.0) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.7.1...v1.8.0)

### Added

- Add the `/compat` entry with `react-native-device-info`-style async/sync APIs and a migration codemod for imports. ([#111](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/111))
- Add a web entry with browser API fallbacks and SSR-safe defaults. Defer native HybridObject creation until the first native API access. ([#114](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/114))
- Add an Expo config plugin for prebuild and development builds, with an optional `enableSerialNumber` setting for Android's `READ_PHONE_STATE` permission. ([#116](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/116))

### Fixed

- Bind singleton proxy getters and methods to the native HybridObject to preserve Nitro's NativeState. ([#118](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/118))
- Make iOS async carrier, headphone, and location queries use their sync implementations. Resolve immediate MAC, carrier, and headphone results without task scheduling. ([#118](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/118))

## 1.7.1 - 2026-05-30

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.7.1) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.7.0...v1.7.1)

### Added

- Recognize iPhone 17e in the iOS model lookup table. ([#98](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/98))

### Fixed

- Widen the `react-native-nitro-modules` peer dependency from exactly `0.35.0` to `>=0.35.0 <1.0.0`. ([#106](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/106))

## 1.7.0 - 2026-03-06

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.7.0) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.6.1...v1.7.0)

### Changed

- Upgrade the required Nitro runtime and Nitrogen generator from `0.33.9` to `0.35.0`. This release requires exactly `react-native-nitro-modules@0.35.0`. ([#86](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/86))
- Update Android JNI initialization for Nitro 0.35.0. ([#86](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/86))

## 1.6.1 - 2026-02-14

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.6.1) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.6.0...v1.6.1)

### Changed

- Return iOS marketing names such as `iPhone 15 Pro` from `model` instead of generic names such as `iPhone`. Unknown models retain a generic fallback. ([#77](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/77))
- Keep `deviceId` as the hardware identifier, such as `iPhone16,1`. Use it when an identifier is required. ([#77](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/77))

## 1.6.0 - 2026-02-13

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.6.0) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.5.1...v1.6.0)

### Changed

- Raise the iOS deployment target from 13.4 to 15.1 and set the Swift version to 5.9. ([#76](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/76))
- Set Android Java source/target compatibility to 17. Update the default compile/target SDK to 36, Kotlin to 2.1.20, and AGP to 8.13.0. ([#76](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/76))
- Upgrade the required Nitro runtime and Nitrogen generator from `0.31.2` to `0.33.9`. ([#76](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/76))

### Fixed

- Configure the Android NDK version explicitly. Remove duplicate iOS source/dependency declarations and hardcoded Folly settings to fix Xcode build races. ([#74](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/74))

## 1.5.1 - 2026-01-18

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.5.1) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.5.0...v1.5.1)

### Fixed

- Resolve `deviceId` from the simulated device's hardware identifier on iOS simulators instead of returning the host architecture. ([#66](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/66))

## 1.5.0 - 2026-01-04

[Release notes](https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/v1.5.0) · [Full diff](https://github.com/l2hyunwoo/react-native-nitro-device-info/compare/v1.4.2...v1.5.0)

### Added

- Add carrier properties: `carrierAllowsVOIP`, `carrierIsoCountryCode`, `mobileCountryCode`, `mobileNetworkCode`, and `mobileNetworkOperator`. ([#56](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/56))

### Changed

- Use `BaseReactPackage` for Android module registration. ([#51](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/51))
- Move the library, MCP server, and examples into a monorepo. Reorganize the API documentation by category. ([#53](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/53), [#57](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/57))

### Fixed

- Add Folly configuration for React Native 0.77–0.79 builds using static frameworks. ([#59](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/59))
