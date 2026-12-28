---
'react-native-nitro-device-info': patch
'@react-native-nitro-device-info/mcp-server': patch
---

Docs: iOS apps must declare five URL schemes in `Info.plist` for the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()`. Without the declaration, this check always finds nothing. The other checks are not affected. The device integrity page has the entries to add.
