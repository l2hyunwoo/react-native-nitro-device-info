---
"react-native-nitro-device-info": minor
"@react-native-nitro-device-info/mcp-server": patch
---

Support tvOS 15.1+ in apps that use `react-native-tvos` with CocoaPods. APIs without a value on tvOS, such as the battery getters, return their documented fallback. On Mac Catalyst, `deviceId` is now the Mac model identifier instead of the CPU architecture, and the jailbreak checks no longer report every Mac as compromised. The MCP server shows the support of each API on iOS, Mac Catalyst, and tvOS.
