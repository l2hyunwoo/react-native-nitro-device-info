# Changelog

## 1.2.7

### Patch Changes

- 67b3f17: Correct the docs: the `tsconfig.json` settings, the APIs whose values differ from `react-native-device-info`, what the codemod does not change, the `getHasGms()` dependency, carrier values on iOS, and the `deviceYearClass` table.
- 32702bb: Expo config plugin: add the `enableJailbreakUrlSchemes` option, off by default. It declares the five URL schemes that `isDeviceCompromised()` and `verifyDeviceIntegrity()` look for on iOS and keeps the schemes that your app already declares.
- cd8cbb6: `init` no longer replaces a `.mcp.json` or `.cursor/mcp.json` that it cannot read. A comment, a trailing comma, or a byte order mark in the file made it write a new file, and the settings of your other MCP servers were lost. It now leaves such a file as it is, prints the entry to add, and exits with an error. Files with a byte order mark are read normally.
- 1df5778: Rewrite the READMEs. The library README on npm now has a code example, the install steps, and a note about Android model names. The MCP server README starts with the quick setup.

## 1.2.6

### Patch Changes

- 2149c49: Update the Basic Check and Conditional Feature Access examples of the device integrity docs. They now use the result of `isDeviceCompromised()` as one signal and do not block the content or device authentication because of it.
- f536989: Docs: iOS apps must declare five URL schemes in `Info.plist` for the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()`. Without the declaration, this check always finds nothing. The other checks are not affected. The device integrity page has the entries to add.
- 52268f3: Index `isiOSAppOnMac`.
- d1a1c9a: The server now reports the version of the installed package to MCP clients. It always reported `1.0.0` before.

## 1.2.5

### Patch Changes

- 8b9cbe2: Update the bundled README and documentation pages.
- 8b9cbe2: Split the bundled `DeviceInfoModule` reference into one page per topic and remove performance claims that had no measurement.

## 1.2.4

### Patch Changes

- 5fd8855: Support tvOS 15.1+ in apps that use `react-native-tvos` with CocoaPods. APIs without a value on tvOS, such as the battery getters, return their documented fallback. On Mac Catalyst, `deviceId` is now the Mac model identifier instead of the CPU architecture, and the jailbreak checks no longer report every Mac as compromised. The MCP server shows the support of each API on iOS, Mac Catalyst, and tvOS.

## 1.2.3

### Patch Changes

- 4e3109d: Index the charging, refresh rate, chip, and WebView APIs.
- 9184f78: Index the fold posture APIs.
- c1d6d68: Update the bundled docs with the changes that 2.x makes.
- 271e518: Index the thermal state and memory pressure APIs.

## 1.2.2

### Patch Changes

- 06b01a8: Update the bundled documentation: iOS needs CocoaPods, and new React Native 0.89 apps must switch from Swift Package Manager.

## 1.2.1

### Patch Changes

- 0d08f03: Index methods that take a callback, such as the new event listeners.
- e96892d: Update the bundled documentation with the Android `model` and `deviceId` values and the iOS `getUniqueId()` difference from `react-native-device-info`.
- a6a613c: Update the bundled documentation with the current package version and peer dependency ranges.
- 6defc15: The bundled specification and documentation now include `apiLevelFull`.
- e96892d: Index `getInstallEnvironment()` and the `/compat/expo` migration guide.

## 1.2.0

### Minor Changes

- c880ab4: The server no longer indexes the `react-native-nitro-device-integrity` attestation APIs. That package moved to its own repository.

## 1.1.3

### Patch Changes

- 79b79c6: iOS: fix builds with `use_frameworks! :linkage => :dynamic`. The podspec now declares the React Native dependencies (`install_modules_dependencies`, `React-jsi`, `React-callinvoker`) like the Nitro template, so `NitroDeviceInfo.framework` links the JSI symbols instead of failing with `Undefined symbols: facebook::jsi::*` in Release. The Nitro spec type is renamed to `NitroDeviceType` so the generated `DeviceType.hpp` no longer shadows react-native-vision-camera's header of the same name; the public `DeviceType` TypeScript type is unchanged. See https://github.com/l2hyunwoo/react-native-nitro-device-info/issues/179

## 1.1.2

### Patch Changes

- 2346bf5: iOS: `getUsedMemory()` now returns `phys_footprint` (what jetsam and Xcode's memory gauge use) instead of `resident_size`, and `maxMemory` returns the app's jetsam limit (`getUsedMemory()` + `os_proc_available_memory()`) instead of `-1`. `maxMemory` stays `-1` when `os_proc_available_memory()` returns 0: no limit applies (e.g. the Simulator) or the app has already exceeded its limit.

## 1.1.1

### Patch Changes

- 3d7b31e: Include core package READMEs and package-specific repository metadata in npm archives. Preserve the MCP server's bundled specifications and documentation, including the updated attestation API reference.

## 1.0.3

### Patch Changes

- [#57](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/57) [`8c28998`](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/8c28998f743822ef6440b44508e7d4524e4b599f) Thanks [@l2hyunwoo](https://github.com/l2hyunwoo)! - refactor: reorganize api-lists by document change

- [#53](https://github.com/l2hyunwoo/react-native-nitro-device-info/pull/53) [`2766f17`](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/2766f178e519173e8dbf0bfd5696a268ff8f2237) Thanks [@l2hyunwoo](https://github.com/l2hyunwoo)! - architecture: apply monorepo

All notable changes to `@react-native-nitro-device-info/mcp-server` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2025-12-03

### Fixed

- **npm publish workspace protocol error**: Added `.npmrc` with `workspaces=false` to fix npm publish failing due to yarn workspace protocol in dependencies

### Changed

- **@modelcontextprotocol/sdk**: Bumped from 1.23.0 to 1.24.0

## [1.0.0] - 2025-12-02

### Added

- **Initial Release**: MCP (Model Context Protocol) server for AI tool integration
  - Enables Claude, Cursor, Copilot, and other MCP-compatible AI tools to access accurate react-native-nitro-device-info documentation

- **MCP Tools**:
  - `search_docs`: Natural language documentation search with BM25 ranking algorithm
    - Supports type filtering (api, guide, tutorial, troubleshooting)
    - Returns relevance-scored results with platform information
  - `get_api`: Detailed API lookup with fuzzy matching (Levenshtein distance ≤3)
    - Returns full TypeScript signatures, parameters, examples
    - Includes import path suggestions and related APIs
  - `list_apis`: Filter and list APIs by category, platform, or kind
    - Supports 10+ categories (battery, memory, network, device-info, etc.)
    - Platform filtering (ios, android, both)
    - Kind filtering (method, property)

- **Documentation Indexing**:
  - Indexes 80+ APIs from DeviceInfo.nitro.ts
  - Parses JSDoc comments for descriptions, examples, and platform tags
  - Chunks markdown documentation by headings
  - Extracts platform-specific notes and limitations

- **Installation Methods**:
  - npx: `npx @react-native-nitro-device-info/mcp-server` (recommended)
  - Global: `npm install -g @react-native-nitro-device-info/mcp-server`
  - CLI command: `nitro-device-info-mcp`

- **CLI Commands**:
  - `init`: Automatically create MCP configuration files in your project
    - Creates `.cursor/mcp.json` for Cursor IDE
    - Creates `.mcp.json` for Claude Code
    - Safely merges with existing configurations
  - `--help`: Show usage information

- **AI Tool Configuration**:
  - Claude Desktop (macOS/Windows)
  - Cursor IDE (auto-configured via `init`)
  - Claude Code (auto-configured via `init`)
  - Any MCP-compatible client with stdio transport

[1.0.1]: https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/mcp-server-v1.0.1
[1.0.0]: https://github.com/l2hyunwoo/react-native-nitro-device-info/releases/tag/mcp-server-v1.0.0
