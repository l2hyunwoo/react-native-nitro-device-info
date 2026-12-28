---
'@nitro-device-info/react-native': patch
---

`migrate --from-1x` now prints `npm uninstall react-native-nitro-device-info`. Before, the command also listed the `compat` import paths, which are not package names.
