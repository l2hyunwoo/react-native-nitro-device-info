---
"react-native-nitro-device-info": patch
---

Fix `npx react-native-nitro-device-info migrate`, which failed with `Cannot find module 'jscodeshift/src/Runner'`. The command now has no dependencies and keeps the quote style of each import.
