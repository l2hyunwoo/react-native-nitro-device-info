---
description: "배터리나 헤드폰 같은 기기 값이 바뀔 때, 반복해서 읽지 않고 코드를 실행합니다."
translationOf: api/events.md
---

# 이벤트 리스너 {#event-listeners}

값이 바뀔 때 코드를 실행합니다. React 컴포넌트에서는 [훅](/ko/api/hooks)을 사용하세요.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## 이벤트 리스너 {#event-listeners-10-apis}

리스너가 변화를 알려 주므로 getter를 되풀이해서 읽지 않아도 됩니다. `add…Listener()` 메서드는 구독을 멈추는 함수를 돌려줍니다.

```typescript
const unsubscribe = DeviceInfoModule.addPowerStateListener((state) => {
  console.log(state.batteryLevel, state.batteryState, state.lowPowerMode);
});
const current = DeviceInfoModule.getPowerState();

unsubscribe();
```

모든 리스너는 같은 규칙을 따릅니다.

- 리스너는 JavaScript 스레드에서, 값이 바뀌었을 때만 실행됩니다. `addMemoryPressureListener()`만 예외로, 요청이 올 때마다 실행됩니다.
- 구독해도 현재 값은 오지 않습니다. 먼저 구독한 다음 getter를 읽으세요.
- 같은 함수를 전달해도 호출할 때마다 별도로 구독합니다.
- 반환된 함수는 해당 구독을 제거하며 여러 번 호출해도 안전합니다. 이미 대기 중인 호출은 구독 해제 후에도 도착할 수 있습니다.
- 리스너가 하나 이상 있을 때만 시스템 옵저버를 등록합니다. JavaScript를 다시 로드하면 모든 리스너를 제거합니다.
- 리스너에서 발생한 오류는 처리되지 않은 일반 JavaScript 오류처럼 보고됩니다. 이때 React Native는 대기 중인 JavaScript 작업을 버리므로 다른 리스너 호출도 누락될 수 있습니다. 구독은 모두 유지되어 다음 변경을 받습니다.

### `addPowerStateListener(listener: (state: PowerState) => void): () => void` {#addpowerstatelistener}

<span class="rp-badge rp-badge--tip">v1.10.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리 잔량, 충전 상태, 저전력 모드가 바뀌면 호출됩니다. `getPowerState()`와 같은 값을 받습니다. iOS는 배터리 잔량 변화를 최대 1분에 한 번 알립니다. 웹에서는 Battery Status API가 필요합니다.

### `addChargingStateListener(listener: (state: ChargingState) => void): () => void` {#addchargingstatelistener}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

충전 상태나 전원 공급원이 바뀌면 호출됩니다. 배터리 잔량만 바뀌면 호출되지 않습니다. `getChargingState()`와 같은 값을 받습니다. 웹에서는 Battery Status API가 필요합니다.

### `addLowPowerModeListener(listener: (enabled: boolean) => void): () => void` {#addlowpowermodelistener}

<span class="rp-badge rp-badge--tip">v1.10.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

iOS 저전력 모드나 Android 절전 모드를 켜거나 끄면 호출됩니다. 웹에서는 호출되지 않습니다.

### `addHeadphonesListener(listener: (state: HeadphonesState) => void): () => void` {#addheadphoneslistener}

<span class="rp-badge rp-badge--tip">v1.10.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

유선 또는 Bluetooth 헤드폰을 연결하거나 해제하면 호출됩니다. 웹에서는 호출되지 않습니다.

```typescript
const unsubscribe = DeviceInfoModule.addHeadphonesListener(({ wired, bluetooth }) => {
  console.log(wired, bluetooth);
});
```

### `addBrightnessListener(listener: (brightness: number) => void): () => void` {#addbrightnesslistener}

<span class="rp-badge rp-badge--tip">v1.10.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

화면 밝기가 바뀌면 호출됩니다. `getBrightness()`와 같은 값을 받습니다. Android와 웹에서는 호출되지 않습니다.

### `addRefreshRateListener(listener: (refreshRate: number) => void): () => void` {#addrefreshratelistener}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--warning">iOS: 대체 값</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

기본 화면의 주사율이 바뀌면 호출됩니다. `getRefreshRate()`와 같은 값을 받습니다. iOS와 웹에서는 호출되지 않습니다.

### `addLocationEnabledListener(listener: (enabled: boolean) => void): () => void` {#addlocationenabledlistener}

<span class="rp-badge rp-badge--tip">v1.10.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

시스템 위치 서비스를 켜거나 끄면 호출됩니다. 앱의 위치 권한과는 다릅니다. iOS에서는 설정에서 앱으로 돌아올 때 변경 사항이 도착할 수 있습니다. 웹에서는 호출되지 않습니다.

### `addThermalStateListener(listener: (state: ThermalState) => void): () => void` {#addthermalstatelistener}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 29+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

발열 상태가 바뀌면 호출됩니다. `getThermalState()`와 같은 값을 받습니다. Android의 `LIGHT`에서 `MODERATE`처럼 같은 값에 해당하는 단계 사이의 변화는 알리지 않습니다. Android 10(API 29) 미만과 웹에서는 호출되지 않습니다.

### `addMemoryPressureListener(listener: (level: MemoryPressureLevel) => void): () => void` {#addmemorypressurelistener}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+: 제한적 지원</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

시스템이 앱에 메모리를 비우라고 요청하면 호출됩니다. 상태가 아니라 요청이므로 getter가 없고, 같은 단계가 이어져도 매번 호출됩니다. 웹에서는 호출되지 않습니다.

```typescript
const unsubscribe = DeviceInfoModule.addMemoryPressureListener((level) => {
  imageCache.trim();
  if (level === 'critical') {
    imageCache.clear();
  }
});
```

| 단계 | iOS | Android |
| --- | --- | --- |
| `moderate` | 사용하지 않음 | `TRIM_MEMORY_RUNNING_MODERATE`, `RUNNING_LOW`, `BACKGROUND`, `MODERATE` |
| `critical` | 메모리 경고 | `TRIM_MEMORY_RUNNING_CRITICAL`, `COMPLETE`, `onLowMemory()` |

:::warning
Android 14(API 34)부터 시스템은 백그라운드 앱에 `TRIM_MEMORY_BACKGROUND`만 보냅니다. 화면에 보이는 앱은 요청을 받지 않습니다. 이때는 무거운 작업을 하기 전에 `getAvailableMemory()`를 읽어 확인하세요.
:::

### `addFoldPostureListener(listener: (posture: FoldPosture) => void): () => void` {#addfoldposturelistener}

<span class="rp-badge rp-badge--tip">v1.11.0부터</span> <span class="rp-badge rp-badge--info">iOS 27.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

폴더블 기기를 접거나 펴면 호출됩니다. [`getFoldPosture()`](/ko/api/device#getfoldposture-promisefoldposture)와 같은 값을 받습니다. 움직이는 동안에는 `closed` 전의 `halfOpen`처럼 중간 자세도 받을 수 있습니다.

앱이 백그라운드에 있으면 리스너가 호출되지 않습니다. 접을 때 Android가 기기를 잠그면, 사용자가 잠금을 풀고 앱으로 돌아온 뒤에 `closed`를 받습니다.

```typescript
const unsubscribe = DeviceInfoModule.addFoldPostureListener((posture) => {
  setTabletop(posture === 'halfOpen');
});
```

화면 크기는 자세보다 조금 늦게 바뀔 수 있습니다. 레이아웃에는 React Native의 `useWindowDimensions()`를 사용하세요.
