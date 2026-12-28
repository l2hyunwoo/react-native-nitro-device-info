---
translationOf: api/system.md
---

# 시스템, 배터리, CPU {#system-battery-and-cpu}

메모리, 저장 공간, 발열, 배터리, CPU 정보를 읽습니다.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
```

## 시스템 리소스 {#system-resources-10-apis}

기기의 메모리와 저장 공간, 발열 상태, 켜져 있던 시간을 읽습니다.

### `totalMemory: number` {#totalmemory-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

기기의 전체 메모리(RAM)를 바이트로 읽습니다.

```typescript
const totalMemory = DeviceInfoModule.totalMemory;
// Example: 6442450944 (6 GB)
console.log(`Total RAM: ${(totalMemory / 1024 / 1024 / 1024).toFixed(1)}GB`);
```

### `getUsedMemory(): number | undefined` {#getusedmemory-number}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱이 지금 쓰고 있는 메모리를 바이트로 읽습니다. iOS에서는 Xcode의 메모리 게이지에 나오는 값(`phys_footprint`)과 같습니다. Android에서는 앱의 PSS입니다. 앱만 쓰는 메모리에, 다른 앱과 함께 쓰는 메모리 가운데 이 앱의 몫을 더한 값입니다.

```typescript
const usedMemory = DeviceInfoModule.getUsedMemory();
// Example: 134217728 (128 MB)
if (usedMemory !== undefined) {
  console.log(`Used Memory: ${(usedMemory / 1024 / 1024).toFixed(0)}MB`);
}
```

### `maxMemory: number | undefined` {#maxmemory-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

앱이 메모리를 최대 얼마까지 쓸 수 있는지 바이트로 읽습니다.

```typescript
const maxMemory = DeviceInfoModule.maxMemory;
// Android: 최대 Java 힙 크기
// iOS: 시스템이 앱을 종료하기(jetsam) 전까지의 메모리 한도
//      (getUsedMemory() + os_proc_available_memory())
```

iOS에서 `os_proc_available_memory()`가 0을 반환하면 `maxMemory`는 `undefined`입니다. 메모리 한도가 적용되지 않는 환경(예: 시뮬레이터)이거나 앱이 이미 한도를 초과한 경우입니다.

Android에서는 `maxMemory`와 `getUsedMemory()`를 비교할 수 없습니다. `maxMemory`는 Java 힙 한도이고, `getUsedMemory()`는 네이티브 메모리를 포함한 프로세스 전체의 PSS입니다. `getUsedMemory() / maxMemory`는 iOS에서만 의미가 있습니다.

### `totalDiskCapacity: number | undefined` {#totaldiskcapacity-number}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

전체 내부 저장 공간을 바이트로 읽습니다.

```typescript
const totalDisk = DeviceInfoModule.totalDiskCapacity;
// Example: 128849018880 (120 GB)
if (totalDisk !== undefined) {
  console.log(`Total Storage: ${(totalDisk / 1024 / 1024 / 1024).toFixed(0)}GB`);
}
```

### `getFreeDiskStorage(): number | undefined` {#getfreediskstorage-number}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

남은 저장 공간을 바이트로 읽습니다.

```typescript
const freeDisk = DeviceInfoModule.getFreeDiskStorage();
// Example: 51539607552 (48 GB)
if (freeDisk !== undefined) {
  console.log(`Free Storage: ${(freeDisk / 1024 / 1024 / 1024).toFixed(1)}GB`);
}
```

### `getAvailableMemory(): number | undefined` {#getavailablememory-number}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

사용 가능한 메모리를 바이트로 읽습니다. 두 플랫폼의 기준이 다릅니다.

- **Android**: 기기 전체의 여유 메모리(`MemoryInfo.availMem`)입니다.
- **iOS**: 시스템이 앱을 종료하기 전까지 앱이 더 쓸 수 있는 메모리(`os_proc_available_memory()`)입니다. 제한이 없거나(예: 시뮬레이터) 이미 제한을 넘었으면 `undefined`입니다.

```typescript
const available = DeviceInfoModule.getAvailableMemory();
if (available !== undefined) {
  console.log(`Available: ${(available / 1024 / 1024).toFixed(0)}MB`);
}
```

### `getThermalState(): ThermalState` {#getthermalstate-thermalstate}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 29+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기가 얼마나 뜨거운지 읽습니다. Android 10(API 29) 미만과 웹에서는 `"unknown"`입니다.

| 값 | iOS | Android | 할 일 |
| --- | --- | --- | --- |
| `nominal` | `nominal` | `NONE` | 없음 |
| `fair` | `fair` | `LIGHT`, `MODERATE` | 급하지 않은 작업을 미룹니다 |
| `serious` | `serious` | `SEVERE` | 프레임 속도를 낮추는 등 작업을 줄입니다 |
| `critical` | `critical` | `CRITICAL`, `EMERGENCY`, `SHUTDOWN` | 꼭 필요하지 않은 작업을 모두 멈춥니다 |

변화를 받으려면 [`addThermalStateListener()`](/ko/api/events#addthermalstatelistener)를 사용하세요.

### `getThermalHeadroom(forecastSeconds: number): number | undefined` {#getthermalheadroom}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 30+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

심한 발열 제한(throttling)에 얼마나 가까운지 읽습니다. `0`은 지금, 최대 `60`초 뒤까지 예측합니다. `1.0`은 `getThermalState()`가 `serious`가 되는 지점이며 `1.0`보다 클 수 있습니다.

```typescript
const headroom = DeviceInfoModule.getThermalHeadroom(10);
if (headroom !== undefined && headroom >= 0.9) {
  lowerFrameRate(); // Severe throttling is close
}
```

- iOS, 웹, Android 11(API 30) 미만, 온도 정보가 없는 기기에서는 `undefined`입니다.
- 1초에 한 번까지만 호출하세요. 더 자주 호출하면 Android가 값을 주지 않아 `undefined`가 됩니다.
- Android는 첫 호출 뒤 몇 초 동안 온도를 모아야 예측할 수 있습니다. 그 전에는 현재 값을 반환합니다.

### `getUptime(): number` {#getuptime-number}

<span class="rp-badge rp-badge--tip">v1.4.2부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기를 켠 뒤 깨어 있던 시간을 밀리초로 읽습니다. `expo-device`의 `getUptimeAsync()`처럼 깊은 절전에 들어간 시간은 세지 않습니다. 앱에서 일어난 두 이벤트 사이의 시간을 잴 때 쓰세요.

iOS에서는 앱 이벤트의 시간 측정에만 사용하세요. 경과 시간이나 타이머(`35F9.1`), 또는 `startupTime`으로 앱 이벤트의 uptime을 절대 타임스탬프로 변환하는 용도(`8FFB.1`)입니다. 괄호 안의 코드는 라이브러리가 [iOS 개인정보 매니페스트](../guide/getting-started.md#ios-privacy-manifest)에 적은 API 사용 목적입니다. 원시 가동 시간을 일반 기기 정보로 표시·수집하거나 기기 밖으로 전송하거나 핑거프린팅에 사용하지 마세요. 앱 이벤트 사이의 경과 시간 또는 변환한 앱 이벤트의 절대 타임스탬프만 기기 밖으로 전송할 수 있습니다.

```typescript
const startedAt = DeviceInfoModule.getUptime();
const usedMemory = DeviceInfoModule.getUsedMemory();
const elapsedMs = DeviceInfoModule.getUptime() - startedAt;
console.log({ usedMemory, elapsedMs });
```

iOS에서는 `systemUptime`, Android에서는 `uptimeMillis()`의 값입니다.

### `startupTime: number` {#startuptime-number}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기를 켠 시각을 epoch부터 센 밀리초로 읽습니다. 앱을 시작한 시각이 아닙니다.

- **Android**: 기기를 켠 시각입니다.
- **iOS**: 현재 시각에서 [`getUptime()`](#getuptime-number)을 뺀 값입니다. 가동 시간에는 기기가 잠든 시간이 들어 있지 않으므로, 그만큼 실제로 켠 시각보다 늦습니다.

iOS에서는 앱 이벤트의 uptime을 절대 타임스탬프로 변환하는 기준 시각으로만 사용하세요(`8FFB.1`). 원시 부팅 타임스탬프를 일반 기기 정보로 표시·수집하거나 기기 밖으로 전송하거나 핑거프린팅에 사용하지 마세요. 변환한 앱 내 이벤트의 절대 타임스탬프만 기기 밖으로 전송할 수 있습니다.

```typescript
// iOS: capture an event occurring in the app using the same uptime clock.
const eventUptime = DeviceInfoModule.getUptime();
const eventTimestamp = DeviceInfoModule.startupTime + eventUptime;
console.log(`App event at: ${new Date(eventTimestamp).toISOString()}`);
```

Android에서는 이렇게 계산하지 마세요. Android의 `startupTime`은 기기가 잠든 시간까지 세지만 `getUptime()`은 세지 않아서 실제보다 이른 시각이 나옵니다. 대신 `Date.now()`를 쓰세요. 지원 목적과 Apple의 사용 제한은 [iOS 개인정보 매니페스트](../guide/getting-started.md#ios-privacy-manifest)를 참고하세요.

## 배터리와 전원 {#battery--power-6-apis}

배터리 잔량을 읽고, 충전 중인지와 전력을 아끼는 중인지 확인합니다.

### `getBatteryLevel(): number | undefined` {#getbatterylevel-number}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리 잔량을 `0`(방전)부터 `1`(완충) 사이의 수로 읽습니다. iOS 시뮬레이터처럼 잔량을 읽을 수 없으면 `undefined`이므로, 퍼센트로 보여 주기 전에 확인하세요.

웹에서는 Battery Status API가 있어야 하고, 브라우저는 페이지를 연 뒤 조금 지나서 값을 줍니다. 그 전이나 이 API가 없는 브라우저에서는 잔량이 `undefined`, 상태가 `"unknown"`이고 `getIsBatteryCharging()`과 `isLowBatteryLevel()`은 `false`입니다.

```typescript
const batteryLevel = DeviceInfoModule.getBatteryLevel();
console.log(batteryLevel === undefined
  ? 'Battery: unavailable'
  : `Battery: ${(batteryLevel * 100).toFixed(0)}%`);
