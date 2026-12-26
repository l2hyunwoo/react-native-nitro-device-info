---
"@nitro-device-info/react-native": minor
---

Add charging details, refresh rate, chip, and WebView information.

- `getChargingState()` and `addChargingStateListener()` report the charging status, including `"notCharging"`, and the power source: AC, USB, wireless, or dock. iOS does not tell the kind of charger and reports `"external"`.
- `getRefreshRate()` and `addRefreshRateListener()` follow the refresh rate of the main display on Android. `getMaxRefreshRate()` also works on iOS.
- `getWebViewVersion()` returns the version of the Android WebView or of iOS WebKit.
- Android only: `getBatteryCycleCount()` (Android 14+), `mediaPerformanceClass`, `socManufacturer`, `socModel` (Android 12+), and `getIsDeveloperOptionsEnabled()`.
