# App and installation

Read app metadata, the system language, and how the app was installed.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## Application Metadata {#application-metadata-9-apis}

App bundle and version information.

### `version: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get application version string.

```typescript
const version = DeviceInfoModule.version;
// Example: "1.2.3"
```

### `buildNumber: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get application build number.

```typescript
const buildNumber = DeviceInfoModule.buildNumber;
// Example: "42" or "20231025"
```

### `bundleId: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get bundle ID (iOS) or package name (Android).

```typescript
const bundleId = DeviceInfoModule.bundleId;
// Example: "com.company.app"
```

### `applicationName: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get application display name.

```typescript
const appName = DeviceInfoModule.applicationName;
// Example: "My Awesome App"
```

### `readableVersion: string`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get human-readable version string (version.buildNumber).

```typescript
const readableVersion = DeviceInfoModule.readableVersion;
// Example: "1.2.3.42"
```

### `getFirstInstallTime(): Promise<number | undefined>` {#getfirstinstalltime-promisenumber}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: limited</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

On iOS, this estimates installation time from the Documents directory creation time. It returns `undefined` when unavailable.

Get timestamp when app was first installed (ms since epoch).

```typescript
const installTime = await DeviceInfoModule.getFirstInstallTime();
if (installTime !== undefined) {
  console.log(`Installed: ${new Date(installTime).toLocaleDateString()}`);
}
```


### `getLastUpdateTime(): Promise<number | undefined>` {#getlastupdatetime-promisenumber}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: limited</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get timestamp of most recent app update (ms since epoch).

```typescript
const updateTime = await DeviceInfoModule.getLastUpdateTime();
if (updateTime !== undefined) {
  console.log(`Last Updated: ${new Date(updateTime).toLocaleDateString()}`);
}
```

**iOS limitation**: Reads the Documents directory modification time, not an App Store update timestamp. Returns `undefined` if unavailable.

### `firstInstallTimeSync: number | undefined` {#firstinstalltimesync-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS 15.1+: limited</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

On iOS, this caches the Documents directory creation time on first access. It returns `undefined` when unavailable.

Synchronous version of `getFirstInstallTime()`.

```typescript
const firstInstallTimeSync = DeviceInfoModule.firstInstallTimeSync;
```

### `lastUpdateTimeSync: number | undefined` {#lastupdatetimesync-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant. It is `undefined` on iOS.

```typescript
const lastUpdateTimeSync = DeviceInfoModule.lastUpdateTimeSync;
```

## Installation & Distribution {#installation--distribution-4-apis}

App installation and distribution metadata.

### `installerPackageName: string | undefined` {#installerpackagename-string}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get package name of the app store that installed this app.

```typescript
const installer = DeviceInfoModule.installerPackageName;
// iOS: "com.apple.AppStore", "com.apple.TestFlight"
// Android: "com.android.vending" (Play Store)
```

### `getInstallEnvironment(): Promise<InstallEnvironment>`

<span class="rp-badge rp-badge--info">iOS 16+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how the running app was installed.

```typescript
const environment = await DeviceInfoModule.getInstallEnvironment();

if (environment === 'testFlight') {
  showBetaFeedbackButton();
}
```

| Value | Meaning |
| --- | --- |
| `appStore` | App Store release |
| `testFlight` | TestFlight build, or a build under App Review. Apple gives apps no way to tell these two apart. |
| `development` | Development-signed build |
| `adHoc` | Ad hoc build |
| `enterprise` | Enterprise (in-house) build |
| `xcode` | Run from Xcode with a StoreKit configuration file |
| `simulator` | iOS Simulator |
| `unknown` | Not determined. Always returned on Android and web. |

**How it is determined**: The iOS implementation reads StoreKit's [`AppTransaction.environment`](https://developer.apple.com/documentation/storekit/apptransaction/environment) and the embedded provisioning profile. When StoreKit returns no verified transaction, the App Store receipt name replaces `AppTransaction`. The Promise does not reject.

**Sign-in prompt**: StoreKit may need the network. It may also show an App Store sign-in prompt when no account is signed in, mostly in development builds. Call this method when you need the value, not on every launch.

**Android**: Google Play does not tell an app which track it came from. Use `installerPackageName` to read the installing store.

### `getInstallReferrer(): Promise<string | undefined>` {#getinstallreferrer-promisestring}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get install referrer information (Android Play Store).

```typescript
const referrer = await DeviceInfoModule.getInstallReferrer();
// Android with Play Services: referrer data
// iOS: undefined
```

**Platform**: Android only (requires Google Play Services)

This method uses Google's Install Referrer library, which adds the `BIND_GET_INSTALL_REFERRER_SERVICE` permission to your app. If you do not need the referrer, remove the library in `android/gradle.properties`:

```properties
NitroDeviceInfo_enableInstallReferrer=false
```

`getInstallReferrer()` then resolves to `undefined`.

### `isSideLoadingEnabled(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.4.2</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if sideloading (installing from unknown sources) is enabled.

```typescript
const canSideload = DeviceInfoModule.isSideLoadingEnabled();

if (canSideload) {
  console.warn('Device allows sideloading - potential security risk');
}
```

**Platform behavior difference**:
- **Android 7 and below**: Returns whether the device allows unknown sources globally (checks `Settings.Global.INSTALL_NON_MARKET_APPS`)
- **Android 8.0+**: Returns whether THIS APP has permission to install other apps (per-app permission via `canRequestPackageInstalls()`)
- **iOS**: This API always returns `false`; it does not detect sideloading.

**Important**: On Android 8.0+, even if the user has enabled "Install unknown apps" for other apps, this will return `false` unless they specifically granted permission to this app.

**Use cases**:
- Security policy enforcement
- Distribution channel detection
- Enterprise deployment verification

**Platform**: Android (returns `false` on iOS)

## Localization {#localization-1-api}

Language and regional settings.

### `systemLanguage: string`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get device system language in BCP 47 format.

```typescript
const language = DeviceInfoModule.systemLanguage;
// iOS: "en-US", "ko-KR", "ja-JP", "zh-Hans-CN"
// Android: "en-US", "ko-KR", "ja-JP", "zh-Hans-CN"
```

**Examples**:

| Language | Code |
|----------|------|
| English (US) | `en-US` |
| Korean | `ko-KR` |
| Japanese | `ja-JP` |
| Simplified Chinese | `zh-Hans-CN` |
| French (France) | `fr-FR` |
| German | `de-DE` |

**Use Case**:

```typescript
const language = DeviceInfoModule.systemLanguage;

if (language.startsWith('ko')) {
  console.log('Korean device detected');
} else if (language.startsWith('ja')) {
  console.log('Japanese device detected');
}
```
