---
"@nitro-device-info/react-native": patch
---

On iOS, `addLocationEnabledListener()` no longer blocks JavaScript until the system location services answer. Until then, other events also arrive on time, and removing listeners does not wait.
