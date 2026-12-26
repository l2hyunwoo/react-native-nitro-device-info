# react-native-nitro-device-info

This file is for apps that install this package. The docs for the installed version are in `docs/`. Read them before you write code; other versions can differ.

- Setup: `docs/guide/getting-started.md`, or `docs/guide/expo-setup.md` for Expo
- API: `docs/api/device-info.md` (lists the page for each API), `docs/api/hooks.md`, `docs/api/types.md`
- Moving from `react-native-device-info` or `expo-device`: `docs/api/migration.md`

Most important:

- Rebuild the native app after you install or update. Expo Go is not supported.
- The root export has properties (`DeviceInfoModule.model`). `/compat` has `react-native-device-info` functions (`getModel()`). Do not mix the two styles.
- Values that a platform cannot provide are placeholders such as `"unknown"`, `-1`, or `false`, not errors. Check the platform badges on the API page.
- On Android, `DeviceInfoModule.deviceId` is `Build.MODEL` and `DeviceInfoModule.model` is `Build.DEVICE`.
- On iOS, do not collect or send raw `startupTime` or `getUptime()` values. See the privacy manifest section in `docs/guide/getting-started.md`.
