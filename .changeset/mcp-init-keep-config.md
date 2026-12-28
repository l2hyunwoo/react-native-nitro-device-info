---
'@react-native-nitro-device-info/mcp-server': patch
---

`init` no longer replaces a `.mcp.json` or `.cursor/mcp.json` that it cannot read. A comment, a trailing comma, or a byte order mark in the file made it write a new file, and the settings of your other MCP servers were lost. It now leaves such a file as it is, prints the entry to add, and exits with an error. Files with a byte order mark are read normally.
