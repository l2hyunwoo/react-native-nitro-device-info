---
description: "Import DeviceInfoModule, and find the page that documents each property and method."
---

# DeviceInfo Module

`DeviceInfoModule` is the object that you read all device information from. This page helps you find the page for an API and shows which calls take longer.

The package needs iOS 15.1 and Android API 24 or later. Your React Native or Nitro version can need a higher version. It works on web from v1.8.0.

## Import

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## Find an API

| Page | Examples |
| --- | --- |
| [Device and display](/api/device) | `deviceId`, `isTablet`, `getHasNotch()` |
| [System, battery, and CPU](/api/system) | `totalMemory`, `getBatteryLevel()`, `supportedAbis` |
| [Network, carrier, audio, and location](/api/connectivity) | `getIpAddress()`, `getCarrier()`, `isHeadphonesConnected()` |
| [App and installation](/api/application) | `version`, `bundleId`, `getInstallEnvironment()` |
| [Event listeners](/api/events) | `addThermalStateListener()` |
| [Android, iOS, and legacy APIs](/api/platform-specific) | `apiLevel`, `getHasGms()`, `getDeviceToken()` |

## Performance Notes

JavaScript waits until a property or a synchronous method returns. Some of them ask the OS or fill a cache first, so a call can take a moment. Do not read them again on every render. Read the value once and keep it, or use a [hook](/api/hooks).

How long a Promise-based method takes depends on the device and the OS. On iOS, the first `getUserAgent()` call creates a WebView, so it takes longer than the next calls.

### Caching

These synchronous methods keep their result for five seconds:

- `getIpAddressSync()`
- `getMacAddressSync()`
- `getCarrierSync()`

Within that time you get the same value, even if it changed. The first call after five seconds asks the OS again. To follow the battery or the headphones, use [React hooks](/api/hooks).

To know how long a call takes in your app, measure it in a release build on a real device.

## Platform Compatibility Matrix

APIs on the same page can support different platforms, so check the badges of each API. The [overview](/api/#availability-badges) explains the badges. [Web Support](/guide/web-support) and [Platform Support](/api/platform-support) list what works in a browser, on tvOS, and on Mac Catalyst.

## Next Steps

- [Type Definitions](/api/types): what each value of a type means
- [Usage Examples](/examples/basic-usage): copy a working component
- [Migration Guide](/api/migration): replace `react-native-device-info`
