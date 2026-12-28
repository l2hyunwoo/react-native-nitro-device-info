---
description: "Read the IP address, headphone state, location service state, and the Android carrier in React Native."
---

# Network, carrier, audio, and location

Read network and carrier information, and check headphones and location services.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## Network {#network-7-apis}

Read the addresses of the device, the user agent, and airplane mode.

### `getIpAddress(): Promise<string>`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the address of a network interface of the device. Servers can see another address, for example when the device is behind a router.

```typescript
const ipAddress = await DeviceInfoModule.getIpAddress();
// Example: "192.168.1.100", "10.0.0.5"
```

- **iOS**: The Wi-Fi or cellular address. It is an IPv6 address when there is no IPv4 address.
- **Android**: The first IPv4 address of the device.

Without an address, it resolves to `"unknown"` on iOS and to `""` on Android.

### `getIpAddressSync(): string`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The same address without `await`. The result is cached for 5 seconds, so you can get the old address for a moment after the network changes. Without an address, it returns `"unknown"`.

```typescript
const ipAddressSync = DeviceInfoModule.getIpAddressSync();
```

### `getMacAddress(): Promise<string>`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the Wi-Fi MAC address of an Android device. On modern Android, [most apps cannot read it](https://developer.android.com/reference/java/net/NetworkInterface#getHardwareAddress()), and the result is then `"unknown"`. The result is cached for 5 seconds. iOS does not give apps the address, so it always returns the same placeholder.

```typescript
const macAddress = await DeviceInfoModule.getMacAddress();
// iOS: "02:00:00:00:00:00" (hardcoded since iOS 7 for privacy)
// Android: "unknown" when restricted, otherwise the available wlan0 MAC
```

### `getMacAddressSync(): string`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The same value without `await`, with the same cache and the same `"unknown"` result.

```typescript
const macAddressSync = DeviceInfoModule.getMacAddressSync();
```

### `getUserAgent(): Promise<string>`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get the user agent string that a WebView sends to websites.

```typescript
const userAgent = await DeviceInfoModule.getUserAgent();
// Example: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) ..."
```

On iOS, the first call creates a WebView, so it takes longer than the next calls, which use the cached result. If the user agent cannot be read, the Promise resolves to `"unknown"`.

### `getWebViewVersion(): string`

<span class="rp-badge rp-badge--tip">Since v1.11.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 26+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the version of the web engine that a WebView uses. This call does not create a WebView.

```typescript
const version = DeviceInfoModule.getWebViewVersion();
// Android: "133.0.6943.137", the version of the WebView package
// iOS: "8625.2.8.10.7", the version of the WebKit framework
```

On Android, the WebView gets updates separately from the system, so the version can change without a system update. Returns `"unknown"` below Android 8 (API 26), on a device without a WebView, and on web.

### `getIsAirplaneMode(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if airplane mode is on. Only Android can tell. On iOS and web, the result is always `false`.

A device that is offline may still not be in airplane mode.

```typescript
const isAirplaneMode = DeviceInfoModule.getIsAirplaneMode();
// Android: true/false
// iOS and web: false (not available)
```

## Carrier Information {#carrier-information-7-apis}

Read which mobile carrier the device uses, for example to turn on a feature for one carrier. **Only Android gives real values in an app that you build with a current Xcode.**

> [!WARNING]
> **iOS does not give the real carrier**
>
> Apps built with the iOS 16.4 SDK or later get fixed values from `CTCarrier`, even with a SIM card. On iOS, the string APIs in this section then return `"--"`, `"65535"`, or `"6553565535"`, and `carrierAllowsVOIP` does not show the policy of the carrier. Apple has no replacement API.

### `getCarrier(): Promise<string>`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (since v1.8.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the name of the carrier whose network the device uses.

```typescript
const carrier = await DeviceInfoModule.getCarrier();
// Example: "Verizon", "AT&T", "T-Mobile"
```

Without a carrier, it resolves to `""` on Android and to `"unknown"` on iOS. Before v1.8.0, it always resolved to `""` on iOS, also in versions where `getCarrierSync()` worked. See the [change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026).

