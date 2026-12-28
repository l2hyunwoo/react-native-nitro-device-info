# react-native-nitro-device-info

Release dates for v1.5.0–v1.8.3 use npm publication timestamps (UTC).

## 1.14.0

### Minor Changes

- 32702bb: Expo config plugin: add the `enableJailbreakUrlSchemes` option, off by default. It declares the five URL schemes that `isDeviceCompromised()` and `verifyDeviceIntegrity()` look for on iOS and keeps the schemes that your app already declares.

### Patch Changes

- 67b3f17: Correct the docs: the `tsconfig.json` settings, the APIs whose values differ from `react-native-device-info`, what the codemod does not change, the `getHasGms()` dependency, carrier values on iOS, and the `deviceYearClass` table.
- 5571372: Say in the npm description and keywords what the package does.
- 1df5778: Rewrite the READMEs. The library README on npm now has a code example, the install steps, and a note about Android model names. The MCP server README starts with the quick setup.

## 1.13.0

### Minor Changes

- 297aaf4: Add `npx react-native-nitro-device-info check`, which lists the calls whose value changes after a move from `react-native-device-info`. `migrate` now prints the same list. The package also contains a skill for coding agents.
- 52268f3: Add `isiOSAppOnMac`. It is `true` when an iPhone or iPad app runs on a Mac with Apple silicon ("Designed for iPad"), and `false` in Mac Catalyst apps and on every other platform. `deviceType` does not change.

### Patch Changes

- d5d83d0: Find other installed apps on Android 11 and later. In apps that target API 30 or higher, the checks that look for an installed app failed there unless the app declared the package itself.

  What changes in those apps after this update:

  - `isDeviceCompromised()` and `verifyDeviceIntegrity()` can now return `true` on a device that has a root manager app installed. Before, they did not find these apps by package name. The file and build property checks did not change.
  - `getHasHms()` now returns `true` when Huawei Mobile Services is installed. Before, it returned `false`.
  - The library manifest declares the 13 packages that it looks up in `<queries>`, so they also appear in the merged manifest of your app. No permissions are added.

