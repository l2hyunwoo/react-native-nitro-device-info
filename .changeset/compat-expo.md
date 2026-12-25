---
"@nitro-device-info/react-native": minor
---

Add `@nitro-device-info/react-native/compat/expo`, a drop-in replacement for `expo-device` and `expo-application`. `migrate --expo` rewrites their imports. `buildId` now returns the OS build version on iOS instead of `"unknown"`.
