---
layout: home
title: Device information for React Native
home:
  title: "Device Info at the\nSpeed of Nitro ⚡️"
  lead: Read device, battery, network, and app information with properties, methods, and hooks. Runs on iOS, Android, and tvOS. On the web, you get the values that browser APIs provide.
  install: |-
    npm install @nitro-device-info/react-native@next \
      react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 \
      nitro-core@1.0.0-nightly.145.g8bde43445887
  mascot: { width: 334, height: 900 }
  actions:
    - { text: Install the library, link: /guide/getting-started }
    - { text: Browse the API, link: /api/ }
  tasksTitle: What do you want to do?
  tasks:
    - text: Install in an Expo app
      link: /guide/expo-setup
      details: Use a development build. Most APIs work without the config plugin.
    - text: Update the screen when a value changes
      link: /guide/react-hooks
      details: Hooks for battery, headphones, and brightness (iOS) listen to native events.
    - text: Replace react-native-device-info
      link: /api/migration
      details: Rewrite your imports with one command, then review the values that differ.
    - text: Replace expo-device or expo-application
      link: /api/migration#migrating-from-expo-device
      details: The Expo entry point exports the same names and types.
    - text: Use it in a NitroUI app
      link: /guide/v2#nitroui
      details: Building with NitroUI instead of React Native? Install the NitroUI package.
    - text: Move from 1.x
      link: /guide/v2#values-that-changed
      details: See the return values that changed, and rewrite your imports with one command.
---

<LibraryHome>

<div>

## The same call returns different values on each platform

You get the value as soon as you read a property or call a synchronous method. If the platform has no value, most APIs return `undefined`.

```ts
import { DeviceInfoModule } from '@nitro-device-info/react-native';

const { deviceId, model, apiLevel } = DeviceInfoModule;
const brightness = DeviceInfoModule.getBrightness();
```

</div>

| Call | iPhone 13 Pro | Pixel 7 |
| --- | --- | --- |
| `deviceId` | `"iPhone14,2"` | `"panther"` |
| `model` | `"iPhone 13 Pro"` | `"Pixel 7"` |
| `apiLevel` | `undefined` | `34` |
| `getBrightness()` | `0.62` | `undefined` |

</LibraryHome>
