# Web Support

<span class="rp-badge rp-badge--tip">Since v1.8.0</span> <span class="rp-badge rp-badge--warning">Web: limited / fallback</span>

You can import `@nitro-device-info/react-native` in a web app without an error, so an app that runs on native and web (react-native-web, Next.js) can share the same code. Where a browser API has the value, you get it. Otherwise you get `undefined` or a fallback value, not a guess.

The [API reference](/api/#availability-badges) marks which values come from the browser.

## How it works

There is nothing else to install, and the import path stays the same. Your bundler picks the web version of the package, which is plain JavaScript.

```ts
// Same import on every platform.
import { DeviceInfoModule, createDeviceInfo } from '@nitro-device-info/react-native';
```

- **Metro / react-native-web (Expo web):** Metro looks for `index.web.ts` before `index.ts`, and also uses the `browser` export condition for the web platform.
- **webpack / Next.js:** The `exports` map in `package.json` has a `"browser"` condition for the web version, and webpack uses it for `target: 'web'`. With Turbopack, you need [one more setting](#nextjs-with-turbopack).

A server bundle can pick the native version instead. Read [SSR notes](#ssr-notes) before you read device values on the server.

## Next.js with Turbopack {#nextjs-with-turbopack}

With Turbopack, the default bundler of Next.js, the build fails: `react-native-nitro-modules` imports names that `react-native-web` does not export. The web version does not use Nitro, so replace that package with an empty module:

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

Create `no-nitro.js` next to `next.config.mjs` with this line:

```js
module.exports = {};
```

## Hooks and compat entry

<span class="rp-badge rp-badge--tip">Since v1.9.0</span>

Hooks and the `/compat` entry point also use the web version in a browser. Your bundler does not have to prefer `.web.js` files for this. If your bundler turns on both the `browser` and the `source` conditions, the package root uses `browser`.

## What is real vs. fallback

### Derived from a browser API (when available)

| Member | Source |
| --- | --- |
| `systemName` | parsed from `navigator.userAgent` (`"Windows"`/`"macOS"`/`"iOS"`/`"Android"`/`"Linux"`, else `"web"`) |
| `systemLanguage` | `navigator.language` |
| `brand`, `manufacturer` | `navigator.vendor` |
| `totalMemory` | `navigator.deviceMemory` × 1024³. A rough value, because browsers round it to fixed steps; `-1` if unsupported |
| `getIsLandscape()` | `screen.width > screen.height` |
| `getUserAgent()` | `navigator.userAgent` |
| `getBatteryLevel()`, `getPowerState()`, `getIsBatteryCharging()`, `getChargingState()` | Battery Status API (`navigator.getBattery()`). The package requests it once, and each call then reads the current value. If the API is missing or denied, the level is `undefined` and the state is `"unknown"` |
| `isLowBatteryLevel(threshold)` | Compares the browser battery level with your threshold; `false` without a level |
| `addPowerStateListener()`, `addChargingStateListener()` | Browser battery events; never called if the API is missing or denied. The other listeners are never called on web |

In an older browser, or on a server without `navigator` and `screen`, these return the fallback value and do not throw.

### Always a fallback constant on web

Most of these return `undefined`. APIs whose type has no `undefined` return `"unknown"`, `-1`, `false`, or `[]`, and `getFontScale()` returns `1`.

- All Android `Build.*` fields (`androidId`, `serialNumber`, `fingerprint`,
  `board`, `bootloader`, `apiLevel`, `securityPatch`, …)
- Carrier / MCC / MNC information
- Disk capacity, used-memory, and available-memory figures
- Thermal state (`"unknown"`) and thermal headroom
- Refresh rate, battery cycle count, media performance class, chip, WebView version, and developer options
- Fold posture (`"unknown"`) and `getIsTabletSized()` (`false`)
- `isiOSAppOnMac` (`false`)
- Headphone, location, notch, and Dynamic Island checks
- Airplane mode: `getIsAirplaneMode()` returns `undefined`, because browsers do not tell
- Integrity checks — `isDeviceCompromised()` returns `false`
- App metadata (`version`, `buildNumber`, `bundleId`, `applicationName`, …)

### Promise methods

Methods that return a Promise resolve with the fallback value and do not reject, so your `await` calls keep working:

```ts
await DeviceInfoModule.getIpAddress();          // undefined
await DeviceInfoModule.verifyDeviceIntegrity(); // false
```

Only `getDeviceToken()` rejects on web, as it does on Android. It uses Apple DeviceCheck, which browsers do not have.

## SSR notes

If your server bundle uses the web version, reading a value on the server is safe and can give you a fallback value.

If the server bundle uses the native version, importing the package is still safe, and it does not load Nitro. Reading `DeviceInfoModule.model`, calling a method, or calling `createDeviceInfo()` can throw, because the server has no native code. React also runs component bodies on the server, so read device values in client-only code such as `useEffect`. To find out which version your server gets, check how your framework resolves modules on the server.

The server and the browser can return different values. If that causes a hydration mismatch, render a loading state first and read the value after the component mounts.
