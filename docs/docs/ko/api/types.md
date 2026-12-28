---
description: "PowerState, DeviceType처럼 react-native-nitro-device-info가 내보내는 TypeScript 타입입니다."
translationOf: api/types.md
sourceCommit: 3d53f125a194764ed27ccee3131d5dbc8abaf0ec
---

# 타입 정의 {#type-definitions}

`react-native-nitro-device-info`가 내보내는 TypeScript 타입과 각 값의 뜻입니다.

## 타입 import하기 {#importing-types}

```typescript
import type {
  DeviceInfo,
  PowerState,
  HeadphonesState,
  ThermalState,
  MemoryPressureLevel,
  FoldPosture,
  ChargingState,
  ChargingStatus,
  PowerSource,
  BatteryState,
  DeviceType,
  NavigationMode,
  InstallEnvironment,
} from 'react-native-nitro-device-info';
```

## 기본 타입 {#core-types}

### PowerState {#powerstate}

배터리 잔량, 충전 상태, 저전력 모드를 담습니다. [`getPowerState()`](/ko/api/system#getpowerstate-powerstate)가 반환하고, `addPowerStateListener()`에 넘긴 콜백이 인자로 받습니다.

```typescript
interface PowerState {
  /**
   * Battery charge level (0.0 to 1.0, or -1 when unavailable)
   * @example 0.75 represents 75% battery
   */
  batteryLevel: number;

  /**
   * Current battery charging status
   */
  batteryState: BatteryState;

  /**
   * Whether iOS Low Power Mode or Android Battery Saver is on
   */
  lowPowerMode: boolean;
}
```

- **batteryLevel**: `0`(방전)부터 `1`(완충) 사이의 수입니다. 읽을 수 없으면 `-1`이므로 퍼센트로 보여 주기 전에 확인하세요.
- **batteryState**: [BatteryState](#batterystate)를 참고하세요.
- **lowPowerMode**: iOS 저전력 모드나 Android 절전 모드가 켜져 있으면 `true`입니다.

### HeadphonesState {#headphonesstate}

어떤 종류의 헤드폰이 연결됐는지 담습니다. [`addHeadphonesListener()`](/ko/api/events#addheadphoneslistener)에 넘긴 함수가 받습니다.

```typescript
interface HeadphonesState {
  /** Whether wired headphones are connected */
  wired: boolean;

  /** Whether Bluetooth headphones are connected */
  bluetooth: boolean;
}
```

### ThermalState {#thermalstate}

기기가 얼마나 뜨거운지 나타냅니다. 각 값의 뜻과 그때 할 일은 [`getThermalState()`](./system.md#getthermalstate-thermalstate)에 있습니다.

```typescript
type ThermalState = 'nominal' | 'fair' | 'serious' | 'critical' | 'unknown';
```

### MemoryPressureLevel {#memorypressurelevel}

시스템이 얼마나 급하게 메모리를 비우라고 요청하는지 나타냅니다. [`addMemoryPressureListener()`](./events.md#addmemorypressurelistener)에 넘긴 함수가 받습니다.

```typescript
type MemoryPressureLevel = 'moderate' | 'critical';
```

### FoldPosture {#foldposture}

폴더블 기기가 얼마나 펼쳐져 있는지 나타냅니다. 각 값의 뜻은 [`getFoldPosture()`](./device.md#getfoldposture-promisefoldposture)에 있습니다.

```typescript
type FoldPosture = 'closed' | 'halfOpen' | 'open' | 'unknown';
```

### ChargingState {#chargingstate}

배터리가 충전 중인지, 전원이 어디에서 오는지 나타냅니다. 각 값의 뜻은 [`getChargingState()`](./system.md#getchargingstate)에 있습니다.

```typescript
type ChargingStatus = 'charging' | 'notCharging' | 'full' | 'discharging' | 'unknown';

type PowerSource = 'battery' | 'ac' | 'usb' | 'wireless' | 'dock' | 'external' | 'unknown';

interface ChargingState {
  status: ChargingStatus;
  powerSource: PowerSource;
}
```

### BatteryState {#batterystate}

[PowerState](#powerstate)에 들어 있는 충전 상태입니다.

```typescript
type BatteryState = 'unknown' | 'unplugged' | 'charging' | 'full';
```

| 값 | 뜻 |
| --- | --- |
| `unknown` | iOS 시뮬레이터처럼 상태를 읽을 수 없습니다 |
| `unplugged` | 배터리로 동작합니다. Android에서는 전원에 연결했지만 충전하지 않을 때도 이 값입니다 |
| `charging` | 충전하고 있습니다 |
| `full` | 완전히 충전됐습니다 |

전원에 연결했지만 충전하지 않는 상태를 따로 알아야 한다면 [`getChargingState()`](./system.md#getchargingstate)를 쓰세요.

### InstallEnvironment {#installenvironment}

실행 중인 앱을 어떻게 설치했는지 나타냅니다. 각 값의 뜻은 [`getInstallEnvironment()`](./application.md#getinstallenvironment-promiseinstallenvironment)에 있습니다.

```typescript
type InstallEnvironment =
  | 'appStore'
  | 'testFlight'
  | 'development'
  | 'adHoc'
  | 'enterprise'
  | 'xcode'
  | 'simulator'
  | 'unknown';
```

### NavigationMode {#navigationmode}

Android에서 뒤로 가거나 홈으로 가는 방식입니다. 각 값의 뜻과 예제는 [`navigationMode`](./platform-specific.md#navigationmode-navigationmode)에 있습니다.

```typescript
type NavigationMode = 'gesture' | 'buttons' | 'twobuttons' | 'unknown';
```

### DeviceType {#devicetype}

앱을 실행하는 기기의 종류입니다. [`deviceType`](./device.md#devicetype-devicetype)이 돌려줍니다.

```typescript
type DeviceType =
  | 'Handset' // Smartphone
  | 'Tablet' // Tablet device
  | 'Tv' // TV or set-top box
  | 'Desktop' // Desktop computer
  | 'GamingConsole' // Gaming console
  | 'unknown'; // Unknown device type
```

값은 이렇게 정합니다.

- **iOS**: iOS가 알려 주는 기기 종류입니다. Mac에서 실행하는 iPhone·iPad 앱은 `"Handset"`이나 `"Tablet"`이므로 Mac인지는 [`isiOSAppOnMac`](/ko/api/device#isiosapponmac-boolean)으로 확인하세요.
- **Android**: TV에서는 `"Tv"`입니다. 그 밖에는 화면의 최소 너비가 600dp 이상이면 `"Tablet"`, 그보다 작으면 `"Handset"`입니다.
- **웹**: 항상 `"unknown"`입니다.

지금은 어느 플랫폼도 `"GamingConsole"`을 반환하지 않습니다.

## DeviceInfo 인터페이스 {#deviceinfo-interface}

`DeviceInfo`는 `DeviceInfoModule`에 있는 모든 속성과 메서드의 타입입니다. 함수의 매개변수나 테스트용 객체에 타입을 붙일 때 쓰세요. 선언을 앱에 복사하지 말고 패키지에서 import합니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { DeviceInfo } from 'react-native-nitro-device-info';

const deviceInfo: DeviceInfo = DeviceInfoModule;
const model: string = deviceInfo.model;
const hasGms: boolean = deviceInfo.getHasGms();
```

`DeviceInfo`는 타입일 뿐이므로 값은 `DeviceInfoModule`에서 읽으세요.

모든 시그니처는 [`DeviceInfo.nitro.ts`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/src/DeviceInfo.nitro.ts)에 있습니다. 더 오래된 버전을 설치했다면 `node_modules`에 있는 타입 선언을 확인하세요. 반환값을 설명하는 쪽은 [DeviceInfo 모듈](/ko/api/device-info)에서 찾을 수 있습니다.

## 사용 예제 {#usage-examples}

### 전원 상태를 문장으로 만들기 {#type-safe-power-state}

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { PowerState, BatteryState } from 'react-native-nitro-device-info';

function getBatteryStatus(): string {
  const powerState: PowerState = DeviceInfoModule.getPowerState();

  if (powerState.batteryLevel < 0) return 'Battery: unavailable';
  const percentage = (powerState.batteryLevel * 100).toFixed(0);
  const state: BatteryState = powerState.batteryState;

  let statusMessage = `Battery: ${percentage}%`;

  if (state === 'charging') {
    statusMessage += ' (Charging)';
  } else if (state === 'full') {
    statusMessage += ' (Full)';
  }

  if (powerState.lowPowerMode) {
    statusMessage += ' [Low Power Mode]';
  }

  return statusMessage;
}
```

### 기기 종류에 따라 레이아웃 고르기 {#type-safe-device-type-handling}

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { DeviceType } from 'react-native-nitro-device-info';

function getLayoutMode(): 'mobile' | 'tablet' | 'desktop' {
  const deviceType: DeviceType = DeviceInfoModule.deviceType;

  switch (deviceType) {
    case 'Handset':
      return 'mobile';
    case 'Tablet':
      return 'tablet';
    case 'Desktop':
      return 'desktop';
    default:
      return 'mobile'; // Default to mobile for unknown types
  }
}
```

### 필요한 값만 모은 타입 만들기 {#custom-type-aliases}

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

type DeviceCapabilities = {
  hasNotch: boolean;
  hasDynamicIsland: boolean;
  isTablet: boolean;
  isEmulator: boolean;
};

function getDeviceCapabilities(): DeviceCapabilities {
  return {
    hasNotch: DeviceInfoModule.getHasNotch(),
    hasDynamicIsland: DeviceInfoModule.getHasDynamicIsland(),
    isTablet: DeviceInfoModule.isTablet,
    isEmulator: DeviceInfoModule.isEmulator,
  };
}
```

## TypeScript 설정 {#typescript-configuration}

`tsconfig.json`의 `moduleResolution`을 `bundler`로 설정하세요.

```json
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "strict": true
  }
}
```

다른 값을 쓰면 import가 실패할 수 있습니다.

| `moduleResolution` | 결과 |
| --- | --- |
| `bundler` | 모든 import가 동작합니다 |
| `nodenext` | TypeScript 5.8 이상에서는 모든 import가 동작합니다. 그보다 낮은 버전에서는 `node16`과 같은 제한이 있습니다 |
| `node16` | 앱의 `package.json`에 `"type": "module"`이 있을 때만 동작합니다. 없으면 이 패키지의 모든 import가 `TS1479` 오류로 실패합니다 |
| `node`(`node10`) | `/compat`과 `/compat/expo` import가 `TS2307` 오류로 실패합니다. TypeScript 6에서는 더는 권장하지 않는 설정이라는 `TS5107` 오류도 납니다 |

## TypeScript가 찾아 주는 오류 {#type-safety-benefits}

### 컴파일할 때 잡히는 오류 {#compile-time-error-checking}

없는 이름을 쓰거나 인자를 빠뜨리거나 타입이 다른 인자를 넘기면 TypeScript가 알려 줍니다.

```typescript
// Intentional type errors: do not copy these into working code.
// @ts-expect-error Property 'invalid' does not exist
const invalid = DeviceInfoModule.invalid;

// @ts-expect-error Expected 1 argument, got 0
const missingThreshold = DeviceInfoModule.isLowBatteryLevel();

// @ts-expect-error Threshold must be a number
const invalidThreshold = DeviceInfoModule.isLowBatteryLevel('0.2');
```

### 빠뜨린 경우 찾기 {#type-guards}

반환 타입을 적은 함수에서는 빠뜨린 `case`도 알려 줍니다.

```typescript
function checkBatteryState(state: BatteryState): string {
  // TypeScript ensures you handle all cases
  switch (state) {
    case 'unknown':
      return 'Battery state unknown';
    case 'unplugged':
      return 'Running on battery';
    case 'charging':
      return 'Charging';
    case 'full':
      return 'Fully charged';
    // TypeScript error if any case is missing
  }
}
```

## 다음 단계 {#next-steps}

- [DeviceInfo 모듈](/ko/api/device-info)에서 API를 설명하는 쪽을 찾습니다.
- [사용 예제](/ko/examples/basic-usage)에서 동작하는 컴포넌트를 가져다 씁니다.
- 다른 라이브러리를 쓰고 있었다면 [옮기기 안내](/ko/api/migration)를 따라 하세요.
