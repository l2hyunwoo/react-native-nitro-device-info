---
'@nitro-device-info/react-native': patch
---

Importing the package no longer throws where Nitro is not installed, such as in server rendering. Nitro now loads when you first read a value.
