---
"@nitro-device-info/react-native": minor
---

**Breaking change on Android:** `DeviceInfoModule.model` now returns `Build.MODEL` instead of `Build.DEVICE`, and `DeviceInfoModule.deviceId` returns `Build.BOARD` instead of `Build.MODEL`. Read `device` for the earlier `model` value and `model` for the earlier `deviceId` value. `getModel()` and `getDeviceId()` in `compat` return the same new values, which match `react-native-device-info`. iOS values stay the same. This applies to the React Native and NitroUI packages.
