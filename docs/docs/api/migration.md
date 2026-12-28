---
description: "Move an app from react-native-device-info with the /compat entry point and a codemod, and check changed values."
---

# Migration Guide

Migrating from `react-native-device-info` to `react-native-nitro-device-info`.

## Overview

`react-native-nitro-device-info` ships a **drop-in compatibility layer** that exposes the exact
`react-native-device-info` (RNDI) 15.x API surface — same function names, same signatures, same default
`DeviceInfo` object, same hooks. You import from `react-native-nitro-device-info/compat` instead of
`react-native-device-info`, and **your call sites stay unchanged**.

There are two ways to migrate. Pick based on how much you want to change:

| Path | Effort | What you get |
|------|--------|--------------|
| **Drop-in (recommended)** | One command — rewrite imports only | Keep call sites; review placeholders and platform differences. |
| **Native (optional)** | Manual rewrite of call sites | Direct property access and synchronous getters. |

Start with the drop-in path. Move individual call sites to the native API later if you want
to. The two can coexist.

## Drop-in Migration (recommended)

### 1. Install

```bash
# Install the new library + its peer dependency
npm install react-native-nitro-device-info react-native-nitro-modules
# (or: yarn add react-native-nitro-device-info react-native-nitro-modules)

# iOS
cd ios && pod install && cd ..
```

### 2. Run the codemod

The library bundles a codemod that rewrites static `react-native-device-info` imports to
`react-native-nitro-device-info/compat`. It **only rewrites import specifiers** — it never touches
your call sites.

```bash
npx react-native-nitro-device-info migrate
# or target a specific directory:
npx react-native-nitro-device-info migrate src
```

It rewrites ES imports (default, named, namespace), re-exports, and CommonJS `require()`:

```typescript
// Before
import DeviceInfo from 'react-native-device-info';
import { getModel, useBatteryLevel } from 'react-native-device-info';

// After (rewritten automatically — call sites unchanged)
import DeviceInfo from 'react-native-nitro-device-info/compat';
import { getModel, useBatteryLevel } from 'react-native-nitro-device-info/compat';
```

The codemod does not change `jest.mock('react-native-device-info')` or dynamic `import()` calls, and it does not open `node_modules`, `lib`, `build`, or `dist`. Change these by hand before you remove the old package. Prefer to do it by hand? A project-wide find-and-replace of the import string
`'react-native-device-info'` → `'react-native-nitro-device-info/compat'` also changes them. Search for both quote styles, but only in source files: do not change `package.json` or the lockfile.

### 3. Remove the old dependency

```bash
npm uninstall react-native-device-info
```

### 4. Review the documented caveats

