---
'@nitro-device-info/react-native': patch
---

Find other installed apps on Android 11 and later. In apps that target API 30 or higher, the checks that look for an installed app failed there unless the app declared the package itself. For example, `getHasHms()` returned `false` when Huawei Mobile Services was installed. The results of `getHasHms()` and of other APIs that use these checks can change after this update.

The library manifest now declares the 13 packages that it looks up in `<queries>`. They also appear in the merged manifest of your app. No permissions are added.
