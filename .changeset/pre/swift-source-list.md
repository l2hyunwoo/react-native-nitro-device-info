---
"@nitro-device-info/react-native": patch
---

iOS: an incremental build after a package upgrade now compiles Swift files that the new version adds. In NitroUI apps, Xcode could reuse the old file list and fail with `cannot find ... in scope`.