- 2149c49: Update the Basic Check and Conditional Feature Access examples of the device integrity docs. They now use the result of `isDeviceCompromised()` as one signal and do not block the content or device authentication because of it.
- f536989: Docs: iOS apps must declare five URL schemes in `Info.plist` for the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()`. Without the declaration, this check always finds nothing. The other checks are not affected. The device integrity page has the entries to add.
- 2561a94: The device tests in this repository now use only the simulator or device that you name. The package code did not change.
- 9516025: Android: moved root detection and the year class into their own source files. The behavior and the API did not change.

## 1.12.1

### Patch Changes

- 6d8a73e: Android: `getInstallReferrer()` now uses only the first answer from the install referrer service. A second answer could crash the app. It also closes the connection when the service disconnects or the call is cancelled.
- 8b9cbe2: Split the bundled `DeviceInfoModule` reference into one page per topic and remove performance claims that had no measurement.

## 1.12.0

### Minor Changes

- 5fd8855: Support tvOS 15.1+ in apps that use `react-native-tvos` with CocoaPods. APIs without a value on tvOS, such as the battery getters, return their documented fallback. On Mac Catalyst, `deviceId` is now the Mac model identifier instead of the CPU architecture, and the jailbreak checks no longer report every Mac as compromised. The MCP server shows the support of each API on iOS, Mac Catalyst, and tvOS.

### Patch Changes

- 1154722: iOS: split the native source into one file per feature. The behavior and the API did not change.

## 1.11.0

### Minor Changes

- 4e3109d: Add charging details, refresh rate, chip, and WebView information.

  - `getChargingState()` and `addChargingStateListener()` report the charging status, including `"notCharging"`, and the power source: AC, USB, wireless, or dock. iOS does not tell the kind of charger and reports `"external"`.
  - `getRefreshRate()` and `addRefreshRateListener()` follow the refresh rate of the main display on Android. `getMaxRefreshRate()` also works on iOS.
  - `getWebViewVersion()` returns the version of the Android WebView or of iOS WebKit.
  - Android only: `getBatteryCycleCount()` (Android 14+), `mediaPerformanceClass`, `socManufacturer`, `socModel` (Android 12+), and `getIsDeveloperOptionsEnabled()`.

- 9184f78: Add fold posture and a tablet check for foldables.

  - `getFoldPosture()` and `addFoldPostureListener()` report whether a foldable is closed, half open, or open (iOS 27.1+ and Android).
  - `getIsTabletSized()` is like `isTablet`, but is also `true` while a foldable is open to the size of a tablet. `isTablet` does not change.
  - Android apps now include Jetpack Window. React Native 0.86 and above already includes the same version.

- c1d6d68: Development builds warn once per API when you read a value that 2.x changes. Values, types, and release builds stay the same. See [Prepare for 2.x](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/prepare-for-v2).
- 271e518: Add thermal state and memory pressure.

  - `getThermalState()` and `addThermalStateListener()` report how hot the device is, with the same values on iOS and Android 10+.
  - `getThermalHeadroom(forecastSeconds)` tells how close the device is to severe throttling (Android 11+, `-1` elsewhere).
  - `getAvailableMemory()` returns available memory in bytes.
  - `addMemoryPressureListener()` reports when the system asks the app to free memory. Since Android 14, the system does not ask apps on screen.

## 1.10.1

### Patch Changes

- 69902d9: On iOS, `addLocationEnabledListener()` no longer blocks JavaScript until the system location services answer. Until then, other events also arrive on time, and removing listeners does not wait.
- 06b01a8: Rebuild the native bindings with Nitro 0.37.2 and verify support for React Native 0.89 with CocoaPods. The `react-native-nitro-modules` requirement stays at `>=0.35.0 <1.0.0`. Swift Package Manager is not supported, because `react-native-nitro-modules` 0.x has no `Package.swift`.

## 1.10.0

### Minor Changes

- 6defc15: Add `apiLevelFull`: the Android API level with the minor version (`Build.VERSION.SDK_INT_FULL`, for example `3600001` for Android 16 QPR2). `apiLevel` is the same for every minor SDK release, so it cannot tell whether an API added in one is available. Below Android 16 the value is `apiLevel * 100000`. Returns `-1` on iOS and web.
- e96892d: Add `react-native-nitro-device-info/compat/expo`, a drop-in replacement for `expo-device` and `expo-application`. `migrate --expo` rewrites their imports.
- e96892d: Add `getInstallEnvironment()`, which tells App Store, TestFlight, development, ad hoc, and enterprise builds apart on iOS. `buildId` now returns the OS build version on iOS instead of `"unknown"`.
- 0d08f03: Add native event listeners and stop polling in the hooks.

  - New methods: `addPowerStateListener`, `addLowPowerModeListener`, `addHeadphonesListener`, `addBrightnessListener` (iOS), and `addLocationEnabledListener`. Each one returns an unsubscribe function.
  - All seven hooks now use native events instead of timers. Their return values did not change.
  - Android: `lowPowerMode` in `getPowerState()` and `usePowerState()` now reports Battery Saver. It was always `false` before.

- 0d08f03: Android: set `NitroDeviceInfo_enableInstallReferrer=false` in `gradle.properties` to leave out the Install Referrer library and its permission. `getInstallReferrer()` then resolves to `"unknown"`.

### Patch Changes

- e96892d: **Values change on Android:** `getModel()` from `react-native-nitro-device-info/compat` now returns `Build.MODEL` instead of `Build.DEVICE`, and `getDeviceId()` returns `Build.BOARD` instead of `Build.MODEL`. These are the values that `react-native-device-info` returns. iOS values and the `model` and `deviceId` properties of `DeviceInfoModule` stay the same. If your app stored or reported the earlier compat values, plan for the change.
- e96892d: Fix `npx react-native-nitro-device-info migrate`, which failed with `Cannot find module 'jscodeshift/src/Runner'`. The command now has no dependencies and keeps the quote style of each import.
- 6645d36: Android: fix minified (R8) release builds of apps without Google Play services. They failed with `Missing class com.google.android.gms.common.GoogleApiAvailability`. In these apps, `getHasGms()` returns `false`.
- a6a613c: The package now includes the English documentation in `docs/` and a short `AGENTS.md` that points to it. Contributor-only `AGENTS.md` files are no longer published.

## 1.9.4

### Patch Changes

- afaf6f4: Add a React Native smoke script that calls every public API and hook on iOS and Android, and a script that compares the public API against a base ref.
- c880ab4: The README now links to the new repository of the optional `react-native-nitro-device-integrity` attestation package.
- 61450d3: Android: `isEmulator()` now returns `true` on current Google emulator images (`goldfish`/`ranchu` hardware, such as `sdk_gphone64_arm64`), and `isSideLoadingEnabled()` returns `false` instead of throwing `SecurityException` when the app does not declare `REQUEST_INSTALL_PACKAGES`.
- f10d4d7: Internal: read the Android application context and the JS platform from one file each (`HostContext.kt`, `src/platform.ts`). No change to the public API or return values.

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
