---
description: "Use react-native-nitro-device-info in an Expo development build, and decide if you need its config plugin."
---

# Expo Setup

Install `react-native-nitro-device-info` in an Expo app and build the app again. If you use [Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/) (`expo prebuild`), you do not have to edit `ios/` or `android/` by hand. The library has a config plugin for the few APIs that need native settings.

## Requirements {#requirements}

- An [Expo development build](https://docs.expo.dev/develop/development-builds/introduction/) or EAS Build. Expo Go does not contain the native code of this library.
- An Expo SDK whose React Native version works with your version of Nitro Modules.
- iOS 15.1 or later, with CocoaPods. 1.x does not support Swift Package Manager.

## Install

```bash
npx expo install react-native-nitro-device-info react-native-nitro-modules
```

Then make a new development build with `npx expo run:ios`, `npx expo run:android`, or EAS Build. A build that you made before you installed the library does not contain its native code.

Most APIs now work, and you do not have to list a plugin in your app config. To check, [read a few values](/guide/getting-started#verify-installation).

## When you need the config plugin

A few APIs read native capabilities that require a permission or an entitlement. Those are **opt-in**: the plugin only adds them when you ask, because requesting permissions you do not use can get an app rejected from the stores. Add the plugin to the `plugins` array in `app.json` (or `app.config.js`) and enable what you need:

```json
{
  "expo": {
    "plugins": [
      [
        "react-native-nitro-device-info",
        {
          "enableSerialNumber": true
        }
      ]
    ]
  }
}
```

If Expo manages your native directories, regenerate them after changing plugin options. `--clean` deletes and recreates `ios/` and `android/`; preserve manual native changes first:

```bash
npx expo prebuild --clean
```

Rebuild and install the native app after prebuild, using `npx expo run:ios`, `npx expo run:android`, or EAS Build. Restarting the JavaScript server alone does not apply native changes.

### Plugin options

| Option | Default | Effect |
| --- | --- | --- |
| `enableSerialNumber` | `false` | Declares Android `READ_PHONE_STATE`. Your app must request runtime permission separately. Android 10+ restricts serial access further, so ordinary apps generally receive `"unknown"` even after granting it. |
| `enableJailbreakUrlSchemes` | `false` | Adds five URL schemes to `LSApplicationQueriesSchemes` in the iOS `Info.plist` and keeps the schemes that your app declares. Without them, [the URL scheme check](/api/device-integrity#declare-the-url-schemes) always finds nothing. They count toward the iOS limit on declared schemes. |

For the serial number, the plugin only declares the permission; it does not request it at runtime or bypass [Android serial-number restrictions](https://developer.android.com/reference/android/os/Build#getSerial()). The library caches `serialNumber` on first access, so request any required permission before reading it.

### What is NOT injected (by design)

- **`getInstallReferrer()`**: The library already includes Google's Install Referrer library, so you do not have to change the manifest or Gradle files. If you do not need the referrer, you can [remove it](/api/application#getinstallreferrer-promisestring).
- **`getHasGms()`**: The library does not bundle Google Play Services. If neither your app nor another library includes `com.google.android.gms:play-services-base`, this method returns `false` even on a device with Google Play Services. See [`getHasGms()`](/api/platform-specific#gethasgms-boolean).
- **Location and carrier APIs**: `getIsLocationEnabled()` and the carrier getters read the state of the system and do not ask the user for permission. You do not need usage descriptions in `Info.plist`.
- **`isSideLoadingEnabled()`**: See the next section.

## `isSideLoadingEnabled()` requires manual setup

`isSideLoadingEnabled()` calls `canRequestPackageInstalls()`, which can return `true` only when the app declares the Android `REQUEST_INSTALL_PACKAGES` permission. The plugin does **not** add this permission, because Google Play restricts it. Google Play accepts it only if your app installs packages in a flow that the user starts. If you declare it only to read the sideloading status, your app can fail Play review.

If your app meets that condition, add `android.permission.REQUEST_INSTALL_PACKAGES` to [`android.permissions`](https://docs.expo.dev/versions/latest/config/app/#permissions) in your app config, and explain the use in the Play Console permissions declaration. Without the permission, `isSideLoadingEnabled()` returns `false`.

## Device attestation (App Attest / Play Integrity)

The optional `react-native-nitro-device-integrity` package has its own config plugin. It moved to its own repository. See [Expo config plugin](https://github.com/l2hyunwoo/react-native-nitro-device-integrity/blob/main/docs/device-attestation.md#expo-config-plugin) in that repository.

## Verifying the result

After `npx expo prebuild --clean`, you can confirm the injected settings:

- `android/app/src/main/AndroidManifest.xml` contains `<uses-permission android:name="android.permission.READ_PHONE_STATE" />` when `enableSerialNumber` is on.
- `ios/<your app>/Info.plist` contains the five schemes under `LSApplicationQueriesSchemes` when `enableJailbreakUrlSchemes` is on.

Running prebuild again does not duplicate these entries. The plugin is idempotent.
