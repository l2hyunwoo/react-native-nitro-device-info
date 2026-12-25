---
"react-native-nitro-device-info": patch
---

Android: fix minified (R8) release builds of apps without Google Play services. They failed with `Missing class com.google.android.gms.common.GoogleApiAvailability`. In these apps, `getHasGms()` returns `false`.
