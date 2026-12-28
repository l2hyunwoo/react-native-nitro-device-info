---
'react-native-nitro-device-info': minor
'@react-native-nitro-device-info/mcp-server': patch
---

Expo config plugin: add the `enableJailbreakUrlSchemes` option, off by default. It declares the five URL schemes that `isDeviceCompromised()` and `verifyDeviceIntegrity()` look for on iOS and keeps the schemes that your app already declares.
