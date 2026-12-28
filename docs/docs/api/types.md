---
description: "TypeScript types that react-native-nitro-device-info exports, such as PowerState and DeviceType."
---

# Type Definitions

The TypeScript types that `react-native-nitro-device-info` exports, and what each value means.

## Importing Types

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

## Core Types

### PowerState

The battery level, the charging status, and low power mode. [`getPowerState()`](/api/system#getpowerstate-powerstate) returns it, and `addPowerStateListener()` passes it to your callback.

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

- **batteryLevel**: From `0` (empty) to `1` (full), or `-1` when it cannot be read. Check for `-1` before you show a percentage.
- **batteryState**: See [BatteryState](#batterystate).
- **lowPowerMode**: `true` while iOS Low Power Mode or Android Battery Saver is on.

### HeadphonesState

Which kinds of headphones are connected. [`addHeadphonesListener()`](/api/events#addheadphoneslistenerlistener-state-headphonesstate--void---void) passes it to your listener.

```typescript
interface HeadphonesState {
  /** Whether wired headphones are connected */
  wired: boolean;

  /** Whether Bluetooth headphones are connected */
  bluetooth: boolean;
}
```

### ThermalState

How hot the device is. [`getThermalState()`](./system.md#getthermalstate-thermalstate) explains each value and what to do.

```typescript
type ThermalState = 'nominal' | 'fair' | 'serious' | 'critical' | 'unknown';
```

### MemoryPressureLevel

How urgently the system asks the app to free memory. [`addMemoryPressureListener()`](./events.md#addmemorypressurelistenerlistener-level-memorypressurelevel--void---void) passes it to your listener.

```typescript
type MemoryPressureLevel = 'moderate' | 'critical';
```

### FoldPosture

How far a foldable device is open. [`getFoldPosture()`](./device.md#getfoldposture-promisefoldposture) explains each value.

```typescript
type FoldPosture = 'closed' | 'halfOpen' | 'open' | 'unknown';
```

### ChargingState

What the battery does and where the power comes from. [`getChargingState()`](./system.md#getchargingstate-chargingstate) explains each value.

```typescript
type ChargingStatus = 'charging' | 'notCharging' | 'full' | 'discharging' | 'unknown';

type PowerSource = 'battery' | 'ac' | 'usb' | 'wireless' | 'dock' | 'external' | 'unknown';

interface ChargingState {
  status: ChargingStatus;
  powerSource: PowerSource;
}
```

### BatteryState

The charging status in [PowerState](#powerstate).

```typescript
type BatteryState = 'unknown' | 'unplugged' | 'charging' | 'full';
```

| Value | Meaning |
| --- | --- |
| `unknown` | The status cannot be read, for example on the iOS Simulator |
| `unplugged` | The device runs on its battery. On Android, also when it is connected but does not charge |
| `charging` | The battery is charging |
| `full` | The battery is full |

To tell a device that is connected but does not charge from one that runs on its battery, use [`getChargingState()`](./system.md#getchargingstate-chargingstate).

### InstallEnvironment

How the running app was installed. [`getInstallEnvironment()`](./application.md#getinstallenvironment-promiseinstallenvironment) explains each value.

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

### NavigationMode

How the user goes back and home on Android. [`navigationMode`](./platform-specific.md#navigationmode-navigationmode) explains each value and has an example.

```typescript
type NavigationMode = 'gesture' | 'buttons' | 'twobuttons' | 'unknown';
```

### DeviceType

What kind of device the app runs on. [`deviceType`](./device.md#devicetype-devicetype) returns it.

```typescript
type DeviceType =
  | 'Handset' // Smartphone
  | 'Tablet' // Tablet device
  | 'Tv' // TV or set-top box
  | 'Desktop' // Desktop computer
  | 'GamingConsole' // Gaming console
  | 'unknown'; // Unknown device type
```

How it is decided:

- **iOS**: The device kind that iOS reports. An iPhone or iPad app on a Mac is `"Handset"` or `"Tablet"`, so use [`isiOSAppOnMac`](/api/device#isiosapponmac-boolean) to detect the Mac.
- **Android**: `"Tv"` on a TV. Otherwise `"Tablet"` when the smallest screen width is 600 dp or more, and `"Handset"` when it is less.
- **Web**: Always `"unknown"`.

No platform returns `"GamingConsole"` now.

## DeviceInfo Interface

`DeviceInfo` describes all properties and methods of `DeviceInfoModule`. Use it to type a parameter or a mock. Import it from the package instead of copying the declaration into your app:

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { DeviceInfo } from 'react-native-nitro-device-info';

const deviceInfo: DeviceInfo = DeviceInfoModule;
const model: string = deviceInfo.model;
const hasGms: boolean = deviceInfo.getHasGms();
```

`DeviceInfo` is only a type. Read values from `DeviceInfoModule`.

All signatures are in [`DeviceInfo.nitro.ts`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/src/DeviceInfo.nitro.ts). If you installed an older release, check the type declarations in your `node_modules`. [DeviceInfo Module](/api/device-info) lists the pages that explain the return values.

## Usage Examples

### Type-Safe Power State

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

### Type-Safe Device Type Handling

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

### Return your own type {#custom-type-aliases}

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

## TypeScript Configuration

Set `moduleResolution` to `bundler` in your `tsconfig.json`:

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

With the other settings, an import can fail:

| `moduleResolution` | Result |
| --- | --- |
| `bundler` | All imports work |
| `nodenext` | All imports work with TypeScript 5.8 or later. With an older version, the same limit as for `node16` applies |
| `node16` | Works only if the `package.json` of your app has `"type": "module"`. In other projects, every import from this package fails with `TS1479` |
| `node` (`node10`) | Imports from `/compat` and `/compat/expo` fail with `TS2307`. TypeScript 6 also stops with `TS5107`, because the setting is deprecated |

## What TypeScript finds for you {#type-safety-benefits}

### Compile-Time Error Checking

TypeScript reports a wrong name, a missing argument, and an argument of the wrong type:

```typescript
// Intentional type errors: do not copy these into working code.
// @ts-expect-error Property 'invalid' does not exist
const invalid = DeviceInfoModule.invalid;

// @ts-expect-error Expected 1 argument, got 0
const missingThreshold = DeviceInfoModule.isLowBatteryLevel();

// @ts-expect-error Threshold must be a number
const invalidThreshold = DeviceInfoModule.isLowBatteryLevel('0.2');
```

### Type Guards

In a function with a return type, TypeScript also reports a `case` that you forgot:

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

## Next Steps

- [DeviceInfo Module](/api/device-info): find the page for an API
- [Usage Examples](/examples/basic-usage): copy a working component
- [Migration Guide](/api/migration): replace another library
