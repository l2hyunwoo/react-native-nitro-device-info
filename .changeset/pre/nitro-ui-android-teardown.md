---
"@nitro-device-info/react-native": patch
---

NitroUI on Android: remove the system observers of all event listeners as soon as JavaScript reloads. Before, they stayed registered until the next garbage collection.
