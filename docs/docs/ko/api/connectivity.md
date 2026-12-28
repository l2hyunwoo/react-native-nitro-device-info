---
translationOf: api/connectivity.md
---

# 네트워크, 통신사, 오디오, 위치 {#network-carrier-audio-and-location}

네트워크와 통신사 정보를 읽고, 헤드폰과 위치 서비스 상태를 확인합니다.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## 네트워크 {#network-7-apis}

기기의 주소와 사용자 에이전트, 비행기 모드 상태를 읽습니다.

### `getIpAddress(): Promise<string | undefined>` {#getipaddress-promisestring}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기의 네트워크 인터페이스에 할당된 IP 주소를 읽습니다. 공유기를 거칠 때처럼 서버에는 다른 주소가 보일 수 있습니다.

```typescript
const ipAddress = await DeviceInfoModule.getIpAddress();
// Example: "192.168.1.100", "10.0.0.5"
```

- **iOS**: Wi-Fi나 셀룰러의 주소입니다. IPv4 주소가 없으면 IPv6 주소를 반환합니다.
- **Android**: 기기에서 처음 찾은 IPv4 주소입니다.

주소가 없으면 `undefined`가 돌아옵니다.

### `getIpAddressSync(): string | undefined` {#getipaddresssync-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

같은 주소를 `await` 없이 읽습니다. 결과를 5초 동안 캐시하므로 네트워크가 바뀐 직후에는 이전 주소가 나올 수 있습니다. 주소가 없으면 `undefined`입니다.

```typescript
const ipAddressSync = DeviceInfoModule.getIpAddressSync();
```

### `getMacAddress(): Promise<string | undefined>` {#getmacaddress-promisestring}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

