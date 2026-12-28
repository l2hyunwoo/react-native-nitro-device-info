# Expo Setup

Install `@nitro-device-info/react-native` in an Expo app and build the app again. If you use [Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/) (`expo prebuild`), you do not have to edit `ios/` or `android/` by hand. The library has a config plugin for the few APIs that need native settings.

## Requirements {#requirements}

- An [Expo development build](https://docs.expo.dev/develop/development-builds/introduction/) or EAS Build. Expo Go does not contain the native code of this library.
- An Expo SDK with React Native 0.88.0 or later and React 19.3.0 or later.
- iOS 16.0 or later as the deployment target, and Swift Package Manager. 2.x does not support CocoaPods on iOS, so check which one your Expo project uses before you install.
- On Android with React Native 0.89, [temporary C++ flags](/guide/v2#react-native-089-on-android) in `android/build.gradle`. Expo generates this file, and we have not tested these flags with Expo.

## Install

```bash
npx expo install @nitro-device-info/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887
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
        "@nitro-device-info/react-native",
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
| `enableSerialNumber` | `false` | Declares Android `READ_PHONE_STATE`. Your app must request runtime permission separately. Android 10+ restricts serial access further, so ordinary apps generally receive `undefined` even after granting it. |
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

The optional `@nitro-device-integrity/react-native` package has its own config plugin. The plugin has not been tested with 2.x.

```bash
npx expo install @nitro-device-integrity/react-native@next react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 nitro-core@1.0.0-nightly.145.g8bde43445887
```

```json
{
  "expo": {
    "plugins": [
      [
        "@nitro-device-integrity/react-native",
        {
          "appAttest": true
        }
      ]
    ]
  }
}
```

| Option | Default | Effect |
| --- | --- | --- |
| `appAttest` | `false` | Adds the iOS `com.apple.developer.devicecheck.appattest-environment` entitlement (value `development`) so `DCAppAttestService` works. |

The entitlement value is always written as `development`. iOS ignores it on builds distributed through TestFlight or the App Store and uses the production environment automatically, so a single value is correct for both.

:::warning App Attest also needs a portal capability
The plugin writes the entitlement, but it cannot enable the App Attest capability on your App ID. Turn on **App Attest** for your App ID in the Apple Developer portal (or let EAS / Xcode automatic signing manage it). Without that capability the build fails to sign (error `0xE8008016`).
:::

Play Integrity (Android) and DeviceCheck (iOS) need no entitlement or permission — only a runtime `cloudProjectNumber` for Play Integrity — so they require no config plugin.

## Verifying the result

After `npx expo prebuild --clean`, you can confirm the injected settings:

- `android/app/src/main/AndroidManifest.xml` contains `<uses-permission android:name="android.permission.READ_PHONE_STATE" />` when `enableSerialNumber` is on.
- `ios/<app>/<app>.entitlements` contains the `appattest-environment` key when `appAttest` is on.
- `ios/<your app>/Info.plist` contains the five schemes under `LSApplicationQueriesSchemes` when `enableJailbreakUrlSchemes` is on.

Running prebuild again does not duplicate these entries — the plugins are idempotent.
