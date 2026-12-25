---
"@nitro-device-info/react-native": minor
---

Add thermal state and memory pressure.

- `getThermalState()` and `addThermalStateListener()` report how hot the device is, with the same values on iOS and Android 10+.
- `getThermalHeadroom(forecastSeconds)` tells how close the device is to severe throttling (Android 11+, `undefined` elsewhere).
- `getAvailableMemory()` returns available memory in bytes.
- `addMemoryPressureListener()` reports when the system asks the app to free memory. Since Android 14, the system does not ask apps on screen.
