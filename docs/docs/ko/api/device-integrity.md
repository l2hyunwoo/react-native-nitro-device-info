---
description: "기기 안의 검사로 루팅된 Android 기기나 탈옥된 iPhone을 감지하고, 그 한계를 확인합니다."
translationOf: api/device-integrity.md
sourceCommit: d5d83d0947190ea95a890f68aae6c2af3efbb66c
---

# 기기 무결성 API {#device-integrity-api}

Android 루팅 또는 iOS 탈옥 기기를 탐지하는 **로컬 전용** 무결성 검사 API입니다.

:::tip 서버에서 검증하는 device attestation이 필요한가요?
이 로컬 검사는 우회할 수 있습니다. 하드웨어 기반 토큰을 서버에서 검증하는 device attestation(Play Integrity / App Attest)이 필요하면 [device attestation API](./device-attestation)를 참고하세요. 별도 선택 패키지로 로컬 검사를 보완합니다. 로컬 검사는 빠른 오프라인 사전 필터로, attestation은 서버가 신뢰 여부를 판단하는 기준으로 사용하세요.
:::

## 개요 {#overview}

이 API는 서버에서 검증하지 않고 파일 시스템 검사, 패키지 감지 같은 **로컬 탐지만** 수행합니다. 다음과 같은 앱에서 다층 방어의 한 수단으로 사용할 수 있습니다.

- 금융·은행 앱
- 민감한 데이터를 다루는 의료 앱
- 기업용 MDM 솔루션
- DRM이 필요한 앱

:::warning 제한 사항

**모든 탐지 방식은 로컬 전용이며** Magisk + Shamiko, RootHide, PlayIntegrityFix 같은 도구로 **우회할 수 있습니다**.

- **탐지하지 못했다고 기기가 안전하다는 뜻은 아닙니다.**
- Play Integrity API나 iOS App Attest를 사용하지 않습니다.
- 유일한 보안 수단이 아니라 다층 방어의 한 수단으로 사용하세요.

:::

