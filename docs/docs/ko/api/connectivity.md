---
translationOf: api/connectivity.md
---

# 네트워크, 통신사, 오디오, 위치 {#network-carrier-audio-and-location}

네트워크와 통신사 정보를 읽고, 헤드폰과 위치 서비스 상태를 확인합니다.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## 네트워크 {#network-7-apis}

통신사를 제외한 네트워크 연결 API입니다.

### `getIpAddress(): Promise<string | undefined>` {#getipaddress-promisestring}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

기기의 로컬 IP 주소를 읽습니다.

```typescript
const ipAddress = await DeviceInfoModule.getIpAddress();
// Example: "192.168.1.100", "10.0.0.5"
```


### `getIpAddressSync(): string | undefined` {#getipaddresssync-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다(5초 캐시 사용).

```typescript
const ipAddressSync = DeviceInfoModule.getIpAddressSync();
```

### `getMacAddress(): Promise<string | undefined>` {#getmacaddress-promisestring}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Android에서 접근을 허용하면 Wi-Fi MAC 주소를 읽습니다. `getMacAddressSync()`와 같은 5초 캐시를 사용하며 조회할 수 없으면 `undefined`를 반환합니다. 최신 Android에서 [일반 앱은 대개 하드웨어 MAC 주소에 접근할 수 없습니다](https://developer.android.com/reference/java/net/NetworkInterface#getHardwareAddress()). 이 API는 제한을 우회하지 않습니다.

```typescript
const macAddress = await DeviceInfoModule.getMacAddress();
// iOS: undefined (iOS does not give apps the MAC address)
// Android: undefined when restricted, otherwise the available wlan0 MAC
```


### `getMacAddressSync(): string | undefined` {#getmacaddresssync-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Android에서 같은 방식으로 조회하는 동기 버전입니다. 5초 캐시도 공유합니다.

```typescript
const macAddressSync = DeviceInfoModule.getMacAddressSync();
```

### `getUserAgent(): Promise<string | undefined>` {#getuseragent-promisestring}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

HTTP User-Agent 문자열을 읽습니다.

```typescript
const userAgent = await DeviceInfoModule.getUserAgent();
// Example: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) ..."
```

iOS는 WebView를 초기화하고 처음 성공한 결과를 캐시합니다. Android는 `WebSettings`를 비동기로 조회합니다. 두 플랫폼 모두 `Promise<string>`을 반환합니다.

### `getWebViewVersion(): string | undefined` {#getwebviewversion}

<span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 26+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

WebView가 쓰는 웹 엔진의 버전을 읽습니다. WebView를 로드하지 않습니다.

```typescript
const version = DeviceInfoModule.getWebViewVersion();
// Android: "133.0.6943.137", the version of the WebView package
// iOS: "8625.2.8.10.7", the version of the WebKit framework
```

Android WebView는 시스템 업데이트 없이도 업데이트할 수 있습니다. Android 8(API 26) 미만, WebView가 없는 기기, 웹에서는 `undefined`입니다.

### `getIsAirplaneMode(): boolean | undefined` {#getisairplanemode-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--warning">iOS: fallback 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

비행기 모드가 켜져 있는지 확인합니다.

웹에서는 브라우저가 비행기 모드를 판단할 수 없으므로 항상 `false`를 반환합니다.
오프라인이라는 사실만으로 비행기 모드가 켜졌다고 판단할 수는 없습니다.

```typescript
const isAirplaneMode = DeviceInfoModule.getIsAirplaneMode();
// Android: true/false
// iOS and web: undefined (not available)
```

**플랫폼**: Android 전용

## 통신사 정보 {#carrier-information-7-apis}

통신 앱, 분석, 지역 판단에 사용하는 이동통신사 정보입니다.

> [!WARNING]
> **iOS에서는 실제 통신사 정보를 읽을 수 없습니다**
>
> iOS 16.4 SDK 이상으로 빌드한 앱은 SIM이 있어도 `CTCarrier`에서 고정된 값을 받습니다. 이때 이 절의 문자열 API는 iOS에서 `undefined`를 반환하고, `carrierAllowsVOIP`는 통신사 정책을 나타내지 않습니다. Apple이 제공하는 대체 API는 없습니다.

### `getCarrier(): Promise<string | undefined>` {#getcarrier-promisestring}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.8.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서 실제 값을 반환하는 구현은 v1.8.0부터 제공합니다. 이전 버전에서는 대응하는 동기 API가 구현되어 있어도 이 비동기 API는 고정 fallback 값을 반환합니다. [iOS 구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026)을 참고하세요.

이동통신사 이름을 읽습니다.

```typescript
const carrier = await DeviceInfoModule.getCarrier();
// Example: "Verizon", "AT&T", "T-Mobile"
```


### `getCarrierSync(): string | undefined` {#getcarriersync-string}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다(5초 캐시 사용).

```typescript
const carrierSync = DeviceInfoModule.getCarrierSync();
```

