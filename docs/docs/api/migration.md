---
description: "Move an app from react-native-device-info with the /compat entry point and a codemod, and check changed values."
---

# Migration Guide

Replace `react-native-device-info`, `expo-device`, `expo-application`, or `react-native-carrier-info` with `react-native-nitro-device-info`. Go to the section for the library you use now:

- [react-native-device-info](#overview)
- [expo-device and expo-application](#migrating-from-expo-device)
- [react-native-carrier-info](#migrating-from-react-native-carrier-info)

## From react-native-device-info {#overview}

`react-native-nitro-device-info/compat` has the same functions, hooks, and default `DeviceInfo` object as `react-native-device-info` (RNDI) 15.x. You change the import paths and keep the rest of your code. Some functions return other values than in RNDI, so check those before you release.

You can also rewrite your code for the native API, `DeviceInfoModule`:

| Path | What you do | What you get |
|------|-------------|--------------|
| **Drop-in (recommended)** | Run one command that changes the imports. Then check the functions whose values differ. | Your code stays as it is. |
| **Native (optional)** | Rewrite each call by hand. | You read most values without `await`. New APIs, such as event listeners, are only here. |

Start with the drop-in path. Both can be in one app, so you can move single calls to the native API later.

## Drop-in Migration (recommended)

### 1. Save the iOS device ID {#save-ios-ids}

Skip this step if your app uses neither `getUniqueId()` nor `getUniqueIdSync()` on iOS. Both functions return the same ID.

RNDI keeps an ID in the Keychain. `react-native-nitro-device-info` does not read that ID and can return another one. If your app or your server uses the ID to recognize a device, save it **while RNDI is still in the app**:

Do not write the ID again when one is already saved. Otherwise a later version can replace the old ID with a new one.

```typescript
import DeviceInfo from 'react-native-device-info';

// readDeviceId() and saveDeviceId() are functions of your app that use its own storage.
// readDeviceId() returns null when nothing is saved.
if ((await readDeviceId()) === null) {
  await saveDeviceId(await DeviceInfo.getUniqueId());
}
```

If you must recognize a device after the user deletes and reinstalls the app, save the ID in the Keychain, as RNDI does. iOS deletes other storage, such as `NSUserDefaults`, together with the app.

Release this version, and wait until most users have opened it before you go on. The ID of a user who does not open this version is not saved. [iOS `getUniqueId()`](#ios-unique-id) explains the difference.

### 2. Install {#1-install}

On iOS, this package needs CocoaPods. If your app uses Swift Package Manager (SPM), the default in new React Native 0.89 apps, [switch it to CocoaPods](/guide/getting-started#ios-configuration) first.

```bash
npm install react-native-nitro-device-info react-native-nitro-modules
# or: yarn add react-native-nitro-device-info react-native-nitro-modules

cd ios && pod install && cd ..
```

Then rebuild the app. Restarting Metro does not add native code.

### 3. Run the codemod {#2-run-the-codemod}

**If you saved the iOS ID in step 1, change that code first.** The codemod also changes its import, so the same call then returns the new ID. Delete the code that saves the ID. From now on, read the saved ID, and use `getUniqueId()` or `getUniqueIdSync()` only when nothing is saved:

```typescript
import DeviceInfo from 'react-native-device-info';

const deviceId = (await readDeviceId()) ?? (await DeviceInfo.getUniqueId());
```

If your code calls `getUniqueIdSync()`, replace those calls too. When your storage is asynchronous, read the saved ID once at startup and keep it in memory:

```typescript
import DeviceInfo from 'react-native-device-info';

let deviceId: string | null = null;

// Call this once when the app starts, and wait for it before you show screens that need the ID.
export async function loadDeviceId(): Promise<void> {
  deviceId = (await readDeviceId()) ?? DeviceInfo.getUniqueIdSync();
}

// Use this in place of getUniqueIdSync().
export function getDeviceIdSync(): string {
  if (deviceId === null) {
    throw new Error('Call loadDeviceId() first.');
  }
  return deviceId;
}
```

The package has a command that changes the import paths from `react-native-device-info` to `react-native-nitro-device-info/compat`. It does not change your calls.

```bash
npx react-native-nitro-device-info migrate

# only one directory
npx react-native-nitro-device-info migrate src
```

It finds ES imports, re-exports, and `require()`:

```typescript
// Before
import DeviceInfo from 'react-native-device-info';
import { getModel, useBatteryLevel } from 'react-native-device-info';

// After (rewritten automatically — call sites unchanged)
import DeviceInfo from 'react-native-nitro-device-info/compat';
import { getModel, useBatteryLevel } from 'react-native-nitro-device-info/compat';
```

The command does not change `jest.mock('react-native-device-info')` or dynamic `import()` calls. It does not change settings such as `moduleNameMapper` of Jest, and it does not open `node_modules`, `lib`, `build`, or `dist`. Change these by hand before you remove the old package.

You can also do the whole step by hand: replace `'react-native-device-info'` with `'react-native-nitro-device-info/compat'` in your project. This also changes the mocks and dynamic imports. Search for both quote styles, but only in source files. In `package.json` and the lockfile, do not rename the dependency, because npm then cannot install it. If `package.json` or a Jest config file has the old name in a setting such as `moduleNameMapper`, change that name by hand. Otherwise your tests load the real module and not your mock.

### 4. Check the values that differ {#4-review-the-documented-caveats}

The functions have the same signatures as in RNDI, so you do not need to add or remove `await`. Some return other values:

1. The codemod ends with a list of the calls that no longer return a real value, or that return another ID. Fix the calls in the list. To see it again, or before you migrate, run:

   ```bash
   npx react-native-nitro-device-info check
   ```

2. Search your code for the functions in [Values that differ from RNDI](#values-that-differ-from-rndi). `check` does not list these.

`check` only reads files. It prints the file, the line, and the fix for each call to `getUniqueId`, `getInstanceId`, `getAppSetId`, `getUserAgentSync`, and `getInstallReferrerSync`. An `info` line marks code that passes the whole module on, because the check cannot see the calls there. The check does not open `build`, `dist`, or symbolic links.

To use the result in a script, add `--json`. The exit code is 1 for errors and 2 if the check did not finish.

### 5. Remove the old dependency {#3-remove-the-old-dependency}

If your app uses the iOS ID, remove RNDI only after most users have opened the version that has the code from [step 1](#save-ios-ids). The ID of a user who did not open that version is not saved. Then remove the package and rebuild the app:

```bash
npm uninstall react-native-device-info
```

## Compat Layer Caveats

These functions have no equivalent in this library, or only an asynchronous one. They always return the value in the table:

| API | Compat behavior | Why |
|-----|-----------------|-----|
| `getInstanceId()` / `getInstanceIdSync()` | Returns `'unknown'` | RNDI deprecated these (Firebase/GMS Instance ID is slated for removal). No native equivalent. |
| `getAppSetId()` | Returns `{ id: 'unknown', scope: -1 }` | Identical to RNDI's own value when the optional Play Services App Set dependency is absent. |
| `getUserAgentSync()` | Returns `''` | This library computes the user agent asynchronously (iOS WebView). Use the async `getUserAgent()` for a real value. |
| `getInstallReferrerSync()` | Returns `'unknown'` | The install referrer is only available asynchronously. Use the async `getInstallReferrer()`. |

All other functions read their value from this library. When a platform has no value, you can get another placeholder than in RNDI.

### Values that differ from RNDI

These functions return a real value, but not the one that RNDI returns. The table has the main differences, not all of them, so test the values that your app depends on.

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

The functions whose names end in `Sync` have the same differences.

### Android `getModel()` and `getDeviceId()` {#android-model-values}

After version 1.9.4, the compat layer returns the same Android values as RNDI. Versions up to 1.9.4 returned other values. iOS values did not change.

| Function | RNDI and compat after 1.9.4 | Compat up to 1.9.4 |
|----------|-----------------------------|--------------------|
| `getModel()` | `Build.MODEL` (`"Pixel 7"`) | `Build.DEVICE` (`"panther"`) |
| `getDeviceId()` | `Build.BOARD` | `Build.MODEL` (`"Pixel 7"`) |

If your app stored or reported values from an earlier compat version, expect different values after the update. `DeviceInfoModule.model` and `DeviceInfoModule.deviceId` keep their values in 1.x.

### iOS `getUniqueId()` {#ios-unique-id}

- RNDI saves the first ID that it reads in the Keychain and in `NSUserDefaults`. After that, `getUniqueId()` and `getUniqueIdSync()` always return the saved ID.
- `react-native-nitro-device-info` returns the current `identifierForVendor` each time. It does not read the ID that RNDI saved.

The two values can differ after you migrate. The new value can also change when the user removes all apps of your company (vendor) and installs one again. If your app uses the ID to recognize a device, [save the old ID](#save-ios-ids) before you remove RNDI.

## Native Migration (optional) {#native-migration-optional-for-maximum-performance}

Import `DeviceInfoModule` and rewrite the calls with the tables below. Use this path for new code, or when you want to read values without `await`.

### Key Differences

- **Most functions become properties.** Read them without parentheses.
- **Most values need no `await`.** This includes the unique ID, memory, storage, and battery level. The IP address, the MAC address, the carrier, and the install time still come as a Promise.
- **A missing value is a [fallback value](/api/#fallback-values) such as `"unknown"` or `-1`.** Check for it before you use the result.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

// react-native-device-info: DeviceInfo.getBrand()
const brand = DeviceInfoModule.brand;

// react-native-device-info: await DeviceInfo.getBatteryLevel()
const batteryLevel = DeviceInfoModule.getBatteryLevel();

// Still a Promise
const ipAddress = await DeviceInfoModule.getIpAddress();
```

### Quick Migration Reference

The [values that differ from RNDI](#values-that-differ-from-rndi) also differ here.

### Device Information

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `DeviceInfo.getDeviceId()` | `DeviceInfoModule.deviceId` | Property. On Android use `board` |
| `DeviceInfo.getBrand()` | `DeviceInfoModule.brand` | Property |
| `DeviceInfo.getModel()` | `DeviceInfoModule.model` | Property. On Android use `deviceId` |
| `DeviceInfo.getSystemName()` | `DeviceInfoModule.systemName` | Property |
| `DeviceInfo.getSystemVersion()` | `DeviceInfoModule.systemVersion` | Property |
| `await DeviceInfo.getUniqueId()` | `DeviceInfoModule.uniqueId` | Property, no `await` |
| `await DeviceInfo.getManufacturer()` | `DeviceInfoModule.manufacturer` | Property, no `await` |
| `DeviceInfo.isTablet()` | `DeviceInfoModule.isTablet` | Property |

### System Resources

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `await DeviceInfo.getTotalMemory()` | `DeviceInfoModule.totalMemory` | Property, no `await` |
| `await DeviceInfo.getUsedMemory()` | `DeviceInfoModule.getUsedMemory()` | Method, no `await` |
| `await DeviceInfo.getTotalDiskCapacity()` | `DeviceInfoModule.totalDiskCapacity` | Property, no `await` |
| `await DeviceInfo.getFreeDiskStorage()` | `DeviceInfoModule.getFreeDiskStorage()` | Method, no `await` |

### Battery Information

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `await DeviceInfo.getBatteryLevel()` | `DeviceInfoModule.getBatteryLevel()` | Method, no `await` |
| `await DeviceInfo.getPowerState()` | `DeviceInfoModule.getPowerState()` | Method, no `await` |
| `await DeviceInfo.isBatteryCharging()` | `DeviceInfoModule.getIsBatteryCharging()` | Method, no `await` |

### Application Metadata

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `DeviceInfo.getVersion()` | `DeviceInfoModule.version` | Property |
| `DeviceInfo.getBuildNumber()` | `DeviceInfoModule.buildNumber` | Property |
| `DeviceInfo.getBundleId()` | `DeviceInfoModule.bundleId` | Property |
| `DeviceInfo.getApplicationName()` | `DeviceInfoModule.applicationName` | Property |
| `DeviceInfo.getReadableVersion()` | `DeviceInfoModule.readableVersion` | Property |

### Network & Connectivity

| react-native-device-info | `react-native-nitro-device-info` | Notes |
|---------------------------|--------------------------------|-------|
| `await DeviceInfo.getIpAddress()` | `await DeviceInfoModule.getIpAddress()` | Still a Promise |
| `await DeviceInfo.getMacAddress()` | `await DeviceInfoModule.getMacAddress()` | Still a Promise |
| `await DeviceInfo.getCarrier()` | `await DeviceInfoModule.getCarrier()` | Still a Promise |
| `await DeviceInfo.isLocationEnabled()` | `await DeviceInfoModule.isLocationEnabled()` | Still a Promise |

### Step-by-Step (native path)

#### 1. Install the New Library

Do steps [1](#save-ios-ids) and [2](#1-install) of the drop-in path. If your app uses the iOS ID, save it, release that version, and wait until most users have opened it. Then install the package. Keep the old package for now.

#### 2. Update Imports

If you saved the iOS ID, delete the code that saves it. From now on, read the saved ID, and use `uniqueId` only when nothing is saved:

```typescript
const deviceId = (await readDeviceId()) ?? DeviceInfoModule.uniqueId;
```

Then change the imports:

```typescript
// Before
import DeviceInfo from 'react-native-device-info';

// After
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

#### 3. Update Module Name

Replace `DeviceInfo` with `DeviceInfoModule` in every call.

#### 4. Convert Method Calls to Properties

Look up each call in the tables. Where the table shows a property, remove the `get` prefix and the parentheses:

```typescript
// Before
const systemName = DeviceInfo.getSystemName();
const readableVersion = DeviceInfo.getReadableVersion();

// After
const systemName = DeviceInfoModule.systemName;
const readableVersion = DeviceInfoModule.readableVersion;
```

#### 5. Remove Unnecessary `await` Keywords

```typescript
// Before
const uniqueId = await DeviceInfo.getUniqueId();
const batteryLevel = await DeviceInfo.getBatteryLevel();

// After
const uniqueId = DeviceInfoModule.uniqueId;
const batteryLevel = DeviceInfoModule.getBatteryLevel();
```

#### 6. Test Your Changes

Run TypeScript first. It finds wrong names and missing arguments. Then start the app on iOS and Android and check that:

- every screen that shows device information still shows the right values
- the app handles a missing value, for example the battery level on an iOS simulator

#### 7. Remove the old library {#remove-the-old-library}

When no import of `react-native-device-info` is left, remove the package and rebuild the app. If your app uses the iOS ID, do this only after most users have opened the version that has the code from [step 1](#save-ios-ids). The ID of a user who did not open that version is not saved.

```bash
npm uninstall react-native-device-info
```

## Complete Example

### Before (react-native-device-info)

```typescript
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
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
import { Text, View } from 'react-native';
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

## React Hooks Migration

**Drop-in path:** The hooks in `react-native-nitro-device-info/compat` have the same names and result shapes as in RNDI. Two values differ: when the battery level cannot be read, RNDI returns `-1` and compat returns `null`, and `loading` of the headphone hooks is always `false`. The codemod changes the import, and the rest of your code stays as it is:

```tsx
import { Text } from 'react-native';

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

**Native path:** `react-native-nitro-device-info` has seven hooks. The headphone hooks return a `boolean` directly.

| react-native-device-info | Native root export | Notes |
|--------------------------|-------------------------------|-------|
| `useBatteryLevel()` | `useBatteryLevel()` | Identical (`number \| null`) |
| `useBatteryLevelIsLow()` | `useBatteryLevelIsLow()` | Identical |
| `usePowerState()` | `usePowerState()` | Identical |
| `useIsHeadphonesConnected()` | `useIsHeadphonesConnected()` | Returns `boolean` (compat wraps to `{ loading, result }`) |
| `useIsWiredHeadphonesConnected()` | `useIsWiredHeadphonesConnected()` | Returns `boolean` (compat wraps) |
| `useIsBluetoothHeadphonesConnected()` | `useIsBluetoothHeadphonesConnected()` | Returns `boolean` (compat wraps) |
| `useBrightness()` | `useBrightness()` | Identical (`number \| null`) |

The other hooks of RNDI (`useFirstInstallTime`, `useDeviceName`, `useHasSystemFeature`, `useIsEmulator`, `useManufacturer`) are only in `/compat`. In the native API, read these values from `DeviceInfoModule`.

The [Hooks API](/api/hooks) describes each hook.

### Events {#behavioral-changes-native-path-only}

To run code outside React when a value changes, use the [event listeners](/api/events) of `DeviceInfoModule`, such as `addPowerStateListener()` and `addHeadphonesListener()`. There is no listener for network changes. Use `@react-native-community/netinfo` for that.

## Troubleshooting

### TypeScript Errors After Migration

- **`Cannot find module 'react-native-nitro-device-info/compat'`** (`TS2307`), or `TS1479`: Set `moduleResolution` to `bundler`. See [TypeScript Configuration](/api/types#typescript-configuration).
- **An error in a call that is correct**: The editor can still use the old types. Restart its TypeScript server.

### Runtime Errors

An error such as "Cannot read property" usually means that the native code is not in the app:

1. Check that `react-native-nitro-modules` is in the `dependencies` of your app.
2. On iOS, run `pod install` in the `ios` directory again.
3. Delete the old build and build again. On Android, run `./gradlew clean` in the `android` directory. In Xcode, choose **Product > Clean Build Folder**.

### Missing Methods

1. Look for the old name in the tables above. Some methods have another name.
2. If it is not there, look for the value in the [API Reference](/api/device-info).
3. If you still miss a method, [open an issue](https://github.com/l2hyunwoo/react-native-nitro-device-info/issues).

---

## Migrating from expo-device and expo-application {#migrating-from-expo-device}

`react-native-nitro-device-info/compat/expo` has the same names and types as `expo-device` and `expo-application`, so you only change the imports. The two packages have no name in common, so one entry point replaces both.

### Drop-in path (recommended) {#expo-drop-in}

First [install the package](#1-install). Then run:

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

With `--expo`, the command still changes `react-native-device-info` imports too. The `expo` package is not required. Test the APIs that your app uses, then remove the old packages.

As in Expo, a value that cannot be read is `null`. A method that the platform does not support rejects or throws with the code `ERR_UNAVAILABLE`.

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

To tell TestFlight from a development build, use [`getInstallEnvironment()`](./application.md#getinstallenvironment-promiseinstallenvironment). Expo reports both as `sandbox`.

### Native path (optional) {#expo-native-path}

You can also read most values from `DeviceInfoModule`.

### Key Differences

| Aspect | expo-device | react-native-nitro-device-info |
|--------|-------------|-------------------------------|
| Reading values | Some need `await` | Most need no `await` |
| Missing value | `null` | A [fallback value](/api/#fallback-values) such as `"unknown"` or `-1` |
| Expo | Required | Not required |
| Native module | Expo Modules | Nitro Modules (JSI) |

### API Migration Reference

| expo-device | react-native-nitro-device-info | Notes |
|-------------|-------------------------------|-------|
| `Device.isDevice` | `!DeviceInfoModule.isEmulator` | `isEmulator` has the opposite meaning |
| `Device.brand` | `DeviceInfoModule.brand` | Same |
| `Device.manufacturer` | `DeviceInfoModule.manufacturer` | Same |
| `Device.modelName` | `DeviceInfoModule.model` | On Android use `deviceId` |
| `Device.modelId` | `DeviceInfoModule.deviceId` | iOS only |
| `Device.designName` | `DeviceInfoModule.device` | Android only |
| `Device.productName` | `DeviceInfoModule.product` | Android only |
| `Device.deviceYearClass` | `DeviceInfoModule.deviceYearClass` | Same |
| `Device.totalMemory` | `DeviceInfoModule.totalMemory` | Same |
| `Device.supportedCpuArchitectures` | `DeviceInfoModule.supportedAbis` | Different property name |
| `Device.osName` | `DeviceInfoModule.systemName` | Different property name |
| `Device.osVersion` | `DeviceInfoModule.systemVersion` | Different property name |
| `Device.osBuildId` | `DeviceInfoModule.display` | On iOS use `buildId` |
| `Device.osInternalBuildId` | `DeviceInfoModule.buildId` | Different property name |
| `Device.osBuildFingerprint` | `DeviceInfoModule.fingerprint` | Android only |
| `Device.platformApiLevel` | `DeviceInfoModule.apiLevel` | Android only |
| `Device.deviceName` | `DeviceInfoModule.deviceName` | Same |
| `Device.deviceType` | `DeviceInfoModule.deviceType` | A string such as `"Handset"`, not a number |
| `Device.getDeviceTypeAsync()` | `DeviceInfoModule.deviceType` | No `await` |
| `Device.getUptimeAsync()` | `DeviceInfoModule.getUptime()` | No `await`. Also in milliseconds |
| `Device.isRootedExperimentalAsync()` | `DeviceInfoModule.isDeviceCompromised()` | No `await`. Runs more checks |
| `Device.isSideLoadingEnabledAsync()` | `DeviceInfoModule.isSideLoadingEnabled()` | No `await`. Android only |
| `Device.getMaxMemoryAsync()` | `DeviceInfoModule.maxMemory` | No `await`. Also has a value on iOS |
| `Device.getPlatformFeaturesAsync()` | `DeviceInfoModule.systemAvailableFeatures` | No `await`. Android only |
| `Device.hasPlatformFeatureAsync(feature)` | `DeviceInfoModule.hasSystemFeature(feature)` | No `await`. Android only |

For `expo-application`:

| expo-application | react-native-nitro-device-info | Notes |
|------------------|-------------------------------|-------|
| `Application.applicationName` | `DeviceInfoModule.applicationName` | Same |
| `Application.applicationId` | `DeviceInfoModule.bundleId` | Different property name |
| `Application.nativeApplicationVersion` | `DeviceInfoModule.version` | Different property name |
| `Application.nativeBuildVersion` | `DeviceInfoModule.buildNumber` | Different property name |
| `Application.getAndroidId()` | `DeviceInfoModule.androidId` | Now a property. Android only |
| `Application.getIosIdForVendorAsync()` | `DeviceInfoModule.uniqueId` | No `await`. On Android, it is `ANDROID_ID` |
| `Application.getInstallReferrerAsync()` | `DeviceInfoModule.getInstallReferrer()` | Still a Promise. Android only |
| `Application.getInstallationTimeAsync()` | `DeviceInfoModule.getFirstInstallTime()` | Still a Promise. Milliseconds instead of a `Date` |
| `Application.getLastUpdateTimeAsync()` | `DeviceInfoModule.getLastUpdateTime()` | Still a Promise. Milliseconds instead of a `Date` |
| `Application.getIosApplicationReleaseTypeAsync()` | `DeviceInfoModule.getInstallEnvironment()` | Still a Promise. [Other values](./application.md#getinstallenvironment-promiseinstallenvironment) |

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
import { Platform } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getDeviceInfo() {
  return {
    brand: DeviceInfoModule.brand,
    model:
      Platform.OS === 'android' ? DeviceInfoModule.deviceId : DeviceInfoModule.model,
    yearClass: DeviceInfoModule.deviceYearClass,
    totalMemory: DeviceInfoModule.totalMemory,
    deviceType: DeviceInfoModule.deviceType,
    isRooted: DeviceInfoModule.isDeviceCompromised(),
    canSideload: DeviceInfoModule.isSideLoadingEnabled(),
  };
}
```

### Platform-Specific Considerations

#### Uptime Behavior

`getUptime()` and `getUptimeAsync()` of `expo-device` both return milliseconds and do not count the time that the device slept.

On iOS, `getUptime()` is supported only for app-event timing: measuring elapsed time, enabling timers, or converting app-event uptime to an absolute timestamp with `startupTime`. Keep raw uptime and boot timestamps out of generic device-info payloads. See [iOS Privacy Manifest](../guide/getting-started.md#ios-privacy-manifest) for the declared purposes and transmission limits.

#### Device Year Class

This library estimates the year class mainly from RAM. On iOS, `expo-device` looks it up by device model, so the numbers can differ. The year class represents an estimated year that the device's hardware was considered high-end.

#### Root/Jailbreak Detection

- **expo-device**: `isRootedExperimentalAsync()` - Experimental, basic checks
- **react-native-nitro-device-info**: `isDeviceCompromised()` - Comprehensive detection
  - Android: Checks su binaries, root apps, system properties, test-keys
  - iOS: Checks Cydia, jailbreak files, sandbox escape, suspicious paths

---

## Migrating from react-native-carrier-info

`react-native-nitro-device-info` also reads the carrier, so you can remove `react-native-carrier-info` after you change the calls. First [install the package](#1-install).

> [!WARNING]
> On iOS, apps built with the iOS 16.4 SDK or later cannot read the real carrier, even with a SIM card. This is a limit of iOS. See [Carrier Information](/api/connectivity#carrier-information-7-apis).

### API Migration Reference

None of these calls needs `await` any more.

| react-native-carrier-info | react-native-nitro-device-info | Notes |
|---------------------------|-------------------------------|-------|
| `await CarrierInfo.allowsVOIP()` | `DeviceInfoModule.carrierAllowsVOIP` | Property |
| `await CarrierInfo.carrierName()` | `DeviceInfoModule.getCarrierSync()` | Method |
| `await CarrierInfo.isoCountryCode()` | `DeviceInfoModule.carrierIsoCountryCode` | Property |
| `await CarrierInfo.mobileCountryCode()` | `DeviceInfoModule.mobileCountryCode` | Property |
| `await CarrierInfo.mobileNetworkCode()` | `DeviceInfoModule.mobileNetworkCode` | Property |
| `await CarrierInfo.mobileNetworkOperator()` | `DeviceInfoModule.mobileNetworkOperator` | Property |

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

### Platform Notes

- **`carrierAllowsVOIP`**: On iOS, it is not the real policy of the carrier (see above). On Android, it is always `true`, because Android has no such API.
- **No SIM card**: The string properties are `""`. `getCarrierSync()` is `"unknown"` on iOS.

## Need Help?

- [Complete API Reference](/api/device-info)
- [Type Definitions](/api/types)
- [Examples](/examples/basic-usage)
- [GitHub Issues](https://github.com/l2hyunwoo/react-native-nitro-device-info/issues)
