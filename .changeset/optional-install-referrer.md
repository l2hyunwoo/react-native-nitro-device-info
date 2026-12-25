---
"@nitro-device-info/react-native": minor
---

Android: set `NitroDeviceInfo_enableInstallReferrer=false` in `gradle.properties` to leave out the Install Referrer library and its permission. `getInstallReferrer()` then resolves to `"unknown"`.
