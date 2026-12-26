---
"@nitro-device-info/react-native": patch
---

Android: `getInstallReferrer()` now uses only the first answer from the install referrer service. A second answer could crash the app. It also closes the connection when the service disconnects or the call is cancelled.