두 API를 쓰려고 다른 패키지를 설치할 필요는 없습니다. 웹에서는 둘 다 항상 `false`입니다. 아래 배지의 뜻은 [지원 여부 배지](/ko/api/#availability-badges)에 있습니다.

## API 레퍼런스 {#api-reference}

### `isDeviceCompromised()` {#isdevicecompromised}

<span class="rp-badge rp-badge--tip">v1.4.2부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

루팅(Android) 또는 탈옥(iOS) 여부를 동기로 검사합니다.

```typescript
isDeviceCompromised(): boolean
```

**반환값:** 루팅·탈옥 징후를 찾으면 `true`, 그 외 `false`. 루팅이나 탈옥을 하지 않은 기기도 `true`가 될 수 있습니다.

**에뮬레이터 정책:** 개발 편의를 위해 에뮬레이터·시뮬레이터에서는 `false`를 반환합니다.

---

### `verifyDeviceIntegrity()` {#verifydeviceintegrity}

<span class="rp-badge rp-badge--tip">v1.4.2부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

같은 종류의 검사를 하고 결과를 Promise로 돌려줍니다.

```typescript
verifyDeviceIntegrity(): Promise<boolean>
```

**반환값:** 루팅·탈옥 징후를 찾으면 `true`가 되는 Promise

**플랫폼 차이:**

- **iOS:** `isDeviceCompromised()`의 모든 검사에 SSH 포트 검사(22, 44)를 추가합니다. 탈옥 도구가 설치한 OpenSSH를 탐지할 수 있습니다. 포트마다 최대 100ms를 기다립니다.
- **Mac Catalyst:** `isDeviceCompromised()`와 같이 항상 `false`입니다. iOS 검사가 찾는 파일이 모든 Mac에 있기 때문입니다.
- **Android:** API 형태를 맞추기 위해 비동기 래퍼로 제공하며 검사는 `isDeviceCompromised()`와 같습니다.

**에뮬레이터 정책:** 에뮬레이터·시뮬레이터에서는 `false`를 반환합니다.

## 탐지 방식 {#detection-methods}

### Android {#android}

| 방식 | 우선순위 | 설명 |
| --- | --- | --- |
| su 바이너리 | 높음 | `/system/xbin/su`, `/system/bin/su`, `/sbin/su` 등 |
| Magisk | 높음 | `/data/adb/magisk`, Magisk Manager 패키지 |
| KernelSU | 높음 | `/data/adb/ksu`, KernelSU Manager 패키지 |
| APatch | 높음 | `/data/adb/apatch`, APatch Manager 패키지 |
| Busybox | 중간 | `/system/xbin/busybox` |
| 빌드 속성 | 중간 | `ro.debuggable=1`, `ro.secure=0`, test-keys |
| Superuser 앱 | 낮음 | 기존 SuperSU, Superuser.apk |

### iOS {#ios}

| 방식 | 설명 |
| --- | --- |
| 탈옥 앱 | Cydia, Sileo, Zebra, Installer 5 |
| URL 스킴 | `cydia://`, `sileo://`, `zbra://`, `filza://`, `activator://`. 앱에서 [선언](#declare-the-url-schemes)해야 합니다 |
| 시스템 파일 쓰기 | `/private/jailbreak.txt` 쓰기 검사 |
| DYLD 주입 | MobileSubstrate, libhooker, TweakInject |
| 심볼릭 링크 | `/Applications`, `/Library/Ringtones` |
| SSH 포트 | 포트 22(OpenSSH), 포트 44(checkra1n) |

#### URL 스킴 선언 {#declare-the-url-schemes}

URL 스킴 검사는 앱이 스킴을 선언했을 때만 동작합니다. **선언하지 않으면 이런 앱이 설치된 기기에서도 이 검사 결과는 항상 "없음"입니다.** 나머지 iOS 검사는 선언이 필요 없으며 그대로 실행됩니다.

앱의 `Info.plist`에 다음 다섯 항목을 추가하세요. 키가 이미 있으면 그 배열에 추가합니다.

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

prebuild를 쓰는 Expo 앱은 [config plugin](/ko/guide/expo-setup#plugin-options)의 `enableJailbreakUrlSchemes`를 켜세요. 앱이 이미 선언한 스킴은 그대로 두고 다섯 항목을 추가합니다. 그런 다음 prebuild를 실행하고 앱을 다시 빌드합니다.

```json
{
  "expo": {
    "plugins": [
      ["react-native-nitro-device-info", { "enableJailbreakUrlSchemes": true }]
    ]
  }
}
```

- iOS는 선언하지 않은 스킴에 항상 `false`를 반환합니다. Apple 문서의 [`canOpenURL(_:)`](https://developer.apple.com/documentation/uikit/uiapplication/canopenurl%28_:%29)을 참고하세요.
- 선언할 수 있는 개수에는 제한이 있습니다. Apple의 제한은 iOS 27 이상 SDK로 빌드한 앱은 25개, iOS 15~26 SDK로 빌드한 앱은 50개입니다. 앱이 이미 선언한 스킴도 함께 세세요.
- 다른 앱도 같은 스킴을 등록할 수 있습니다. 스킴을 찾았다는 것은 징후일 뿐 증거가 아니므로 이 검사 하나로 판정하지 마세요. API는 모든 검사의 결과를 하나로 반환하며 어떤 검사에서 찾았는지는 알려 주지 않으므로, 그 결과만으로 사용자를 차단하지 마세요.

## 사용 예제 {#usage-examples}

### 기본 검사 {#basic-check}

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

### 금융 앱 보호 {#financial-app-protection}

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

`requestRiskCheck()`, `requestExtraAuthentication()`, `processPayment()`는 앱에서 직접 만드는 함수입니다. `true`는 여러 신호 중 하나일 뿐 증거가 아닙니다. 루팅이나 탈옥을 하지 않은 기기도 `true`가 될 수 있으므로, 이 결과 하나만으로 거래를 거부하지 마세요.

### 조건에 따른 기능 접근 {#conditional-feature-access}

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

이 신호에 따라 사용자에게 보이는 로그인 방법이 바뀌지는 않습니다. 서버가 다른 신호와 함께 판단해 추가 단계를 요구할 수 있습니다.

## 플랫폼 지원 {#platform-support}

| API | iOS | Android |
| --- | --- | --- |
| `isDeviceCompromised()` | ✅ | ✅ |
| `verifyDeviceIntegrity()` | ✅ (SSH 검사 추가) | ✅ (비동기 래퍼) |

## 권장 사용법 {#best-practices}

1. **탐지에만 의존하지 마세요.** 다층 방어의 한 수단으로 사용하세요.
2. **앱을 계속 쓸 수 있게 하세요.** 앱을 강제로 종료하지 말고 다른 방법으로 이어 갈 수 있게 하세요.
3. **결과를 기록하세요.** `true`가 나오는 비율을 남겨 두면 보안 분석에 쓸 수 있습니다.
4. **실제 기기에서 테스트하세요.** 에뮬레이터는 항상 `false`를 반환합니다.
5. **라이브러리를 최신 버전으로 유지하세요.** 새로운 루팅 도구가 계속 나옵니다.

## 관련 문서 {#see-also}

- [device attestation](/ko/api/device-attestation)
- [isEmulator](/ko/api/device#isemulator-boolean)
- [isPinOrFingerprintSet](/ko/api/device#ispinorfingerprintset-boolean)
