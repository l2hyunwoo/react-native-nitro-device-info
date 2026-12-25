---
"react-native-nitro-device-info": minor
---

Add `apiLevelFull`: the Android API level with the minor version (`Build.VERSION.SDK_INT_FULL`, for example `3600001` for Android 16 QPR2). `apiLevel` is the same for every minor SDK release, so it cannot tell whether an API added in one is available. Below Android 16 the value is `apiLevel * 100000`. Returns `-1` on iOS and web.