Android 기기의 Wi-Fi MAC 주소를 읽습니다. 최신 Android에서는 [대부분의 앱이 이 주소를 읽을 수 없으며](https://developer.android.com/reference/java/net/NetworkInterface#getHardwareAddress()), 이때는 `undefined`가 돌아옵니다. 결과는 5초 동안 캐시합니다. iOS는 앱에 주소를 알려 주지 않으므로 항상 `undefined`입니다.

```typescript
const macAddress = await DeviceInfoModule.getMacAddress();
// iOS: undefined (iOS does not give apps the MAC address)
// Android: undefined when restricted, otherwise the available wlan0 MAC
```

### `getMacAddressSync(): string | undefined` {#getmacaddresssync-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

같은 값을 `await` 없이 읽습니다. 캐시도 함께 쓰고, 읽을 수 없으면 똑같이 `undefined`입니다.

```typescript
const macAddressSync = DeviceInfoModule.getMacAddressSync();
```

### `getUserAgent(): Promise<string | undefined>` {#getuseragent-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

WebView가 웹사이트에 보내는 사용자 에이전트(user agent) 문자열을 읽습니다.

```typescript
const userAgent = await DeviceInfoModule.getUserAgent();
// Example: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) ..."
```

iOS에서는 처음 호출할 때 WebView를 만들기 때문에 시간이 더 걸립니다. 그다음부터는 캐시한 결과를 돌려줍니다. 읽을 수 없으면 `undefined`입니다.

### `getWebViewVersion(): string | undefined` {#getwebviewversion}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 26+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

WebView가 쓰는 웹 엔진의 버전을 읽습니다. 이때 WebView를 만들지는 않습니다.

```typescript
const version = DeviceInfoModule.getWebViewVersion();
// Android: "133.0.6943.137", the version of the WebView package
// iOS: "8625.2.8.10.7", the version of the WebKit framework
```

Android의 WebView는 시스템과 따로 업데이트되므로 시스템을 업데이트하지 않아도 버전이 바뀔 수 있습니다. Android 8(API 26) 미만, WebView가 없는 기기, 웹에서는 `undefined`입니다.

### `getIsAirplaneMode(): boolean | undefined` {#getisairplanemode-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

비행기 모드가 켜져 있는지 확인합니다. Android에서만 알 수 있고, iOS와 웹에서는 항상 `undefined`입니다.

기기가 오프라인이어도 비행기 모드가 아닐 수 있습니다.

```typescript
const isAirplaneMode = DeviceInfoModule.getIsAirplaneMode();
// Android: true/false
// iOS and web: undefined (not available)
```

## 통신사 정보 {#carrier-information-7-apis}

기기가 어느 이동통신사를 쓰는지 읽습니다. 특정 통신사에서만 기능을 켤 때 쓸 수 있습니다. **최신 Xcode로 빌드한 앱은 Android에서만 실제 값을 받습니다.**

> [!WARNING]
> **iOS에서는 실제 통신사 정보를 읽을 수 없습니다**
>
> iOS 16.4 SDK 이상으로 빌드한 앱은 SIM이 있어도 `CTCarrier`에서 고정된 값을 받습니다. 이때 이 절의 문자열 API는 iOS에서 `undefined`를 반환하고, `carrierAllowsVOIP`는 통신사 정책을 나타내지 않습니다. Apple이 제공하는 대체 API는 없습니다.

### `getCarrier(): Promise<string | undefined>` {#getcarrier-promisestring}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.8.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기가 지금 접속한 이동통신사의 이름을 읽습니다.

```typescript
const carrier = await DeviceInfoModule.getCarrier();
// Example: "Verizon", "AT&T", "T-Mobile"
```

통신사가 없으면 `undefined`가 돌아옵니다.

### `getCarrierSync(): string | undefined` {#getcarriersync-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

같은 이름을 `await` 없이 읽습니다. 결과는 5초 동안 캐시합니다. 통신사가 없으면 `undefined`입니다.

```typescript
const carrierSync = DeviceInfoModule.getCarrierSync();
```

### `carrierAllowsVOIP: boolean | undefined` {#carrierallowsvoip-boolean}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

통신사가 자기 네트워크에서 VoIP 통화를 허용하는지 확인합니다. Android에는 이런 API가 없어서 항상 `undefined`입니다. iOS에서도 통신사가 없으면 `undefined`입니다.

```typescript
const allowsVOIP = DeviceInfoModule.carrierAllowsVOIP;
// iOS: not the real carrier policy in apps built with the iOS 16.4 SDK or later
// Android: undefined (no equivalent API)
```

### `carrierIsoCountryCode: string | undefined` {#carrierisocountrycode-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

통신사가 속한 나라를 두 글자 국가 코드(ISO 3166-1)로 읽습니다.

```typescript
const countryCode = DeviceInfoModule.carrierIsoCountryCode;
// Example: "US", "KR", "JP", "DE"
// undefined without a SIM card
```

### `mobileCountryCode: string | undefined` {#mobilecountrycode-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

이동통신 국가 코드(MCC)를 읽습니다. 통신사가 속한 나라를 나타내는 세 자리 숫자이며 ITU-T 권고 E.212에서 정합니다.

```typescript
const mcc = DeviceInfoModule.mobileCountryCode;
// Example: "310" (USA), "450" (Korea), "440" (Japan)
// undefined without a carrier
```

**주요 MCC 값**:

| 국가 | MCC |
|---------|-----|
| 미국 | 310-316 |
| 한국 | 450 |
| 일본 | 440-441 |
| 중국 | 460 |
| 독일 | 262 |

### `mobileNetworkCode: string | undefined` {#mobilenetworkcode-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

이동통신 네트워크 코드(MNC)를 읽습니다. 한 나라 안에서 통신사를 구별하는 번호이므로 MCC와 함께 쓰세요.

```typescript
const mnc = DeviceInfoModule.mobileNetworkCode;
// Example: "260" (T-Mobile US), "05" (SKT Korea)
// undefined without a carrier
```

### `mobileNetworkOperator: string | undefined` {#mobilenetworkoperator-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

MCC와 MNC를 이어 붙인 문자열을 읽습니다.

```typescript
const operator = DeviceInfoModule.mobileNetworkOperator;
// Example: "310260" (T-Mobile US), "45005" (SKT Korea)
// Equivalent to: mobileCountryCode + mobileNetworkCode
// undefined without a carrier
```

## 오디오 기기 {#audio-accessories-4-apis}

사용자가 헤드폰으로 듣고 있는지 확인합니다.

### `isHeadphonesConnected(): Promise<boolean>` {#isheadphonesconnected-promiseboolean}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.8.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

유선이나 Bluetooth 헤드폰이 연결됐는지 확인합니다.

```typescript
const hasHeadphones = await DeviceInfoModule.isHeadphonesConnected();
```

### `getIsHeadphonesConnected(): boolean` {#getisheadphonesconnected-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

같은 내용을 `await` 없이 확인합니다.

```typescript
const isHeadphonesConnected = DeviceInfoModule.getIsHeadphonesConnected();
```

### `getIsWiredHeadphonesConnected(): boolean` {#getiswiredheadphonesconnected-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

유선 헤드폰이 연결됐는지 확인합니다. Android 8(API 26) 이상에서는 [USB 헤드셋](https://developer.android.com/reference/android/media/AudioDeviceInfo#TYPE_USB_HEADSET)도 유선 헤드폰으로 봅니다.

```typescript
const hasWiredHeadphones = DeviceInfoModule.getIsWiredHeadphonesConnected();
```

### `getIsBluetoothHeadphonesConnected(): boolean` {#getisbluetoothheadphonesconnected-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

Bluetooth 헤드폰이 연결됐는지 확인합니다. 스피커처럼 소리를 내는 다른 Bluetooth 기기가 연결돼도 `true`입니다.

```typescript
const hasBluetoothHeadphones = DeviceInfoModule.getIsBluetoothHeadphonesConnected();
```

## 위치 서비스 {#location-services-3-apis}

기기의 위치 서비스가 켜져 있는지 확인합니다. 앱의 위치 권한과는 다릅니다.

### `isLocationEnabled(): Promise<boolean>` {#islocationenabled-promiseboolean}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.8.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

위치 서비스가 켜져 있는지 확인합니다.

```typescript
const isLocationEnabled = await DeviceInfoModule.isLocationEnabled();
```

### `getIsLocationEnabled(): boolean` {#getislocationenabled-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

같은 내용을 `await` 없이 확인합니다.

```typescript
const isLocationEnabled = DeviceInfoModule.getIsLocationEnabled();
```

### `getAvailableLocationProviders(): string[]` {#getavailablelocationproviders-string}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

켜져 있는 위치 제공자(provider)를 읽습니다. 하나도 없으면 빈 배열입니다.

```typescript
const providers = DeviceInfoModule.getAvailableLocationProviders();
// ["gps", "network"]
```
