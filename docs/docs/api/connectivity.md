# Network, carrier, audio, and location

Read network and carrier information, and check headphones and location services.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## Network {#network-7-apis}

Network connectivity APIs (excluding carrier).

### `getIpAddress(): Promise<string | undefined>` {#getipaddress-promisestring}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get device local IP address.

```typescript
const ipAddress = await DeviceInfoModule.getIpAddress();
// Example: "192.168.1.100", "10.0.0.5"
```


### `getIpAddressSync(): string | undefined` {#getipaddresssync-string}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant (with 5-second cache).

```typescript
const ipAddressSync = DeviceInfoModule.getIpAddressSync();
```

### `getMacAddress(): Promise<string | undefined>` {#getmacaddress-promisestring}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the Wi-Fi MAC address when Android allows access. Android uses the same 5-second cache as `getMacAddressSync()` and returns `undefined` when the address is unavailable. [Non-system apps generally cannot access hardware MAC addresses](https://developer.android.com/reference/java/net/NetworkInterface#getHardwareAddress()) on modern Android; this API does not bypass those restrictions.

```typescript
const macAddress = await DeviceInfoModule.getMacAddress();
// iOS: undefined (iOS does not give apps the MAC address)
// Android: undefined when restricted, otherwise the available wlan0 MAC
```


### `getMacAddressSync(): string | undefined` {#getmacaddresssync-string}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant, sharing the same Android lookup and 5-second cache.

```typescript
const macAddressSync = DeviceInfoModule.getMacAddressSync();
```

### `getUserAgent(): Promise<string | undefined>` {#getuseragent-promisestring}

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: limited</span>

Get HTTP User-Agent string.

```typescript
const userAgent = await DeviceInfoModule.getUserAgent();
// Example: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) ..."
```

iOS initializes a WebView and caches the first successful result. Android queries `WebSettings` asynchronously. The Promise resolves to `undefined` when the user agent is unavailable.

### `getWebViewVersion(): string | undefined` {#getwebviewversion-string}

<span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 26+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get the version of the web engine that a WebView uses. It does not load a WebView.

```typescript
const version = DeviceInfoModule.getWebViewVersion();
// Android: "133.0.6943.137", the version of the WebView package
// iOS: "8625.2.8.10.7", the version of the WebKit framework
```

The user can update the Android WebView without a system update. Returns `undefined` below Android 8 (API 26), on a device without a WebView, and on web.

### `getIsAirplaneMode(): boolean | undefined` {#getisairplanemode-boolean}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--warning">iOS: fallback</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if airplane mode is enabled.

On web this always returns `undefined`: browsers cannot determine airplane mode.
Being offline does not establish that airplane mode is enabled.

```typescript
const isAirplaneMode = DeviceInfoModule.getIsAirplaneMode();
// Android: true/false
// iOS and web: undefined (not available)
```

**Platform**: Android only

## Carrier Information {#carrier-information-7-apis}

Cellular carrier data for telecom apps, analytics, and geo-detection.

> [!WARNING]
> **iOS does not give the real carrier**
>
> Apps built with the iOS 16.4 SDK or later get fixed values from `CTCarrier`, even with a SIM card. On iOS, the string APIs in this section then return `undefined`, and `carrierAllowsVOIP` does not show the policy of the carrier. Apple has no replacement API.

