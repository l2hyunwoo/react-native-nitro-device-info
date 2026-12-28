---
layout: home
title: Device information for React Native
home:
  title: "Device Info at the\nSpeed of Nitro ⚡️"
  lead: Read device, battery, network, and app information with properties, methods, and hooks. Runs on iOS, Android, tvOS, and Mac Catalyst, with fallback values on the web.
  install: npm install react-native-nitro-device-info react-native-nitro-modules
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
    - text: Check a platform before you rely on a value
      link: /api/platform-support
      details: See which APIs return a fallback value on tvOS and Mac Catalyst.
    - text: Get ready for 2.x
      link: /guide/prepare-for-v2
      details: Find the return values that change in the next major version.
---

<LibraryHome>

<div>

## The same call returns different values on each platform

You get the value as soon as you read a property or call a synchronous method. If the platform has no value, most APIs return a fallback value such as `-1`. The [API reference](/api/) lists it for each API.

```ts
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const { deviceId, model, apiLevel } = DeviceInfoModule;
const brightness = DeviceInfoModule.getBrightness();
```

On Android, `model` is the device code name. Read `deviceId` when you want the product name.

</div>

| Call | iPhone 13 Pro | Pixel 7 |
| --- | --- | --- |
| `deviceId` | `"iPhone14,2"` | `"Pixel 7"` |
| `model` | `"iPhone 13 Pro"` | `"panther"` |
| `apiLevel` | `-1` | `34` |
| `getBrightness()` | `0.62` | `-1` |

</LibraryHome>
