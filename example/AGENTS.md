<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-02-13 -->

# Example Apps

## Purpose
Container directory for React Native example applications demonstrating `@nitro-device-info/react-native` library usage.

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `showcase/` | Main demo app displaying all 80+ device properties (see `showcase/AGENTS.md`) |

## For AI Agents

### Working In This Directory
- Each subdirectory is a complete React Native app with independent package.json
- All apps use workspace:* for library dependency (changes reflect immediately for TS)
- Native changes require rebuilding the app
- iOS apps require `yarn react-native spm --yes` in the app directory before first run

### Common Patterns
- Library import: `import { DeviceInfoModule } from '@nitro-device-info/react-native'`
- Hook usage: `import { useBatteryLevel } from '@nitro-device-info/react-native'`

## Dependencies

### Internal
- All apps depend on `@nitro-device-info/react-native` (workspace:*)

### External
- react, react-native, react-native-nitro-modules, nitro-core (see each app's `package.json` for the versions)

<!-- MANUAL: -->
