---
"react-native-nitro-device-info": patch
---

**Values change on Android:** `getModel()` from `react-native-nitro-device-info/compat` now returns `Build.MODEL` instead of `Build.DEVICE`, and `getDeviceId()` returns `Build.BOARD` instead of `Build.MODEL`. These are the values that `react-native-device-info` returns. iOS values and the `model` and `deviceId` properties of `DeviceInfoModule` stay the same. If your app stored or reported the earlier compat values, plan for the change.
