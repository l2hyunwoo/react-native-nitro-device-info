---
"react-native-nitro-device-info": minor
---

Add native event listeners and stop polling in the hooks.

- New methods: `addPowerStateListener`, `addLowPowerModeListener`, `addHeadphonesListener`, `addBrightnessListener` (iOS), and `addLocationEnabledListener`. Each one returns an unsubscribe function.
- All seven hooks now use native events instead of timers. Their return values did not change.
- Android: `lowPowerMode` in `getPowerState()` and `usePowerState()` now reports Battery Saver. It was always `false` before.
