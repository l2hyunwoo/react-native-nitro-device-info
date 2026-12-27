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

Read the [availability badge definitions](/api/#availability-badges). Both APIs belong to the core package; web only returns fallback values.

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

Asynchronous wrapper for device integrity verification.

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
| URL schemes | `cydia://`, `sileo://`, `zbra://`, `filza://` |
| System file write | `/private/jailbreak.txt` write test |
| DYLD injection | MobileSubstrate, libhooker, TweakInject |
| Symbolic links | `/Applications`, `/Library/Ringtones` |
| SSH ports | Port 22 (OpenSSH), Port 44 (checkra1n) |

## Usage Examples

### Basic Check

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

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
import { DeviceInfoModule } from '@nitro-device-info/react-native';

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
import { DeviceInfoModule } from '@nitro-device-info/react-native';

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
2. **Handle gracefully** - Don't crash, provide alternative flows
3. **Log for analytics** - Track detection rates for security insights
4. **Test on real devices** - Emulators always return `false`
5. **Update regularly** - New rooting tools emerge frequently

## See Also

- [Device Attestation](/api/device-attestation)
- [isEmulator](/api/device#isemulator-boolean)
- [isPinOrFingerprintSet](/api/device#ispinorfingerprintset-boolean)
