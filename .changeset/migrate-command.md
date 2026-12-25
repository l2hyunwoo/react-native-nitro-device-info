---
"@nitro-device-info/react-native": patch
---

Fix `npx -p @nitro-device-info/react-native nitro-device-info migrate`, which failed with `Cannot find module 'jscodeshift/src/Runner'`. The command now has no dependencies and keeps the quote style of each import. The iOS setup docs now give the Swift Package Manager command that also converts existing CocoaPods apps.
