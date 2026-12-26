---
name: nitro-device-info
description: Read device, OS, battery, storage, and app information in React Native with react-native-nitro-device-info, or move an app from react-native-device-info. Use when code imports either package or when a device value looks wrong after the move.
license: MIT
---

# Nitro Device Info

This file describes the installed version. `docs/` in this package has the full API, and `AGENTS.md` in this package says where to look.

## When to use it

- The app uses `react-native-device-info` and wants a package built on Nitro Modules with the same function names.
- The app needs device values synchronously or through hooks.

## When to use something else

- An Expo app that needs only the model, OS version, or app version can use `expo-device` and `expo-application`. Do not add a package for that.
- To show the OS or a version check, `Platform` from React Native can be enough.
- To protect a request from modified devices, use attestation that a server verifies. Root and emulator checks on the device are only hints.
- Windows and visionOS are not supported. Expo Go does not work.

## Set up

1. Install `react-native-nitro-device-info` and `react-native-nitro-modules`.
2. iOS needs CocoaPods. This version does not support Swift Package Manager, which new React Native 0.89 apps use by default. Create the app with `--skip-spm`, or run `npx react-native spm deinit` and then `pod install`.
3. Rebuild the native app.

## Two APIs

| Import | Use it for |
| --- | --- |
| `import { DeviceInfoModule } from 'react-native-nitro-device-info'` | New code. Most values are properties: `DeviceInfoModule.brand`. |
| `import DeviceInfo from 'react-native-nitro-device-info/compat'` | Code moved from `react-native-device-info`. Same names and signatures. |

## Common mistakes

- **Mixing the two APIs.** The root export has no `getBrand()`, and `/compat` has no `brand`.
- **Android model names.** `DeviceInfoModule.model` is `Build.DEVICE` ("panther") and `DeviceInfoModule.deviceId` is `Build.MODEL` ("Pixel 7"). `getModel()` from `/compat` returns "Pixel 7".
- **Treating a placeholder as a value.** Missing values come back as `'unknown'`, `''`, or `-1`, depending on the API and platform. Handle them before you store or compare the value.
- **Using `uniqueId` as a permanent ID on iOS.** It is `identifierForVendor`. It can change after the user removes all apps of the vendor.

## Migrate from react-native-device-info

1. **Before you change anything**, run the check below and read the `getUniqueId` results. If a server or stored data uses that ID, ship a version that reads the ID with `react-native-device-info` and saves it. You cannot read the old ID with this package.
2. Install this package and run `npx react-native-nitro-device-info migrate`. It changes imports to `/compat` and leaves the calls alone. Add `--dry` to preview.
3. Handle the calls whose value changes. The types stay the same, so TypeScript does not find them:

   | Call | Value after the move | Do this |
   | --- | --- | --- |
   | `getUniqueId()`, `getUniqueIdSync()` | Can be a different ID on iOS | Save the old ID first, or link the IDs on the server |
   | `getInstanceId()`, `getInstanceIdSync()` | Always `'unknown'` | Use the Firebase Installations SDK or your own ID |
   | `getAppSetId()` | Always `{ id: 'unknown', scope: -1 }` | Call the App Set SDK from native code |
   | `getUserAgentSync()` | Always `''` | `await getUserAgent()` |
   | `getInstallReferrerSync()` | Always `'unknown'` | `await getInstallReferrer()` |

4. Remove `react-native-device-info`, change `jest.mock()` calls, and rebuild.

## Check the app

```sh
npx react-native-nitro-device-info check --json
```

It lists each call from the table with its file and line, before or after the move. It only reads files. It does not follow values that the app exports from its own module, so search for wrappers yourself. Exit code 1 means errors, and 2 means that the check did not finish.

Docs: https://l2hyunwoo.github.io/react-native-nitro-device-info/ (plain text for agents: `llms.txt`)
