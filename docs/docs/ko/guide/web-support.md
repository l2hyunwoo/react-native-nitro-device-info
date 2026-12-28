---
translationOf: guide/web-support.md
sourceCommit: 3d53f125a194764ed27ccee3131d5dbc8abaf0ec
---

# 웹 지원 {#web-support}

<span class="rp-badge rp-badge--tip">v1.8.0부터</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원 / 대체 값</span>

웹 앱에서도 `@nitro-device-info/react-native`를 오류 없이 import할 수 있습니다. 그래서 네이티브와 웹(react-native-web, Next.js)에서 함께 쓰는 앱이 같은 코드를 공유할 수 있습니다. 브라우저 API로 읽을 수 있는 값은 그대로 돌려주고, 읽을 수 없는 값은 짐작하지 않고 `undefined`나 대체 값을 돌려줍니다.

어떤 값을 브라우저에서 읽는지는 [API 레퍼런스](/ko/api/#availability-badges)에 표시되어 있습니다.

## 동작 방식 {#how-it-works}

따로 설치할 것이 없고 import 경로도 같습니다. 번들러가 JavaScript로만 만든 웹용 코드를 골라 줍니다.

```ts
// Same import on every platform.
import { DeviceInfoModule, createDeviceInfo } from '@nitro-device-info/react-native';
```

- **Metro / react-native-web(Expo web)**: Metro가 `index.ts`보다 `index.web.ts`를 먼저 찾습니다. 웹 플랫폼에서는 `browser` export 조건도 사용합니다.
- **webpack / Next.js**: `package.json`의 `exports`에 웹용 코드를 가리키는 `"browser"` 조건이 있고, webpack은 `target: 'web'`일 때 이 조건을 따릅니다. Turbopack을 쓴다면 [설정 하나](#nextjs-with-turbopack)가 더 필요합니다.

서버 번들은 네이티브용 코드를 고를 수도 있습니다. 서버에서 기기 값을 읽기 전에 [SSR 주의 사항](#ssr-notes)을 확인하세요.

## Next.js에서 Turbopack을 쓸 때 {#nextjs-with-turbopack}

Next.js의 기본 번들러인 Turbopack에서는 빌드가 실패합니다. `react-native-nitro-modules`가 `react-native-web`에 없는 이름을 가져오기 때문입니다. 웹용 코드는 Nitro를 쓰지 않으니 이 패키지를 빈 모듈로 바꾸세요.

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

`next.config.mjs`가 있는 폴더에 `no-nitro.js`를 만들고 다음 한 줄을 넣습니다.

```js
module.exports = {};
```

## 훅과 compat 진입점 {#hooks-and-compat-entry}

<span class="rp-badge rp-badge--tip">v1.9.0부터</span>

훅과 `/compat` 진입점도 브라우저에서는 웹용 코드를 사용합니다. 번들러가 `.web.js` 파일을 먼저 찾도록 설정하지 않아도 됩니다. 번들러에서 `browser`와 `source` 조건을 모두 켰다면 패키지 루트는 `browser`를 따릅니다.

## 브라우저에서 읽는 값과 대체 값 {#what-is-real-vs-fallback}

### 브라우저 API로 읽는 값(지원할 때) {#derived-from-a-browser-api-when-available}

| 멤버 | 출처 |
| --- | --- |
| `systemName` | `navigator.userAgent`에서 추출(`"Windows"`/`"macOS"`/`"iOS"`/`"Android"`/`"Linux"`, 그 외 `"web"`) |
| `systemLanguage` | `navigator.language` |
| `brand`, `manufacturer` | `navigator.vendor` |
| `totalMemory` | `navigator.deviceMemory` × 1024³. 브라우저가 정해진 단계로 반올림하므로 대략적인 값입니다. 지원하지 않으면 `-1` |
| `getIsLandscape()` | `screen.width > screen.height` |
| `getUserAgent()` | `navigator.userAgent` |
| `getBatteryLevel()`, `getPowerState()`, `getIsBatteryCharging()`, `getChargingState()` | Battery Status API(`navigator.getBattery()`). 패키지가 한 번 요청해 두고, 호출할 때마다 현재 값을 읽습니다. API가 없거나 거부되면 잔량은 `undefined`, 상태는 `"unknown"` |
| `isLowBatteryLevel(threshold)` | 브라우저의 배터리 잔량을 넘겨받은 기준과 비교합니다. 잔량을 읽지 못하면 `false` |
| `addPowerStateListener()`, `addChargingStateListener()` | 브라우저의 배터리 이벤트. API가 없거나 거부되면 호출되지 않습니다. 나머지 리스너는 웹에서 호출되지 않습니다. |

오래된 브라우저나 `navigator`와 `screen`이 없는 서버에서는 예외를 던지지 않고 대체 값을 돌려줍니다.

### 웹에서 항상 대체 값을 돌려주는 API {#always-a-fallback-constant-on-web}

대부분 `undefined`를 돌려줍니다. 타입에 `undefined`가 없는 API는 `"unknown"`, `-1`, `false`, `[]` 가운데 하나를 돌려주고, `getFontScale()`은 `1`을 돌려줍니다.

- 모든 Android `Build.*` 필드(`androidId`, `serialNumber`, `fingerprint`, `board`, `bootloader`, `apiLevel`, `securityPatch`, …)
- 통신사 / MCC / MNC 정보
- 디스크 용량, 사용 메모리, 사용 가능한 메모리
- 발열 상태(`"unknown"`)와 thermal headroom
- 주사율, 배터리 사이클 수, 미디어 성능 등급, 칩 정보, WebView 버전, 개발자 옵션
- 폴더블 자세(`"unknown"`)와 `getIsTabletSized()`(`false`)
- `isiOSAppOnMac`(`false`)
- 헤드폰, 위치, 노치, Dynamic Island 검사
- 비행기 모드: 브라우저가 알려 주지 않으므로 `getIsAirplaneMode()`는 `undefined`
- 무결성 검사: `isDeviceCompromised()`는 `false`
- 앱 메타데이터(`version`, `buildNumber`, `bundleId`, `applicationName`, …)

### Promise 메서드 {#promise-methods}

Promise를 반환하는 메서드는 거부되지 않고 대체 값으로 끝납니다. 기존 `await` 호출은 그대로 두면 됩니다.

```ts
await DeviceInfoModule.getIpAddress();          // undefined
await DeviceInfoModule.verifyDeviceIntegrity(); // false
```

`getDeviceToken()`만 웹에서 Promise가 거부되며, Android에서도 같습니다. 이 메서드가 쓰는 Apple DeviceCheck가 브라우저에는 없기 때문입니다.

## SSR 주의 사항 {#ssr-notes}

서버 번들이 웹용 코드를 쓴다면 서버에서 값을 읽어도 안전하며 대체 값을 받을 수 있습니다.

서버 번들이 네이티브용 코드를 쓰더라도 패키지를 import하는 것은 안전합니다. import만으로는 Nitro를 불러오지 않습니다. 하지만 서버에는 네이티브 코드가 없으므로 `DeviceInfoModule.model`을 읽거나 메서드를 호출하거나 `createDeviceInfo()`를 호출하면 예외가 발생할 수 있습니다. React는 서버에서도 컴포넌트 본문을 실행하니, 기기 값은 `useEffect`처럼 클라이언트에서만 실행되는 코드에서 읽으세요. 서버가 어느 코드를 쓰는지는 프레임워크가 서버에서 모듈을 찾는 방식을 확인하면 알 수 있습니다.

서버와 브라우저의 값은 다를 수 있습니다. 그래서 하이드레이션 불일치가 생긴다면 먼저 로딩 상태를 렌더링하고, 컴포넌트가 마운트된 뒤에 값을 읽으세요.
