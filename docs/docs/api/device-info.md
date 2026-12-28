---
description: "Import DeviceInfoModule, and find the page that documents each property and method."
---

# DeviceInfo Module

Complete API documentation for the DeviceInfo module. Read the [availability badge definitions](/api/#availability-badges) before choosing an API.

The native build minimums are iOS 15.1 and Android API 24. Dependencies can require higher minimums. Web entry points and fallbacks were added in v1.8.0.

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

Synchronous properties and methods run on the calling thread. Some query the OS or initialize a cache, so synchronous does not mean instantaneous.

Promise-based methods do not have a guaranteed completion time. On iOS, `getUserAgent()` initializes a WebView on its first successful call and caches that result. Avoid repeated calls to expensive APIs during rendering.

### Caching

These synchronous methods use a five-second cache:

- `getIpAddressSync()`
- `getMacAddressSync()`
- `getCarrierSync()`

A cache refresh queries the OS. Values can remain stale until the next call after expiry. For continuously changing battery or audio state, use [React hooks](/api/hooks).

Measure latency in your app with its actual device, OS, build mode, and cache state.

## Platform Compatibility Matrix

Support differs between members in the same category. Use the badges beside each API or grouped property. See [badge definitions](/api/#availability-badges) and [web limitations](/guide/web-support).

## Next Steps

- View [Type Definitions](/api/types) for TypeScript types
- Check out [Usage Examples](/examples/basic-usage)
- Read the [Migration Guide](/api/migration) for upgrading from `react-native-device-info`
