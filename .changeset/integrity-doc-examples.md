---
'react-native-nitro-device-info': patch
'@react-native-nitro-device-info/mcp-server': patch
---

Update the Basic Check and Conditional Feature Access examples of the device integrity docs. They now use the result of `isDeviceCompromised()` as one signal and do not block the content or device authentication because of it.
