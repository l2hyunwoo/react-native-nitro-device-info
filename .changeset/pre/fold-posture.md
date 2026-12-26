---
"@nitro-device-info/react-native": minor
---

Add fold posture and a tablet check for foldables.

- `getFoldPosture()` and `addFoldPostureListener()` report whether a foldable is closed, half open, or open (iOS 27.1+ and Android).
- `getIsTabletSized()` is like `isTablet`, but is also `true` while a foldable is open to the size of a tablet. `isTablet` does not change.
- NitroUI apps on Android now include Jetpack Window. React Native already includes the same version.
