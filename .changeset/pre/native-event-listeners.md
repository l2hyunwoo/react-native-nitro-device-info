---
"@nitro-device-info/react-native": minor
---

Add the native event listeners from 1.x and stop polling in the hooks.

- New methods: `addPowerStateListener`, `addLowPowerModeListener`, `addHeadphonesListener`, `addBrightnessListener` (iOS), and `addLocationEnabledListener`. Each one returns an unsubscribe function.
- All seven hooks now use native events instead of timers. Their return values did not change.
- Android: `lowPowerMode` in `getPowerState()` and `usePowerState()` now reports Battery Saver. It was always `false` before.
