---
'react-native-nitro-device-info': patch
---

Find other installed apps on Android 11 and later. In apps that target API 30 or higher, the checks that look for an installed app failed there unless the app declared the package itself.

What changes in those apps after this update:

- `isDeviceCompromised()` and `verifyDeviceIntegrity()` can now return `true` on a device that has a root manager app installed. Before, they did not find these apps by package name. The file and build property checks did not change.
- `getHasHms()` now returns `true` when Huawei Mobile Services is installed. Before, it returned `false`.
- The library manifest declares the 13 packages that it looks up in `<queries>`, so they also appear in the merged manifest of your app. No permissions are added.
