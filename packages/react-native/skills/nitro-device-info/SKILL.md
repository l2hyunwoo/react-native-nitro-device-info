---
name: nitro-device-info
description: Read device, OS, battery, storage, and app information in React Native with @nitro-device-info/react-native, or move an app from react-native-device-info or react-native-nitro-device-info 1.x. Use when code imports one of these packages or when a device value looks wrong after the move.
license: MIT
---

# Nitro Device Info

This file describes the installed version. Types and JSDoc are in `src/DeviceInfo.nitro.ts` of this package.

## When to use it

- The app uses `react-native-device-info` and wants a package built on Nitro Modules with the same function names.
- The app needs device values synchronously or through hooks.

## When to use something else

- An Expo app that needs only the model, OS version, or app version can use `expo-device` and `expo-application`. Do not add a package for that.
- To show the OS or a version check, `Platform` from React Native can be enough.
- To protect a request from modified devices, use attestation that a server verifies. Root and emulator checks on the device are only hints.
- The app must stay on CocoaPods or on `react-native-nitro-modules` 0.x: use the stable package, `react-native-nitro-device-info`.
- NitroUI apps use `@nitro-device-info/nitro-ui`. It has no `/compat`.
- Windows and visionOS are not supported. Expo Go does not work.

## Set up

1. Install `@nitro-device-info/react-native@next`, `react-native-nitro-modules`, and `nitro-core`. Use the exact Nitro versions from this package's `peerDependencies`. This version is a prerelease.
2. iOS needs Swift Package Manager and a deployment target of 16.0 or later. Set the target first. Then run `npx react-native spm update`, or `npx react-native spm add --deintegrate` if the app uses CocoaPods. The second command removes CocoaPods from the app, so ask the user first. Every native dependency needs a `Package.swift`.
3. Android with React Native 0.89 needs temporary C++ flags in `android/build.gradle`. Without them the build fails with `folly/folly-config.h file not found`. Copy them from the [installation guide](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/guide/v2#react-native-089-on-android).
4. Rebuild the native app.

## Two APIs

| Import | Use it for |
| --- | --- |
| `import { DeviceInfoModule } from '@nitro-device-info/react-native'` | New code. Most values are properties: `DeviceInfoModule.brand`. |
| `import DeviceInfo from '@nitro-device-info/react-native/compat'` | Code moved from `react-native-device-info`. Same names and signatures. |

## Common mistakes

- **Mixing the two APIs.** The root export has no `getBrand()`, and `/compat` has no `brand`.
- **Android model names.** `DeviceInfoModule.model` is `Build.MODEL` ("Pixel 7") and `DeviceInfoModule.deviceId` is `Build.BOARD`. 1.x returned other values.
- **Missing values.** The root API returns `undefined`. `/compat` returns placeholders such as `'unknown'`, `''`, or `-1`, as `react-native-device-info` does. Handle them before you store or compare the value.
- **Using `uniqueId` as a permanent ID on iOS.** It is `identifierForVendor`. It can change after the user removes all apps of the vendor.

## Migrate from react-native-device-info

1. **Before you change anything**, run the check below and read the `getUniqueId` results. If a server or stored data uses that ID, ship a version that reads the ID with `react-native-device-info` and saves it. You cannot read the old ID with this package.
2. Install this package and run `npx -p @nitro-device-info/react-native nitro-device-info migrate`. It changes imports to `/compat` and leaves the calls alone. Add `--dry` to preview.
3. Handle the calls whose value changes. The types stay the same, so TypeScript does not find them:

   | Call | Value after the move | Do this |
   | --- | --- | --- |
   | `getUniqueId()`, `getUniqueIdSync()` | Can be a different ID on iOS | Save the old ID first, or link the IDs on the server |
   | `getInstanceId()`, `getInstanceIdSync()` | Always `'unknown'` | Use the Firebase Installations SDK or your own ID |
   | `getAppSetId()` | Always `{ id: 'unknown', scope: -1 }` | Call the App Set SDK from native code |
   | `getUserAgentSync()` | Always `''` | `await getUserAgent()` |
   | `getInstallReferrerSync()` | Always `'unknown'` | `await getInstallReferrer()` |

4. Remove `react-native-device-info`, change `jest.mock()` calls, and rebuild.

## Upgrade from react-native-nitro-device-info 1.x

Run `npx -p @nitro-device-info/react-native nitro-device-info migrate --from-1x`. It changes the imports and lists the lines to check. Then follow the setup steps and run TypeScript, which finds values that can now be `undefined`.

## Check the app

```sh
npx -p @nitro-device-info/react-native nitro-device-info check --json
```

It lists each call from the table with its file and line, before or after the move. It only reads files. It does not follow values that the app exports from its own module, so search for wrappers yourself. Exit code 1 means errors, and 2 means that the check did not finish.

Docs: https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ (plain text for agents: `llms.txt`)
