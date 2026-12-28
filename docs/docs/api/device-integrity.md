---
description: "Detect a rooted Android device or a jailbroken iPhone with local checks, and learn their limits."
---

# Device Integrity API

**Local-only** device integrity detection APIs for detecting rooted (Android) or jailbroken (iOS) devices.

:::tip Need server-verifiable attestation?
These checks are local and bypassable. For hardware-backed, server-verified
attestation (Play Integrity / App Attest), see the
[Device Attestation API](./device-attestation) — an opt-in package that
complements these checks: use local detection as a fast offline pre-filter and
attestation as the gate your server trusts.
:::

## Overview

These APIs perform **local detection only** (file system checks, package detection, etc.) without any server-side verification. They're commonly used as one layer of defense in:

- Financial/banking apps
- Healthcare apps with sensitive data
- Enterprise MDM solutions
- Apps with DRM requirements

:::warning Limitations

**All detection methods are local-only and can be bypassed** by sophisticated tools (Magisk + Shamiko, RootHide, PlayIntegrityFix, etc.).

- **"Not detected" does NOT guarantee a secure device**
- These APIs do NOT use Play Integrity API or iOS App Attest
- Use as one layer of defense-in-depth, not as sole security measure

:::

You do not need to install another package for these two APIs. On web, both always return `false`. [Availability badges](/api/#availability-badges) explains the badges below.

## API Reference

### `isDeviceCompromised()`

<span class="rp-badge rp-badge--tip">Since v1.4.2</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronously checks if the device is rooted (Android) or jailbroken (iOS).

```typescript
isDeviceCompromised(): boolean
```

**Returns:** `true` if a check finds a sign of rooting or jailbreaking, `false` otherwise. A device that is not rooted or jailbroken can also return `true`.

**Emulator Policy:** Returns `false` on emulators/simulators for development convenience.

---

### `verifyDeviceIntegrity()`

<span class="rp-badge rp-badge--tip">Since v1.4.2</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The same kind of check, with a Promise as the result.

```typescript
verifyDeviceIntegrity(): Promise<boolean>
```

**Returns:** Promise resolving to `true` if a check finds a sign of rooting or jailbreaking

**Platform Differences:**
- **iOS:** Includes SSH port scanning (ports 22, 44) in addition to all checks performed by `isDeviceCompromised()`. This additional check can detect OpenSSH installed by jailbreak tools. Each port check waits up to 100 ms.
- **Mac Catalyst:** Always `false`, like `isDeviceCompromised()`. The iOS checks look for files that every Mac has.
- **Android:** Same as `isDeviceCompromised()`, provided as async wrapper for API consistency.

**Emulator Policy:** Returns `false` on emulators/simulators.

## Detection Methods

### Android

| Method | Priority | Description |
|--------|----------|-------------|
| su binaries | High | `/system/xbin/su`, `/system/bin/su`, `/sbin/su`, etc. |
| Magisk | High | `/data/adb/magisk`, Magisk Manager package |
| KernelSU | High | `/data/adb/ksu`, KernelSU Manager package |
| APatch | High | `/data/adb/apatch`, APatch Manager package |
| Busybox | Medium | `/system/xbin/busybox` |
| Build props | Medium | `ro.debuggable=1`, `ro.secure=0`, test-keys |
| Superuser apps | Low | Legacy SuperSU, Superuser.apk |

### iOS

| Method | Description |
|--------|-------------|
| Jailbreak apps | Cydia, Sileo, Zebra, Installer 5 |
| URL schemes | `cydia://`, `sileo://`, `zbra://`, `filza://`, `activator://`. Your app must [declare them](#declare-the-url-schemes) |
| System file write | `/private/jailbreak.txt` write test |
| DYLD injection | MobileSubstrate, libhooker, TweakInject |
| Symbolic links | `/Applications`, `/Library/Ringtones` |
| SSH ports | Port 22 (OpenSSH), Port 44 (checkra1n) |

#### Declare the URL schemes

The URL scheme check works only when your app declares the schemes. **Without the declaration, this check always finds nothing**, also on a device that has one of these apps. The other iOS checks do not need it and run as usual.

Add these five entries to your app's `Info.plist`. If the key already exists, add them to its array:

```xml
<key>LSApplicationQueriesSchemes</key>
<array>
  <string>cydia</string>
  <string>sileo</string>
  <string>zbra</string>
  <string>filza</string>
  <string>activator</string>
</array>
```

In an Expo app that uses prebuild, turn on `enableJailbreakUrlSchemes` of the [config plugin](/guide/expo-setup#plugin-options). It adds the entries and keeps the schemes that your app already declares. Then run prebuild and build the app again:

```json
{
  "expo": {
    "plugins": [
      ["react-native-nitro-device-info", { "enableJailbreakUrlSchemes": true }]
    ]
  }
}
```

- iOS returns `false` for every scheme that is not declared. See [`canOpenURL(_:)`](https://developer.apple.com/documentation/uikit/uiapplication/canopenurl%28_:%29) in the Apple documentation.
- The number of entries is limited. Apple's limit is 25 for apps that are built with the iOS 27 SDK or later, and 50 for apps built with the iOS 15 to iOS 26 SDKs. Count the schemes that your app already declares.
- Any app can register the same scheme. A match is a sign, not proof, so do not decide on this check alone. The API returns one result for all checks and does not tell you which one matched, so do not block a user on that result alone.

## Usage Examples

### Basic Check

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function SecurityCheck() {
  const integritySignal = DeviceInfoModule.isDeviceCompromised();

  // Show a notice, but keep the content available
  return (
    <>
      {integritySignal && <SecurityNotice />}
      <Content />
    </>
  );
}
```

### Financial App Protection

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

async function performTransaction(amount: number) {
  const integritySignal = await DeviceInfoModule.verifyDeviceIntegrity();

  // Your server weighs this signal together with others
  const { needsVerification } = await requestRiskCheck({ amount, integritySignal });

  if (needsVerification) {
    await requestExtraAuthentication();
  }

  // Your server confirms the extra authentication before it pays
  return processPayment(amount);
}
```

`requestRiskCheck()`, `requestExtraAuthentication()`, and `processPayment()` are functions of your app. `true` is one signal, not proof: a device that is not rooted or jailbroken can also return `true`. Do not reject a transaction because of this result alone.

### Conditional Feature Access

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function DeviceAuthenticationLogin() {
  const hasDeviceAuthentication = DeviceInfoModule.isPinOrFingerprintSet;

  // Each login method sends this signal to your server with the login request
  const integritySignal = DeviceInfoModule.isDeviceCompromised();

  if (hasDeviceAuthentication) {
    return <DeviceAuthenticationPrompt integritySignal={integritySignal} />;
  }

  return <PasswordLogin integritySignal={integritySignal} />;
}
```

The signal does not change which login method the user sees. Your server weighs it together with others and can ask for one more step.

## Platform Support

| API | iOS | Android |
|-----|-----|---------|
| `isDeviceCompromised()` | ✅ | ✅ |
| `verifyDeviceIntegrity()` | ✅ (+ SSH scan) | ✅ (async wrapper) |

## Best Practices

1. **Don't rely solely on detection** - Use as one layer of defense-in-depth
2. **Keep the app usable** - Do not close the app. Offer another way to continue
3. **Record the results** - Keep how often the checks return `true` and use it in your security analysis
4. **Test on real devices** - Emulators always return `false`
5. **Keep the library up to date** - New rooting tools appear often

## See Also

- [Device Attestation](/api/device-attestation)
- [isEmulator](/api/device#isemulator-boolean)
- [isPinOrFingerprintSet](/api/device#ispinorfingerprintset-boolean)