// Output: "Battery: 75%"
```

### `getPowerState(): PowerState` {#getpowerstate-powerstate}

<span class="rp-badge rp-badge--tip">v0.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리 잔량과 충전 상태, 저전력 모드를 한 번에 읽습니다.

Android에서는 절전 모드가 켜져 있으면 `lowPowerMode`가 `true`입니다. v1.10.0보다 오래된 버전의 Android에서는 항상 `false`였습니다.

```typescript
const powerState = DeviceInfoModule.getPowerState();
console.log(powerState.batteryLevel === undefined
  ? 'Battery: unavailable'
  : `Battery: ${(powerState.batteryLevel * 100).toFixed(0)}%`);
console.log(`Status: ${powerState.batteryState}`);
console.log(`Low Power Mode: ${powerState.lowPowerMode}`);
```

결과는 [`PowerState`](/ko/api/types#powerstate)입니다.

```typescript
interface PowerState {
  batteryLevel: number | undefined; // 0.0 to 1.0
  batteryState: BatteryState; // 'unknown' | 'unplugged' | 'charging' | 'full'
  lowPowerMode: boolean; // iOS Low Power Mode or Android Battery Saver
}
```

### `getIsBatteryCharging(): boolean` {#getisbatterycharging-boolean}

<span class="rp-badge rp-badge--tip">v1.3.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리를 충전하고 있는지 확인합니다. iOS에서는 전원에 연결된 채 완충된 상태도 `true`입니다.

```typescript
const isCharging = DeviceInfoModule.getIsBatteryCharging();
```

### `isLowBatteryLevel(threshold: number): boolean` {#islowbatterylevelthreshold-number-boolean}

<span class="rp-badge rp-badge--tip">v1.1.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리 잔량이 넘긴 값(`0`~`1`)보다 낮은지 확인합니다. 잔량이 `0%`여도 낮다고 보지만, 잔량을 읽을 수 없을 때는 `false`를 반환합니다.

```typescript
const isLowBattery = DeviceInfoModule.isLowBatteryLevel(0.2); // 20%
if (isLowBattery) {
  console.log('Battery is low, please charge');
}
```

### `getChargingState(): ChargingState` {#getchargingstate}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리가 무엇을 하는지와 전원이 어디에서 오는지 읽습니다. `getPowerState()`와 달리 전원에 연결했지만 충전하지 않는 상태와 배터리로 동작하는 상태를 구분합니다.

```typescript
const { status, powerSource } = DeviceInfoModule.getChargingState();
if (status === 'charging' && powerSource === 'wireless') {
  console.log('On a wireless charger');
}
```

| `status` | 의미 |
| --- | --- |
| `"charging"` | 연결했고 충전 중 |
| `"notCharging"` | 연결했지만 충전하지 않음. 배터리가 뜨겁거나 충전 한도에 도달한 경우 등. Android 전용 |
| `"full"` | 완전히 충전됨 |
| `"discharging"` | 배터리로 동작 중 |
| `"unknown"` | 알 수 없음. iOS 시뮬레이터 등 |

| `powerSource` | 의미 |
| --- | --- |
| `"battery"` | 전원에 연결하지 않음 |
| `"ac"`, `"usb"`, `"wireless"` | 벽면 충전기, USB 포트, 무선 충전기. Android 전용 |
| `"dock"` | 충전 독. Android 13(API 33) 이상 |
| `"external"` | 연결했지만 시스템이 종류를 알려 주지 않음. iOS와 웹은 항상 이 값 |
| `"unknown"` | 알 수 없음 |

웹에서는 Battery Status API가 필요합니다. 변화를 받으려면 [`addChargingStateListener()`](/ko/api/events#addchargingstatelistener)를 사용하세요.

### `getBatteryCycleCount(): number | undefined` {#getbatterycyclecount}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 34+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

배터리를 완전히 충전하고 쓴 횟수(사이클 수)를 읽습니다.

```typescript
const cycles = DeviceInfoModule.getBatteryCycleCount(); // 128
```

iOS, 웹, Android 14(API 34) 미만에서는 `undefined`입니다. 사이클을 세지 않는 기기는 `0`을 알려 주며 새 배터리와 구분할 수 없습니다.

## CPU와 아키텍처 {#cpu--architecture-3-apis}

기기에서 실행할 수 있는 프로세서 아키텍처(ABI)를 읽습니다.

### `supportedAbis: string[]` {#supportedabis-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기가 지원하는 모든 아키텍처를 읽습니다.

```typescript
const abis = DeviceInfoModule.supportedAbis;
// iOS: ["arm64"]
// Android: ["arm64-v8a", "armeabi-v7a"]
```

### `supported32BitAbis: string[]` {#supported32bitabis-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기가 지원하는 32비트 아키텍처를 읽습니다. iOS에는 없으므로 항상 빈 배열입니다.

```typescript
const abis32 = DeviceInfoModule.supported32BitAbis;
// iOS: []
// Android: ["armeabi-v7a", "armeabi"]
```

### `supported64BitAbis: string[]` {#supported64bitabis-string}

<span class="rp-badge rp-badge--tip">v1.2.0부터</span> <span class="rp-badge rp-badge--info">iOS 16.0+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기기가 지원하는 64비트 아키텍처를 읽습니다.

```typescript
const abis64 = DeviceInfoModule.supported64BitAbis;
// iOS: ["arm64"]
// Android: ["arm64-v8a"]
```
