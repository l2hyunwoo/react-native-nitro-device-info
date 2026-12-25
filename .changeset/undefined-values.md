---
"@nitro-device-info/react-native": minor
---

**Breaking:** return `undefined` when there is no value, instead of a placeholder such as `"unknown"`, `""`, `-1`, or `0`.

- The types of the affected members now include `undefined`, so TypeScript shows where to handle it. Real values are the same. See the list in the 2.x guide.
- `getIsAirplaneMode()`, `getIsDeveloperOptionsEnabled()`, and `previewSdkInt` on iOS, and `carrierAllowsVOIP` and `getHasNotch()` on Android, return `undefined`, because the platform does not tell the answer.
- `useBrightness` returns `null` on Android, and `batteryLevel` in `usePowerState` can be `undefined`.
- `isMouseConnected`, `isKeyboardConnected`, `hostNames`, and `isTabletMode` are removed. They were for Windows, which this package does not support.
- `/compat` and `/compat/expo` keep the 1.x values, except for the iOS carrier placeholder `"--"`, which is now `"unknown"`, and `getCarrierSync()` on Android devices without telephony, which is now `""`.
- `nitro-device-info migrate --from-1x` changes 1.x imports and lists the lines to check.
- The `react` peer dependency is now `>=19.3.0`, the lowest version that is tested.