The compat layer targets the RNDI **15.x API surface**. A small number of APIs return placeholder
values because they have no native equivalent in this library — see
[Compat Layer Caveats](#compat-layer-caveats) below. Some other APIs return a real value that differs from RNDI — see [Values that differ from RNDI](#values-that-differ-from-rndi).

The codemod ends with a list of the calls whose value changes. To see the list again, or before you migrate, run:

```bash
npx react-native-nitro-device-info check
```

`check` only reads files. It prints the file, line, and fix for each call to `getUniqueId`, `getInstanceId`, `getAppSetId`, `getUserAgentSync`, and `getInstallReferrerSync`. Add `--json` for tools. The exit code is 1 for errors and 2 if the check did not finish. `info` marks code that passes the whole module on, because the check cannot see the calls there. The check does not open `build`, `dist`, or symbolic links.

`check` does not list the APIs in [Values that differ from RNDI](#values-that-differ-from-rndi), so look for those calls too. The function signatures are the same as in RNDI, so you do not need to add or remove `await`.

## Compat Layer Caveats

The compat layer is signature-compatible across the whole RNDI surface, with these documented
exceptions:

| API | Compat behavior | Why |
|-----|-----------------|-----|
| `getInstanceId()` / `getInstanceIdSync()` | Returns `'unknown'` | RNDI deprecated these (Firebase/GMS Instance ID is slated for removal). No native equivalent. |
| `getAppSetId()` | Returns `{ id: 'unknown', scope: -1 }` | Identical to RNDI's own value when the optional Play Services App Set dependency is absent. |
| `getUserAgentSync()` | Returns `''` | This library computes the user agent asynchronously (iOS WebView). Use the async `getUserAgent()` for a real value. |
| `getInstallReferrerSync()` | Returns `'unknown'` | The install referrer is only available asynchronously. Use the async `getInstallReferrer()`. |

Other APIs delegate to this library’s native implementation. They can still return platform-specific placeholders or behave differently from RNDI. A few APIs differ in *shape* but are converted
for you (e.g. the async accessory hooks return RNDI's `{ loading, result }` shape).

### Values that differ from RNDI

These APIs return a real value, but not the value that RNDI returns. The table has the main differences, not all of them, so test the values that your app depends on.

| API | RNDI 15 | Compat layer |
|-----|---------|--------------|
| `getStartupTime()` | The time when the app process started | The time when the device started |
| `hasNotch()` | Uses a list of models. `true` for iPhones with a Dynamic Island and for the Android devices in the list | `false` for iPhones with a Dynamic Island and for all Android devices |
| `getInstallerPackageName()` on iOS | `AppStore`, `TestFlight`, or `Other` | `com.apple.AppStore`, `com.apple.TestFlight`, or `unknown`. It reads only the App Store receipt, so a build that is `Other` in RNDI is not always `unknown` |
| `getAvailableLocationProviders()` on iOS | `locationServicesEnabled`, `significantLocationChangeMonitoringAvailable`, `headingAvailable`, and `isRangingAvailable` | Only the available providers, such as `{ gps: true, network: true }` |
| `getAvailableLocationProviders()` on Android | Includes disabled providers with `false` | Only the enabled providers |
| `isBatteryCharging()` | `false` when the battery is full | `true` when the battery is full and the device is connected to power |
| `getFreeDiskStorage(storageType)` on iOS | The capacity for `important` or `opportunistic` use, if you pass that type | Ignores the argument and returns the free disk space |
| `getTotalDiskCapacity()` and `getFreeDiskStorage()` on Android | The system and data partitions together | The data partition only |
| `getTotalDiskCapacityOld()` on Android | The system partition | The data partition |
| `getFreeDiskStorageOld()` on Android | The shared (external) storage | The data partition |
| `getUsedMemory()` on iOS | Resident size | Physical footprint, as in the Xcode memory gauge |

The `Sync` variants have the same differences.

### Android `getModel()` and `getDeviceId()` {#android-model-values}

After version 1.9.4, the compat layer returns the same Android values as RNDI. Versions up to 1.9.4 returned other values. iOS values did not change.

| Function | RNDI and compat after 1.9.4 | Compat up to 1.9.4 |
|----------|-----------------------------|--------------------|
| `getModel()` | `Build.MODEL` (`"Pixel 7"`) | `Build.DEVICE` (`"panther"`) |
| `getDeviceId()` | `Build.BOARD` | `Build.MODEL` (`"Pixel 7"`) |

If your app stored or reported values from an earlier compat version, expect different values after the update. `DeviceInfoModule.model` and `DeviceInfoModule.deviceId` keep their values in 1.x.

### iOS `getUniqueId()` {#ios-unique-id}

RNDI saves the first ID in the Keychain and `NSUserDefaults`, then returns the saved ID. This library returns the current `identifierForVendor` on every read and does not read the ID that RNDI saved. The two can differ after you migrate. The value can also change when the user removes all apps from your vendor and installs one again.

If your app uses this ID to recognize a returning device, read the ID with RNDI and save it yourself before you remove RNDI.

## Native Migration (optional) {#native-migration-optional-for-maximum-performance}

If you want direct property access and synchronous getters instead of the compat shims, import
`DeviceInfoModule` from the package root and rewrite call sites using the tables below.

### Key Differences

**Architecture**

- **react-native-device-info**: API and implementation depend on the installed release
- **react-native-nitro-device-info**: Nitro HybridObject (JSI)

**Properties vs methods** — most RNDI methods become direct property accessors:

```typescript
// react-native-device-info        // native API
const deviceId = DeviceInfo.getDeviceId();   const deviceId = DeviceInfoModule.deviceId;
const brand = DeviceInfo.getBrand();         const brand = DeviceInfoModule.brand;
```

**Synchronous by default** — values that were async in RNDI are now sync:

```typescript
const uniqueId = DeviceInfoModule.uniqueId;            // sync property
const totalMemory = DeviceInfoModule.totalMemory;       // sync property
const batteryLevel = DeviceInfoModule.getBatteryLevel(); // sync method
const isTablet = DeviceInfoModule.isTablet;             // sync property
```

**Promise-based methods still need `await`**:

```typescript
const ipAddress = await DeviceInfoModule.getIpAddress();
const carrier = await DeviceInfoModule.getCarrier();
const installTime = await DeviceInfoModule.getFirstInstallTime();
```

### Quick Migration Reference

### Device Information

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `DeviceInfo.getDeviceId()` | `DeviceInfoModule.deviceId` | Now a property. On Android use `board` |
| `DeviceInfo.getBrand()` | `DeviceInfoModule.brand` | Now a property |
| `DeviceInfo.getModel()` | `DeviceInfoModule.model` | Now a property. On Android use `deviceId` |
| `DeviceInfo.getSystemName()` | `DeviceInfoModule.systemName` | Now a property |
| `DeviceInfo.getSystemVersion()` | `DeviceInfoModule.systemVersion` | Now a property |
| `await DeviceInfo.getUniqueId()` | `DeviceInfoModule.uniqueId` | Now sync property |
| `DeviceInfo.getManufacturer()` | `DeviceInfoModule.manufacturer` | Now property |
| `DeviceInfo.isTablet()` | `DeviceInfoModule.isTablet` | Now property |

### System Resources

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `await DeviceInfo.getTotalMemory()` | `DeviceInfoModule.totalMemory` | Now sync property |
| `await DeviceInfo.getUsedMemory()` | `DeviceInfoModule.getUsedMemory()` | Now sync method |
| `await DeviceInfo.getTotalDiskCapacity()` | `DeviceInfoModule.totalDiskCapacity` | Now sync property |
| `await DeviceInfo.getFreeDiskStorage()` | `DeviceInfoModule.getFreeDiskStorage()` | Now sync method |

### Battery Information

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `await DeviceInfo.getBatteryLevel()` | `DeviceInfoModule.getBatteryLevel()` | Now sync method |
| `await DeviceInfo.getPowerState()` | `DeviceInfoModule.getPowerState()` | Now sync method |
| `await DeviceInfo.isBatteryCharging()` | `DeviceInfoModule.getIsBatteryCharging()` | Now sync method |

### Application Metadata

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `DeviceInfo.getVersion()` | `DeviceInfoModule.version` | Now property |
| `DeviceInfo.getBuildNumber()` | `DeviceInfoModule.buildNumber` | Now property |
| `DeviceInfo.getBundleId()` | `DeviceInfoModule.bundleId` | Now property |
| `DeviceInfo.getApplicationName()` | `DeviceInfoModule.applicationName` | Now property |
| `DeviceInfo.getReadableVersion()` | `DeviceInfoModule.readableVersion` | Now a property |

### Network & Connectivity

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `await DeviceInfo.getIpAddress()` | `await DeviceInfoModule.getIpAddress()` | Still async (I/O) |
| `await DeviceInfo.getMacAddress()` | `await DeviceInfoModule.getMacAddress()` | Still async (I/O) |
| `await DeviceInfo.getCarrier()` | `await DeviceInfoModule.getCarrier()` | Still async (I/O) |
| `await DeviceInfo.isLocationEnabled()` | `await DeviceInfoModule.isLocationEnabled()` | Still async (I/O) |

### Step-by-Step (native path)

> These steps assume you want the native API. For the zero-change path, use
> [Drop-in Migration](#drop-in-migration-recommended) instead.

#### 1. Install the New Library

```bash
# Remove old library
npm uninstall react-native-device-info

# Install new library
npm install react-native-nitro-device-info react-native-nitro-modules

# iOS
cd ios && pod install && cd ..
```

#### 2. Update Imports

Find and replace imports across your codebase:

```typescript
// Before
import DeviceInfo from 'react-native-device-info';

// After
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

#### 3. Update Module Name

Replace all `DeviceInfo` references with `DeviceInfoModule`:

```typescript
// Before
const brand = DeviceInfo.getBrand();

// After
const brand = DeviceInfoModule.brand; // Also changed to property
```

#### 4. Convert Method Calls to Properties

Update method calls that are now properties:

```typescript
// Before
const deviceId = DeviceInfo.getDeviceId();
const brand = DeviceInfo.getBrand();
const model = DeviceInfo.getModel();
const systemName = DeviceInfo.getSystemName();
const systemVersion = DeviceInfo.getSystemVersion();
const readableVersion = DeviceInfo.getReadableVersion();

// After
const deviceId = DeviceInfoModule.deviceId;
const brand = DeviceInfoModule.brand;
const model = DeviceInfoModule.model;
const systemName = DeviceInfoModule.systemName;
const systemVersion = DeviceInfoModule.systemVersion;
const readableVersion = DeviceInfoModule.readableVersion;
```

#### 5. Remove Unnecessary `await` Keywords

Remove `await` from methods that are now synchronous:

```typescript
// Before
const uniqueId = await DeviceInfo.getUniqueId();
const totalMemory = await DeviceInfo.getTotalMemory();
const batteryLevel = await DeviceInfo.getBatteryLevel();

// After (no await needed, now sync properties/methods)
const uniqueId = DeviceInfoModule.uniqueId;
const totalMemory = DeviceInfoModule.totalMemory;
const batteryLevel = DeviceInfoModule.getBatteryLevel();
```

#### 6. Test Your Changes

Run your app and verify:
- All device info calls work correctly
- No runtime errors from async/sync changes
- TypeScript types are correct

## Complete Example

### Before (react-native-device-info)

```typescript
import React, { useEffect, useState } from 'react';
import DeviceInfo from 'react-native-device-info';

function DeviceInfoScreen() {
  const [deviceId, setDeviceId] = useState('');
  const [brand, setBrand] = useState('');
  const [uniqueId, setUniqueId] = useState('');
  const [totalMemory, setTotalMemory] = useState(0);
  const [batteryLevel, setBatteryLevel] = useState(0);
  const [ipAddress, setIpAddress] = useState('');

  useEffect(() => {
    async function loadDeviceInfo() {
      // Everything was async or method-based
      const id = DeviceInfo.getDeviceId();
      const b = DeviceInfo.getBrand();
      const uid = await DeviceInfo.getUniqueId();
      const mem = await DeviceInfo.getTotalMemory();
      const bat = await DeviceInfo.getBatteryLevel();
      const ip = await DeviceInfo.getIpAddress();

      setDeviceId(id);
      setBrand(b);
      setUniqueId(uid);
      setTotalMemory(mem);
      setBatteryLevel(bat);
      setIpAddress(ip);
    }

    loadDeviceInfo();
  }, []);

  return (
    <View>
      <Text>Device: {brand} {deviceId}</Text>
      <Text>Unique ID: {uniqueId}</Text>
      <Text>Memory: {totalMemory}</Text>
      <Text>Battery: {batteryLevel < 0 ? 'Unavailable' : `${(batteryLevel * 100).toFixed(0)}%`}</Text>
      <Text>IP: {ipAddress}</Text>
    </View>
  );
}
```

### After (`react-native-nitro-device-info`)

```typescript
import React, { useEffect, useState } from 'react';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function DeviceInfoScreen() {
  const [ipAddress, setIpAddress] = useState('');

  // Synchronous: no state needed
  const deviceId = DeviceInfoModule.deviceId;
  const brand = DeviceInfoModule.brand;
  const uniqueId = DeviceInfoModule.uniqueId;
  const totalMemory = DeviceInfoModule.totalMemory;
  const batteryLevel = DeviceInfoModule.getBatteryLevel();

  useEffect(() => {
    // Only async operations need useEffect
    DeviceInfoModule.getIpAddress().then(setIpAddress);
  }, []);

  return (
    <View>
      <Text>Device: {brand} {deviceId}</Text>
      <Text>Unique ID: {uniqueId}</Text>
      <Text>Memory: {totalMemory}</Text>
      <Text>Battery: {batteryLevel < 0 ? 'Unavailable' : `${(batteryLevel * 100).toFixed(0)}%`}</Text>
      <Text>IP: {ipAddress}</Text>
    </View>
  );
}
```

## What Changes in Your Code {#benefits-of-migration}

### Values that no longer need a Promise {#1-performance-improvement}

```typescript
// react-native-device-info: model and brand already return synchronously.
const brand = DeviceInfo.getBrand();
const model = DeviceInfo.getModel();
const memory = await DeviceInfo.getTotalMemory();

// Native API: direct properties.
const brand = DeviceInfoModule.brand;
const model = DeviceInfoModule.model;
const memory = DeviceInfoModule.totalMemory;
```

### Typed return values {#3-better-typescript-support}

```typescript
import type { PowerState, BatteryState } from 'react-native-nitro-device-info';

const powerState: PowerState = DeviceInfoModule.getPowerState();
// TypeScript knows: powerState.batteryLevel, powerState.batteryState, powerState.lowPowerMode
```

## React Hooks Migration

**Drop-in path:** every RNDI hook is re-exported from the compat layer with RNDI's exact signature
(including the `{ loading, result }` shape for the async hooks). The codemod rewrites the import for
you; usage is unchanged:

```tsx
// Before
import { useBatteryLevel, useDeviceName } from 'react-native-device-info';

// After (rewritten to the compat subpath — usage identical)
import { useBatteryLevel, useDeviceName } from 'react-native-nitro-device-info/compat';

function BatteryWidget() {
  const batteryLevel = useBatteryLevel();        // number | null
  const { result: name } = useDeviceName();       // AsyncHookResult<string>
  return <Text>{name}: {batteryLevel}</Text>;
}
```

**Native path:** the package root exports 7 hooks directly, returning bare values (no
`AsyncHookResult` wrapper). Use these if you migrate call sites to the native API.

| react-native-device-info | Native root export | Notes |
|--------------------------|-------------------------------|-------|
| `useBatteryLevel()` | `useBatteryLevel()` | Identical (`number \| null`) |
| `useBatteryLevelIsLow()` | `useBatteryLevelIsLow()` | Identical |
| `usePowerState()` | `usePowerState()` | Identical |
| `useIsHeadphonesConnected()` | `useIsHeadphonesConnected()` | Returns `boolean` (compat wraps to `{ loading, result }`) |
| `useIsWiredHeadphonesConnected()` | `useIsWiredHeadphonesConnected()` | Returns `boolean` (compat wraps) |
| `useIsBluetoothHeadphonesConnected()` | `useIsBluetoothHeadphonesConnected()` | Returns `boolean` (compat wraps) |
| `useBrightness()` | `useBrightness()` | Identical (`number \| null`) |

RNDI's remaining hooks (`useFirstInstallTime`, `useDeviceName`, `useHasSystemFeature`,
`useIsEmulator`, `useManufacturer`) are available on the **compat path only**, where they return
RNDI's `AsyncHookResult<T>` shape.

See the [React Hooks Guide](/guide/react-hooks) for detailed hook documentation.

### Behavioral Changes (native path only)

These differences apply when you adopt the **native API** (`DeviceInfoModule`). The drop-in compat
layer adapts function signatures and hook result shapes. It does not reproduce all platform behavior; review [Compat Layer Caveats](#compat-layer-caveats).

1. **Synchronous by default**: Most methods no longer return Promises
2. **Property accessors**: Some getters are now properties
3. **Module name**: Uses `DeviceInfoModule` instead of `DeviceInfo`
4. **Event listeners**: Raw battery/network state listeners are not exposed; use the provided React
   hooks (e.g. `useBatteryLevel`, `usePowerState`) for reactive monitoring instead. The compat layer
   re-exposes RNDI's hooks unchanged.

## Troubleshooting

### TypeScript Errors After Migration

If you see type errors after migration:

```bash
# Clear TypeScript cache
rm -rf node_modules/.cache
yarn install

# Restart TypeScript server in your IDE
```

### Runtime Errors

If you get "Cannot read property" errors:

1. Ensure `react-native-nitro-modules` is installed as peer dependency
2. Run `pod install` on iOS
3. Clean build (`yarn android` / `yarn ios` with clean)

### Missing Methods

If a method is not available:

1. Check the [API Reference](/api/device-info) for the correct method name
2. Some methods may have been renamed or consolidated
3. Open an issue on GitHub if you need a specific method

---

## Migrating from expo-device and expo-application {#migrating-from-expo-device}

`react-native-nitro-device-info/compat/expo` exports the same names and types as `expo-device` and `expo-application`, so call sites stay unchanged. The two packages share no export name, so one entry point covers both.

### Drop-in path (recommended) {#expo-drop-in}

```bash
npx react-native-nitro-device-info migrate --expo
```

```typescript
// Before
import * as Device from 'expo-device';
import * as Application from 'expo-application';

// After (rewritten automatically — call sites unchanged)
import * as Device from 'react-native-nitro-device-info/compat/expo';
import * as Application from 'react-native-nitro-device-info/compat/expo';
```

`--expo` also rewrites `react-native-device-info` imports, as the command does without it. The `expo` package is not required. Test the APIs your app uses, then remove the old packages.

As in Expo, unavailable values are `null`, and a method that the platform does not support fails with the code `ERR_UNAVAILABLE`.

### Differences from Expo {#expo-differences}

| API | Difference |
| --- | --- |
| `deviceYearClass` | Estimated from RAM. The number can differ from Expo's. |
| `modelId`, `modelName` | On an iOS simulator, the simulated device instead of `arm64`. |
| `deviceType` | An iPad app running on a Mac is `TABLET`, not `DESKTOP`. Use [`DeviceInfoModule.isiOSAppOnMac`](/api/device#isiosapponmac-boolean) to detect the Mac. |
| `applicationName` | On iOS, uses `CFBundleName` when `CFBundleDisplayName` is missing. Expo returns `null`. |
| `isRootedExperimentalAsync()` | Runs the broader checks of `isDeviceCompromised()`. |
| `isSideLoadingEnabledAsync()` | Resolves to `false` without the `REQUEST_INSTALL_PACKAGES` permission. Expo rejects. |
| `getInstallReferrerAsync()` | Every failure rejects with the code `ERR_APPLICATION_INSTALL_REFERRER`. |
| `getAppleStoreEnvironmentAsync()` | Falls back to the provisioning profile or receipt when StoreKit has no verified transaction. Expo returns `null`. |
| `getIosPushNotificationServiceEnvironmentAsync()` | Derived from the signing type. It does not show whether the app has the push entitlement. |
| Web | No user agent parsing: `manufacturer`, `modelName`, and `osVersion` are `null`, and `deviceType` is `UNKNOWN`. |

Use [`getInstallEnvironment()`](./application.md#getinstallenvironment-promiseinstallenvironment) to tell TestFlight from a development build. Expo reports both as `sandbox`.

### Native path (optional) {#expo-native-path}

Most APIs also have an equivalent on `DeviceInfoModule`.

### Key Differences

| Aspect | expo-device | react-native-nitro-device-info |
|--------|-------------|-------------------------------|
| Architecture | Expo Module API | Nitro Modules (JSI) |
| Sync/Async | Mixed (some async) | Mostly synchronous |
| Expo Dependency | Requires Expo | Works with bare React Native |
| Performance | Good | Direct synchronous access; measure in your app |

### API Migration Reference

| expo-device | react-native-nitro-device-info | Notes |
|-------------|-------------------------------|-------|
| `Device.brand` | `DeviceInfoModule.brand` | Same |
| `Device.manufacturer` | `DeviceInfoModule.manufacturer` | Same |
| `Device.modelName` | `DeviceInfoModule.model` | On Android use `deviceId` |
| `Device.modelId` | `DeviceInfoModule.deviceId` | iOS only |
| `Device.designName` | `DeviceInfoModule.device` | Android only |
| `Device.productName` | `DeviceInfoModule.product` | Android only |
| `Device.deviceYearClass` | `DeviceInfoModule.deviceYearClass` | Same |
| `Device.totalMemory` | `DeviceInfoModule.totalMemory` | Same |
| `Device.supportedCpuArchitectures` | `DeviceInfoModule.supportedAbis` | Android only |
| `Device.osName` | `DeviceInfoModule.systemName` | Different property name |
| `Device.osVersion` | `DeviceInfoModule.systemVersion` | Different property name |
| `Device.osBuildId` | `DeviceInfoModule.display` | On iOS use `buildId` |
| `Device.osInternalBuildId` | `DeviceInfoModule.buildId` | Different property name |
| `Device.osBuildFingerprint` | `DeviceInfoModule.fingerprint` | Android only |
| `Device.platformApiLevel` | `DeviceInfoModule.apiLevel` | Android only |
| `Device.deviceName` | `DeviceInfoModule.deviceName` | Same |
| `Device.DeviceType` | `DeviceInfoModule.deviceType` | Returns string enum |
| `Device.getDeviceTypeAsync()` | `DeviceInfoModule.deviceType` | Now sync |
| `Device.getUptimeAsync()` | `DeviceInfoModule.getUptime()` | Now sync, returns ms |
| `Device.isRootedExperimentalAsync()` | `DeviceInfoModule.isDeviceCompromised()` | Sync, broader detection |
| `Device.isSideLoadingEnabledAsync()` | `DeviceInfoModule.isSideLoadingEnabled()` | Now sync, Android only |

### Migration Example

**Before** (`expo-device`):
```typescript
import * as Device from 'expo-device';

async function getDeviceInfo() {
  const deviceType = await Device.getDeviceTypeAsync();
  const isRooted = await Device.isRootedExperimentalAsync();
  const canSideload = await Device.isSideLoadingEnabledAsync();

  return {
    brand: Device.brand,
    model: Device.modelName,
    yearClass: Device.deviceYearClass,
    totalMemory: Device.totalMemory,
    deviceType,
    isRooted,
    canSideload,
  };
}
```

**After** (`react-native-nitro-device-info`):
```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getDeviceInfo() {
  // All synchronous - no async/await needed!
  return {
    brand: DeviceInfoModule.brand,
    model: DeviceInfoModule.model,
    yearClass: DeviceInfoModule.deviceYearClass,
    totalMemory: DeviceInfoModule.totalMemory,
    deviceType: DeviceInfoModule.deviceType,
    isRooted: DeviceInfoModule.isDeviceCompromised(),
    canSideload: DeviceInfoModule.isSideLoadingEnabled(),
  };
}
```

### APIs Not Available

These `expo-device` APIs do not have direct equivalents:

| expo-device API | Alternative |
|-----------------|-------------|
| `Device.isDevice` | Use `!DeviceInfoModule.isEmulator` |
| `Device.getPlatformFeaturesAsync()` | `DeviceInfoModule.systemAvailableFeatures` |

### Platform-Specific Considerations

#### Uptime Behavior

On iOS, `getUptime()` is supported only for app-event timing: measuring elapsed time, enabling timers, or converting app-event uptime to an absolute timestamp with `startupTime`. Keep raw uptime and boot timestamps out of generic device-info payloads. See [iOS Privacy Manifest](../guide/getting-started.md#ios-privacy-manifest) for the declared purposes and transmission limits.

- **expo-device**: Returns uptime in milliseconds (excludes deep sleep)
- **react-native-nitro-device-info**: Returns uptime in milliseconds (excludes deep sleep)
  - iOS: Uses `systemUptime`
  - Android: Uses `uptimeMillis()`
  - Both platforms return consistent "active time" matching expo-device behavior

#### Device Year Class

This library estimates the year class mainly from RAM. On iOS, `expo-device` looks it up by device model, so the numbers can differ. The year class represents an estimated year that the device's hardware was considered high-end.

#### Root/Jailbreak Detection

- **expo-device**: `isRootedExperimentalAsync()` - Experimental, basic checks
- **react-native-nitro-device-info**: `isDeviceCompromised()` - Comprehensive detection
  - Android: Checks su binaries, root apps, system properties, test-keys
  - iOS: Checks Cydia, jailbreak files, sandbox escape, suspicious paths

---

## Migrating from react-native-carrier-info

If you're using `react-native-carrier-info` for carrier information, you can consolidate into `react-native-nitro-device-info`.

### API Migration Reference

| react-native-carrier-info | react-native-nitro-device-info | Notes |
|---------------------------|-------------------------------|-------|
| `await CarrierInfo.allowsVOIP()` | `DeviceInfoModule.carrierAllowsVOIP` | Now sync property |
| `await CarrierInfo.carrierName()` | `DeviceInfoModule.getCarrierSync()` | Now sync method |
| `await CarrierInfo.isoCountryCode()` | `DeviceInfoModule.carrierIsoCountryCode` | Now sync property |
| `await CarrierInfo.mobileCountryCode()` | `DeviceInfoModule.mobileCountryCode` | Now sync property |
| `await CarrierInfo.mobileNetworkCode()` | `DeviceInfoModule.mobileNetworkCode` | Now sync property |
| `await CarrierInfo.mobileNetworkOperator()` | `DeviceInfoModule.mobileNetworkOperator` | Now sync property |

### Migration Example

**Before** (`react-native-carrier-info`):
```typescript
import CarrierInfo from 'react-native-carrier-info';

async function getCarrierDetails() {
  const carrierName = await CarrierInfo.carrierName();
  const allowsVOIP = await CarrierInfo.allowsVOIP();
  const isoCountryCode = await CarrierInfo.isoCountryCode();
  const mcc = await CarrierInfo.mobileCountryCode();
  const mnc = await CarrierInfo.mobileNetworkCode();
  const operator = await CarrierInfo.mobileNetworkOperator();

  return { carrierName, allowsVOIP, isoCountryCode, mcc, mnc, operator };
}
```

**After** (`react-native-nitro-device-info`):
```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getCarrierDetails() {
  // All synchronous - no async/await needed!
  return {
    carrierName: DeviceInfoModule.getCarrierSync(),
    allowsVOIP: DeviceInfoModule.carrierAllowsVOIP,
    isoCountryCode: DeviceInfoModule.carrierIsoCountryCode,
    mcc: DeviceInfoModule.mobileCountryCode,
    mnc: DeviceInfoModule.mobileNetworkCode,
    operator: DeviceInfoModule.mobileNetworkOperator,
  };
}
```

### Key Benefits

1. **No async/await**: All carrier properties are synchronous
2. **Single dependency**: No need to install separate carrier-info package
3. **Unified API**: Carrier info alongside 80+ other device properties

### Platform Notes

- **iOS**: Uses `CTTelephonyNetworkInfo` and `CTCarrier` APIs. In apps built with the iOS 16.4 SDK or later, these properties do not contain the real carrier, even with a SIM card. See [Carrier Information](/api/connectivity#carrier-information-7-apis)
- **Android**: Uses `TelephonyManager` APIs
- **carrierAllowsVOIP**: Not the real carrier policy on iOS (see above), always `true` on Android (no equivalent API)
- **No SIM card**: The string properties return `""`, except `getCarrierSync()`, which returns `"unknown"` on iOS

## Need Help?

- [Complete API Reference](/api/device-info)
- [Type Definitions](/api/types)
- [Examples](/examples/basic-usage)
- [GitHub Issues](https://github.com/l2hyunwoo/react-native-nitro-device-info/issues)