### `carrierAllowsVOIP: boolean | undefined` {#carrierallowsvoip-boolean}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--warning">Android: fallback 값</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

통신사가 네트워크에서 VoIP 통화를 허용하는지 확인합니다.

```typescript
const allowsVOIP = DeviceInfoModule.carrierAllowsVOIP;
// iOS: not the real carrier policy in apps built with the iOS 16.4 SDK or later
// Android: undefined (no equivalent API)
```

**플랫폼**: iOS 전용(Android와, 통신사가 없는 iOS에서는 `undefined`)

### `carrierIsoCountryCode: string | undefined` {#carrierisocountrycode-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

통신사의 ISO 3166-1 alpha-2 국가 코드를 읽습니다.

```typescript
const countryCode = DeviceInfoModule.carrierIsoCountryCode;
// Example: "US", "KR", "JP", "DE"
// undefined without a SIM card
```

### `mobileCountryCode: string | undefined` {#mobilecountrycode-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

ITU-T 권고 E.212에 따른 이동통신 국가 코드(MCC)를 읽습니다.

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

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

국가 내 통신사를 구별하는 이동통신 네트워크 코드(MNC)를 읽습니다.

```typescript
const mnc = DeviceInfoModule.mobileNetworkCode;
// Example: "260" (T-Mobile US), "05" (SKT Korea)
// undefined without a carrier
```

### `mobileNetworkOperator: string | undefined` {#mobilenetworkoperator-string}

<span class="rp-badge rp-badge--tip">v1.5.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

MCC + MNC를 합친 문자열을 읽습니다.

```typescript
const operator = DeviceInfoModule.mobileNetworkOperator;
// Example: "310260" (T-Mobile US), "45005" (SKT Korea)
// Equivalent to: mobileCountryCode + mobileNetworkCode
// undefined without a carrier
```

**활용 예**:
- 통신사별 기능 설정
- 지역별 콘텐츠 제공
- 통신 분석
- 부정 사용 탐지(지역 확인)

## 오디오 기기 {#audio-accessories-4-apis}

오디오 기기를 감지합니다.

### `isHeadphonesConnected(): Promise<boolean>` {#isheadphonesconnected-promiseboolean}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.8.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서 실제 값을 반환하는 구현은 v1.8.0부터 제공합니다. 이전 버전에서는 대응하는 동기 API가 구현되어 있어도 이 비동기 API는 고정 fallback 값을 반환합니다. [iOS 구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026)을 참고하세요.

헤드폰 연결 여부를 확인합니다(유선 또는 Bluetooth). Android에서는 동기 getter와 같은 방식으로 출력 기기를 감지합니다.

```typescript
const hasHeadphones = await DeviceInfoModule.isHeadphonesConnected();
```


### `getIsHeadphonesConnected(): boolean` {#getisheadphonesconnected-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다.

```typescript
const isHeadphonesConnected = DeviceInfoModule.getIsHeadphonesConnected();
```

### `getIsWiredHeadphonesConnected(): boolean` {#getiswiredheadphonesconnected-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

유선 헤드폰 연결 여부를 확인합니다. Android에서는 유선 헤드폰·헤드셋과 [API 26 이상의 USB 헤드셋](https://developer.android.com/reference/android/media/AudioDeviceInfo#TYPE_USB_HEADSET)을 포함합니다. 내장 스피커와 Bluetooth 기기는 유선 헤드폰에 포함하지 않습니다.

```typescript
const hasWiredHeadphones = DeviceInfoModule.getIsWiredHeadphonesConnected();
```

### `getIsBluetoothHeadphonesConnected(): boolean` {#getisbluetoothheadphonesconnected-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

Bluetooth 헤드폰 연결 여부를 확인합니다.

```typescript
const hasBluetoothHeadphones = DeviceInfoModule.getIsBluetoothHeadphonesConnected();
```

## 위치 서비스 {#location-services-3-apis}

위치 provider 정보입니다.

### `isLocationEnabled(): Promise<boolean>` {#islocationenabled-promiseboolean}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+ (v1.8.0부터)</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

iOS에서 실제 값을 반환하는 구현은 v1.8.0부터 제공합니다. 이전 버전에서는 대응하는 동기 API가 구현되어 있어도 이 비동기 API는 고정 fallback 값을 반환합니다. [iOS 구현 변경](https://github.com/l2hyunwoo/react-native-nitro-device-info/commit/cb6eb026)을 참고하세요.

위치 서비스가 켜져 있는지 확인합니다.

```typescript
const isLocationEnabled = await DeviceInfoModule.isLocationEnabled();
```


### `getIsLocationEnabled(): boolean` {#getislocationenabled-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

동기 버전입니다.

```typescript
const isLocationEnabled = DeviceInfoModule.getIsLocationEnabled();
```

### `getAvailableLocationProviders(): string[]` {#getavailablelocationproviders-string}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: fallback 값</span>

활성화된 위치 provider 목록을 읽습니다.

```typescript
const providers = DeviceInfoModule.getAvailableLocationProviders();
// ["gps", "network"]
```
