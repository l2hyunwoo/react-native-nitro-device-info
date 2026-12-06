---
"react-native-nitro-device-info": patch
---

Android: `isEmulator()` now returns `true` on current Google emulator images (`goldfish`/`ranchu` hardware, such as `sdk_gphone64_arm64`), and `isSideLoadingEnabled()` returns `false` instead of throwing `SecurityException` when the app does not declare `REQUEST_INSTALL_PACKAGES`.
