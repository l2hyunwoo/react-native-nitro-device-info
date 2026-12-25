---
"@nitro-device-info/react-native": minor
---

Add `apiLevelFull` and `getInstallEnvironment()` from 1.x.

- `apiLevelFull`: the Android API level with the minor version (`Build.VERSION.SDK_INT_FULL`, for example `3600001` for Android 16 QPR2). Below Android 16 the value is `apiLevel * 100000`. Returns `-1` on iOS and web.
- `getInstallEnvironment()`: tells App Store, TestFlight, development, ad hoc, and enterprise builds apart on iOS. Returns `"unknown"` on Android and web.
