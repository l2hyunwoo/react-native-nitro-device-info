# Web Support

<span class="rp-badge rp-badge--tip">Since v1.8.0</span> <span class="rp-badge rp-badge--warning">Web: limited / fallback</span>

Web entry points were introduced in v1.8.0. Each [API reference section](/api/#availability-badges) distinguishes browser-derived values from fixed fallbacks.

`@nitro-device-info/react-native` is built on [Nitro](https://nitro.margelo.com/),
a JSI/native technology. A browser has no native module, so the goal on web is
narrower than on native: **the package must be import-safe and return honest
fallback values** — not reproduce every device API.

This lets teams whose monorepo targets both native and web (react-native-web,
Next.js SSR) depend on the package without their web build crashing.

## How it works

The package ships a pure-JS web implementation (`DeviceInfo.web.ts`) that
satisfies the full `DeviceInfo` interface. Your bundler selects it
automatically — there is **no separate package to install and no import path to
change**.

```ts
// Same import on every platform.
import { DeviceInfoModule, createDeviceInfo } from '@nitro-device-info/react-native';
```

Selection happens through two complementary mechanisms, so it works across the
common web toolchains:

- **Metro / react-native-web (Expo web):** Metro resolves the `.web.ts` platform
  extension (`index.web.ts` is tried before `index.ts`) and also asserts the
  `browser` export condition for the web platform.
- **webpack / Next.js:** the package's `package.json` `exports` map declares a
  `"browser"` condition that points at the web build, which webpack honors for
  `target: 'web'`.

If a server bundler selects the native entry, its HybridObject is created lazily on first property access. Importing that entry does not load Nitro or create a HybridObject. Reading `DeviceInfoModule.model`, calling a method, or calling `createDeviceInfo()` still requires native bindings and can throw on the server.

## Hooks and compat entry

<span class="rp-badge rp-badge--tip">Since v1.9.0</span>

Hooks and the `/compat` entry import the `DeviceInfoModule` singleton
through the package's conditional exports. Browser bundles select the web
implementation without requiring `.web.js` extension priority. The root
`browser` export takes precedence over `source` when both conditions are enabled.

## What is real vs. fallback

The fallback returns a real value where a browser API can answer, and otherwise
`undefined`, or a neutral constant where the type has no `undefined`
(`"unknown"` / `-1` / `false` / `[]`). **Values are never fabricated to look
real.**

### Derived from a browser API (when available)

| Member | Source |
| --- | --- |
| `systemName` | parsed from `navigator.userAgent` (`"Windows"`/`"macOS"`/`"iOS"`/`"Android"`/`"Linux"`, else `"web"`) |
| `systemLanguage` | `navigator.language` |
| `brand`, `manufacturer` | `navigator.vendor` |
| `totalMemory` | `navigator.deviceMemory` × 1024³ (coarse, spec-bucketed; `-1` if unsupported) |
| `getIsLandscape()` | `screen.width > screen.height` |
| `getUserAgent()` | `navigator.userAgent` |
| `getBatteryLevel()`, `getPowerState()`, `getIsBatteryCharging()`, `getChargingState()` | Battery Status API (`navigator.getBattery()`), requested once; getters read the live BatteryManager; the level is `undefined` and the state `"unknown"` if absent or denied |
| `isLowBatteryLevel(threshold)` | Compares the browser battery reading with the supplied threshold; returns `false` without a reading |
| `addPowerStateListener()`, `addChargingStateListener()` | Browser battery events; never called if the API is absent or denied. The other listeners are never called on web |

When the underlying global is missing (an older browser, or a server with no
`navigator`/`screen`), each of these degrades to the fallback constant rather
than throwing.

### Always a fallback constant on web

- All Android `Build.*` fields (`androidId`, `serialNumber`, `fingerprint`,
  `board`, `bootloader`, `apiLevel`, `securityPatch`, …)
- Carrier / MCC / MNC information
- Disk capacity, used-memory, and available-memory figures
- Thermal state (`"unknown"`) and thermal headroom
- Refresh rate, battery cycle count, media performance class, chip, WebView version, and developer options
- Fold posture (`"unknown"`) and `getIsTabletSized()` (`false`)
- `isiOSAppOnMac` (`false`)
- Headphone, location, notch, and Dynamic Island checks
- Airplane mode: `getIsAirplaneMode()` returns `undefined`; browsers cannot determine this state
- Integrity checks — `isDeviceCompromised()` returns `false`
- App metadata (`version`, `buildNumber`, `bundleId`, `applicationName`, …)

### Promise methods

Methods that return a `Promise` keep their signature and **resolve** the fallback
— they do not reject — so existing `await` call sites keep working:

```ts
await DeviceInfoModule.getIpAddress();          // undefined
await DeviceInfoModule.verifyDeviceIntegrity(); // false
```

The one exception is `getDeviceToken()`, which **rejects** on web. It is Apple
DeviceCheck, which has no web equivalent — this mirrors its documented behavior on
Android.

## SSR notes

The web implementation guards browser globals and can return fallback values during server rendering. This applies only when your server bundle selects the web implementation.

If the server selects the native entry, keep device reads in client-only code, such as a `useEffect`. React renders component bodies on the server; a property read in the component body can therefore trigger native initialization. Check your framework’s server resolver before reading device values during SSR.

Turbopack, the default bundler of Next.js, also stops the build because `react-native-nitro-modules` imports names that `react-native-web` does not export. The web build does not use Nitro, so replace that package with an empty module:

```js
// next.config.mjs
export default {
  transpilePackages: ['@nitro-device-info/react-native', 'nitro-core', 'react-native-web'],
  turbopack: {
    resolveAlias: {
      'react-native': 'react-native-web',
      'react-native-nitro-modules': './no-nitro.js', // module.exports = {};
    },
  },
};
```

Server and browser values can differ. Render a stable loading state first if browser-derived values would otherwise cause a hydration mismatch.
