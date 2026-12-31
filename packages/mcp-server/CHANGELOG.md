# @nitro-device-info/mcp-server

Entries before 2.x are for the 1.x package `@react-native-nitro-device-info/mcp-server`.

## 2.0.0-next.10

### Patch Changes

- 2f19def: Rewrite the READMEs. The React Native and NitroUI READMEs on npm now have a code example, the install steps, and what to check before you use a value. The MCP server README starts with the quick setup.

## 2.0.0-next.9

### Patch Changes

- e5b04dc: Correct the docs: the `tsconfig.json` settings, the APIs whose values differ from `react-native-device-info`, what the codemod does not change, the `getHasGms()` dependency, carrier values on iOS, the `deviceYearClass` table, and the examples that did not handle `undefined`. The minimum iOS version is 16.0.
- 58fbd02: Expo config plugin: add the `enableJailbreakUrlSchemes` option, off by default. It declares the five URL schemes that `isDeviceCompromised()` and `verifyDeviceIntegrity()` look for on iOS and keeps the schemes that your app already declares.
- e5b04dc: Add `react-native-nitro-modules` and `nitro-core` to the install command on the home page of the docs.
- c4314fc: Docs: iOS apps must declare five URL schemes in `Info.plist` for the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()`. Without the declaration, this check always finds nothing. The other checks are not affected. The device integrity page has the entries to add.
- 0fa10aa: `init` no longer replaces a `.mcp.json` or `.cursor/mcp.json` that it cannot read. A comment, a trailing comma, or a byte order mark in the file made it write a new file, and the settings of your other MCP servers were lost. It now leaves such a file as it is, prints the entry to add, and exits with an error. Files with a byte order mark are read normally.

## 2.0.0-next.8

### Patch Changes

- 5ed9751: Update the Basic Check and Conditional Feature Access examples of the device integrity docs. They now use the result of `isDeviceCompromised()` as one signal and do not block the content or device authentication because of it.
- 916c3d4: Index `isiOSAppOnMac`.
- d36d8b1: Show the support of each API on iOS, Mac Catalyst, and tvOS.
- 77a790d: The server now reports the version of the installed package to MCP clients. It always reported `1.0.0` before.

## 2.0.0-next.7

### Patch Changes

- 08ed776: Split the bundled `DeviceInfoModule` reference into one page per topic.

## 2.0.0-next.6

### Patch Changes

- e029915: Index the charging, refresh rate, chip, and WebView APIs.
- 9bdca7f: Index the fold posture APIs.
- 912890c: Index the thermal state and memory pressure APIs.
- 8b54cdf: Describe the values that are `undefined` on a platform, and show how to check for a missing battery level.

## 2.0.0-next.5

### Patch Changes

- a96f4b4: Update the bundled documentation with the `/compat/expo` migration guide and the iOS `buildId` value.
- 6204238: Update the bundled documentation with the React Native 0.89 setup, the new Nitro versions, the tested versions, and the 2.x device attestation package.

## 2.0.0-next.4

### Patch Changes

- 8b7e2b6: Index methods that take a callback, such as the new event listeners.

## 2.0.0-next.3

### Patch Changes

- 382a56c: Update the bundled documentation with the 2.x Android `model` and `deviceId` values and the Swift Package Manager conversion command.
- d87b0ba: The bundled specification and documentation now include `apiLevelFull` and `getInstallEnvironment()`.

## 2.0.0-next.2

### Patch Changes

- 70318ed: Bundle 2.x docs that describe the iOS privacy manifest and setup through Swift Package Manager instead of CocoaPods.

## 2.0.0-next.1

### Patch Changes

- 39a4348: Publish the MCP server for the 2.x packages under the `next` tag. `init` now writes `@nitro-device-info/mcp-server@next` to the MCP config.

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