### `getCarrier(): Promise<string | undefined>` {#getcarrier-promisestring}

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (since v1.8.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

iOS has a functional implementation from v1.8.0. Earlier async versions return a fixed fallback, even when a synchronous counterpart is implemented. See the [iOS implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026).

Get cellular carrier name.

```typescript
const carrier = await DeviceInfoModule.getCarrier();
// Example: "Verizon", "AT&T", "T-Mobile"
```


### `getCarrierSync(): string | undefined` {#getcarriersync-string}

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant (with 5-second cache).

```typescript
const carrierSync = DeviceInfoModule.getCarrierSync();
```

### `carrierAllowsVOIP: boolean | undefined` {#carrierallowsvoip-boolean}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if carrier allows VoIP calls on its network.

```typescript
const allowsVOIP = DeviceInfoModule.carrierAllowsVOIP;
// iOS: not the real carrier policy in apps built with the iOS 16.4 SDK or later
// Android: undefined (no equivalent API)
```

**Platform**: iOS only (always `undefined` on Android, and on iOS without a carrier)

### `carrierIsoCountryCode: string | undefined` {#carrierisocountrycode-string}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get ISO 3166-1 alpha-2 country code for the carrier.

```typescript
const countryCode = DeviceInfoModule.carrierIsoCountryCode;
// Example: "US", "KR", "JP", "DE"
// undefined without a SIM card
```

### `mobileCountryCode: string | undefined` {#mobilecountrycode-string}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get Mobile Country Code (MCC) per ITU-T Recommendation E.212.

```typescript
const mcc = DeviceInfoModule.mobileCountryCode;
// Example: "310" (USA), "450" (Korea), "440" (Japan)
// undefined without a carrier
```

**Common MCC values**:

| Country | MCC |
|---------|-----|
| USA | 310-316 |
| Korea | 450 |
| Japan | 440-441 |
| China | 460 |
| Germany | 262 |

### `mobileNetworkCode: string | undefined` {#mobilenetworkcode-string}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get Mobile Network Code (MNC) that identifies the carrier within a country.

```typescript
const mnc = DeviceInfoModule.mobileNetworkCode;
// Example: "260" (T-Mobile US), "05" (SKT Korea)
// undefined without a carrier
```

### `mobileNetworkOperator: string | undefined` {#mobilenetworkoperator-string}

<span class="rp-badge rp-badge--tip">Since v1.5.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get combined MCC + MNC string.

```typescript
const operator = DeviceInfoModule.mobileNetworkOperator;
// Example: "310260" (T-Mobile US), "45005" (SKT Korea)
// Equivalent to: mobileCountryCode + mobileNetworkCode
// undefined without a carrier
```

**Use cases**:
- Carrier-specific feature toggling
- Regional content delivery
- Telecom analytics
- Fraud detection (geo-location verification)

## Audio Accessories {#audio-accessories-4-apis}

Audio device detection.

### `isHeadphonesConnected(): Promise<boolean>`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (since v1.8.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

iOS has a functional implementation from v1.8.0. Earlier async versions return a fixed fallback, even when a synchronous counterpart is implemented. See the [iOS implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026).

Check if headphones are connected (wired or Bluetooth). On Android, this uses the same output-device detection as the synchronous getter.

```typescript
const hasHeadphones = await DeviceInfoModule.isHeadphonesConnected();
```


### `getIsHeadphonesConnected(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant.

```typescript
const isHeadphonesConnected = DeviceInfoModule.getIsHeadphonesConnected();
```

### `getIsWiredHeadphonesConnected(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if wired headphones are connected. On Android, this includes wired headphones/headsets and [USB headsets on API 26+](https://developer.android.com/reference/android/media/AudioDeviceInfo#TYPE_USB_HEADSET). Built-in speakers and Bluetooth devices do not count as wired headphones.

```typescript
const hasWiredHeadphones = DeviceInfoModule.getIsWiredHeadphonesConnected();
```

### `getIsBluetoothHeadphonesConnected(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Check if Bluetooth headphones are connected.

```typescript
const hasBluetoothHeadphones = DeviceInfoModule.getIsBluetoothHeadphonesConnected();
```

## Location Services {#location-services-3-apis}

Location provider information.

### `isLocationEnabled(): Promise<boolean>`

<span class="rp-badge rp-badge--tip">Since v0.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (since v1.8.0)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

iOS has a functional implementation from v1.8.0. Earlier async versions return a fixed fallback, even when a synchronous counterpart is implemented. See the [iOS implementation change](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026).

Check if location services are enabled.

```typescript
const isLocationEnabled = await DeviceInfoModule.isLocationEnabled();
```


### `getIsLocationEnabled(): boolean`

<span class="rp-badge rp-badge--tip">Since v1.3.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Synchronous variant.

```typescript
const isLocationEnabled = DeviceInfoModule.getIsLocationEnabled();
```

### `getAvailableLocationProviders(): string[]`

<span class="rp-badge rp-badge--tip">Since v1.1.0</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">Web: fallback</span>

Get list of enabled location providers.

```typescript
const providers = DeviceInfoModule.getAvailableLocationProviders();
// ["gps", "network"]
```
