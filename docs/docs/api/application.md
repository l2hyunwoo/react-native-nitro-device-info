# App and installation

Read app metadata, the system language, and how the app was installed.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## Application Metadata {#application-metadata-9-apis}

Read the version, the identifier, and the install time of your app.

### `version: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the version of your app that users see. It is `CFBundleShortVersionString` on iOS and `versionName` on Android.

```typescript
const version = DeviceInfoModule.version;
// Example: "1.2.3"
```

### `buildNumber: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the build number of your app. It is `CFBundleVersion` on iOS and `versionCode` on Android.

```typescript
const buildNumber = DeviceInfoModule.buildNumber;
// Example: "42" or "20231025"
```

### `bundleId: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the bundle ID on iOS or the package name on Android.

```typescript
const bundleId = DeviceInfoModule.bundleId;
// Example: "com.company.app"
```

### `applicationName: string`

<span class="rp-badge rp-badge--tip">Since v1.2.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the name of your app as the device shows it.

```typescript
const appName = DeviceInfoModule.applicationName;
// Example: "My Awesome App"
```

### `readableVersion: string`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the version and the build number in one string, with a dot between them.

```typescript
const readableVersion = DeviceInfoModule.readableVersion;
// Example: "1.2.3.42"
```

### `getFirstInstallTime(): Promise<number | undefined>` {#getfirstinstalltime-promisenumber}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--warning">iOS 16.0+: limited</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get when the app was first installed, in milliseconds since the epoch. iOS does not give apps this time, so the library uses the creation time of the Documents directory. When it cannot read that time, the result is `undefined`.

```typescript
const installTime = await DeviceInfoModule.getFirstInstallTime();
if (installTime !== undefined) {
  console.log(`Installed: ${new Date(installTime).toLocaleDateString()}`);
}
```

### `getLastUpdateTime(): Promise<number | undefined>` {#getlastupdatetime-promisenumber}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--warning">iOS 16.0+: limited</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get when the app was last updated, in milliseconds since the epoch.

```typescript
const updateTime = await DeviceInfoModule.getLastUpdateTime();
if (updateTime !== undefined) {
  console.log(`Last Updated: ${new Date(updateTime).toLocaleDateString()}`);
}
```

On iOS, this is the time when the Documents directory last changed, not the time of the App Store update. Do not use it there to detect an update. When the time cannot be read, the result is `undefined`.

### `firstInstallTimeSync: number | undefined` {#firstinstalltimesync-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS 16.0+: limited</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The same value as `getFirstInstallTime()`, without `await`. On iOS, it is read once and then cached, and it is `undefined` when it cannot be read.

```typescript
const firstInstallTimeSync = DeviceInfoModule.firstInstallTimeSync;
```

### `lastUpdateTimeSync: number | undefined` {#lastupdatetimesync-number}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The same value as `getLastUpdateTime()`, without `await`. On iOS, it is always `undefined`.

```typescript
const lastUpdateTimeSync = DeviceInfoModule.lastUpdateTimeSync;
```

## Installation & Distribution {#installation--distribution-4-apis}

Read where the app came from and how it was installed.

### `installerPackageName: string | undefined` {#installerpackagename-string}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the store that installed the app. On iOS, the library tells the App Store from TestFlight by the receipt in the app. A build that you install yourself can have a TestFlight receipt too, so use [`getInstallEnvironment()`](#getinstallenvironment-promiseinstallenvironment) to tell these apart.

```typescript
const installer = DeviceInfoModule.installerPackageName;
// iOS: "com.apple.AppStore", "com.apple.TestFlight"
// Android: "com.android.vending" (Play Store)
```

When the store is not known, the value is `undefined`.

### `getInstallEnvironment(): Promise<InstallEnvironment>`

<span class="rp-badge rp-badge--tip">Since v1.10.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get how the running app was installed. Use it, for example, to show a feedback button in TestFlight builds. The button also appears during App Review.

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

Get the install referrer: the text that Google Play passes on from the link that led to the install. Use it to see which campaign a user came from. On iOS, and when Google Play gives no referrer, the result is `undefined`.

```typescript
const referrer = await DeviceInfoModule.getInstallReferrer();
// Android from Google Play: referrer data
// iOS: undefined
```

This method uses Google's Install Referrer library, which adds the `BIND_GET_INSTALL_REFERRER_SERVICE` permission to your app. If you do not need the referrer, remove the library in `android/gradle.properties`:

```properties
NitroDeviceInfo_enableInstallReferrer=false
```

`getInstallReferrer()` then resolves to `undefined`.

### `isSideLoadingEnabled(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.4.2</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if apps from outside the app store can be installed (sideloading). What the result means depends on the Android version.

```typescript
const canSideload = DeviceInfoModule.isSideLoadingEnabled();

if (canSideload) {
  console.warn('Apps from outside the store can be installed');
}
```

- **Android 8.0 and later**: `true` when the user lets **your app** install other apps (`canRequestPackageInstalls()`). Your app must declare the `REQUEST_INSTALL_PACKAGES` permission. The result says nothing about other apps: it stays `false` when the user turned on "Install unknown apps" only for a browser.
- **Android 7 and below**: `true` when the device allows unknown sources for all apps (`Settings.Global.INSTALL_NON_MARKET_APPS`).
- **iOS**: Always `false`. This API does not detect sideloading there.

## Localization {#localization-1-api}

Read the language that the user chose.

### `systemLanguage: string`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get the language of the system as a BCP 47 tag, a standard code such as `ko-KR` that has a language and often a region or script. The region can be missing, so compare only the start of the string:

```typescript
const language = DeviceInfoModule.systemLanguage;

if (language.startsWith('ko')) {
  console.log('Korean device detected');
} else if (language.startsWith('ja')) {
  console.log('Japanese device detected');
}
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