### `getCarrierSync(): string`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The same name without `await`. The result is cached for 5 seconds. Without a carrier, it returns `""` on Android and `"unknown"` on iOS. On an Android device without telephony, it returns `"unknown"`.

```typescript
const carrierSync = DeviceInfoModule.getCarrierSync();
```

### `carrierAllowsVOIP: boolean`

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if the carrier allows VoIP calls on its network. Android has no such API and always returns `true`, so do not use this value to turn off a feature there.

```typescript
const allowsVOIP = DeviceInfoModule.carrierAllowsVOIP;
// iOS: not the real carrier policy in apps built with the iOS 16.4 SDK or later
// Android: always true (no equivalent API)
```

### `carrierIsoCountryCode: string`

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the country of the carrier as a two-letter ISO 3166-1 code.

```typescript
const countryCode = DeviceInfoModule.carrierIsoCountryCode;
// Example: "US", "KR", "JP", "DE"
// "" without a SIM card
```

### `mobileCountryCode: string`

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the mobile country code (MCC). It is a three-digit number for the country of the carrier, defined in ITU-T Recommendation E.212.

```typescript
const mcc = DeviceInfoModule.mobileCountryCode;
// Example: "310" (USA), "450" (Korea), "440" (Japan)
// "" without a carrier
```

**Common MCC values**:

| Country | MCC |
|---------|-----|
| USA | 310-316 |
| Korea | 450 |
| Japan | 440-441 |
| China | 460 |
| Germany | 262 |

### `mobileNetworkCode: string`

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the mobile network code (MNC). It identifies the carrier within the country, so use it together with the MCC.

```typescript
const mnc = DeviceInfoModule.mobileNetworkCode;
// Example: "260" (T-Mobile US), "05" (SKT Korea)
// "" without a carrier
```

### `mobileNetworkOperator: string`

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the MCC and the MNC as one string.

```typescript
const operator = DeviceInfoModule.mobileNetworkOperator;
// Example: "310260" (T-Mobile US), "45005" (SKT Korea)
// Equivalent to: mobileCountryCode + mobileNetworkCode
// "" without a carrier
```

## Audio Accessories {#audio-accessories-4-apis}

Check if the user listens through headphones.

### `isHeadphonesConnected(): Promise<boolean>`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (since v1.8.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if wired or Bluetooth headphones are connected. Before v1.8.0, it always resolved to `false` on iOS.

```typescript
const hasHeadphones = await DeviceInfoModule.isHeadphonesConnected();
```

### `getIsHeadphonesConnected(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The same check without `await`.

```typescript
const isHeadphonesConnected = DeviceInfoModule.getIsHeadphonesConnected();
```

### `getIsWiredHeadphonesConnected(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if wired headphones are connected. On Android 8 (API 26) and later, [USB headsets](https://developer.android.com/reference/android/media/AudioDeviceInfo#TYPE_USB_HEADSET) count too.

```typescript
const hasWiredHeadphones = DeviceInfoModule.getIsWiredHeadphonesConnected();
```

### `getIsBluetoothHeadphonesConnected(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if Bluetooth headphones are connected. Other Bluetooth audio outputs, such as a speaker, count too.

```typescript
const hasBluetoothHeadphones = DeviceInfoModule.getIsBluetoothHeadphonesConnected();
```

## Location Services {#location-services-3-apis}

Check if the location services of the device are on. This is not the location permission of your app.

### `isLocationEnabled(): Promise<boolean>`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+ (since v1.8.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if location services are on. Before v1.8.0, it always resolved to `false` on iOS.

```typescript
const isLocationEnabled = await DeviceInfoModule.isLocationEnabled();
```

### `getIsLocationEnabled(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

The same check without `await`.

```typescript
const isLocationEnabled = DeviceInfoModule.getIsLocationEnabled();
```

### `getAvailableLocationProviders(): string[]`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the location providers that are on. When there are none, the array is empty.

```typescript
const providers = DeviceInfoModule.getAvailableLocationProviders();
// ["gps", "network"]
```
