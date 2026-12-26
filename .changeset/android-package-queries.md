---
'@nitro-device-info/react-native': patch
---

Find other installed apps on Android 11 and later. The checks that look for an installed app always failed there, so `getHasHms()` returned `false` on devices with Huawei Mobile Services. The results of `getHasHms()` and of other APIs that use these checks can change after this update.

The library manifest now declares the 13 packages that it looks up in `<queries>`. They also appear in the merged manifest of your app. No permissions are added.
