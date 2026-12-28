---
description: "useBatteryLevel, usePowerState 같은 React hook과 플랫폼 지원의 레퍼런스입니다."
translationOf: api/hooks.md
sourceCommit: 3d53f125a194764ed27ccee3131d5dbc8abaf0ec
---

# React 훅 {#react-hooks}

이 훅들은 React 컴포넌트에 현재 값을 주고, 값이 바뀌면 컴포넌트를 다시 렌더링합니다. 타이머를 쓰지 않고 네이티브 이벤트를 받습니다.

훅은 컴포넌트가 마운트된 뒤에 값을 읽으므로 처음 렌더링할 때는 아직 값이 없습니다. 그때 훅마다 무엇을 반환하는지는 [갱신 시점과 초기값](/ko/guide/react-hooks#update-sources-and-initial-values)에 있습니다.

여기서는 `react-native-nitro-device-info`에서 import하는 훅을 설명합니다. `/compat`의 헤드폰 훅은 `boolean` 대신 `{ loading, result }`를 반환합니다. 웹에서는 v1.8.0부터 쓸 수 있습니다.

## import {#import}

```typescript
import {
  useBatteryLevel,
  useBatteryLevelIsLow,
  usePowerState,
  useIsHeadphonesConnected,
  useIsWiredHeadphonesConnected,
  useIsBluetoothHeadphonesConnected,
  useBrightness,
} from 'react-native-nitro-device-info';
```

---

## 배터리 훅 {#battery-hooks}

### `useBatteryLevel()` {#usebatterylevel}

<span class="rp-badge rp-badge--tip">v1.4.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리 잔량을 계속 알려 줍니다.

```typescript
function useBatteryLevel(): number | null
```

**반환값**: 배터리 잔량을 `0`부터 `1` 사이의 수로 반환합니다. 처음 값을 읽기 전에는 `null`이고, iOS 시뮬레이터나 Apple TV처럼 **기기가 잔량을 알려 주지 못할 때도 `null`입니다.** 이런 기기에서는 계속 `null`이므로, 끝나지 않는 로딩 표시 대신 "확인할 수 없음" 같은 문구를 보여 주세요.

**예제**:

```tsx
import { Text } from 'react-native';
import { useBatteryLevel } from 'react-native-nitro-device-info';

function BatteryIndicator() {
  const batteryLevel = useBatteryLevel();

  if (batteryLevel === null) {
    return <Text>Battery: unavailable</Text>;
  }

  return <Text>Battery: {Math.round(batteryLevel * 100)}%</Text>;
}
```

---

### `useBatteryLevelIsLow()` {#usebatterylevelislow}

<span class="rp-badge rp-badge--tip">v1.4.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리가 부족할 때만 잔량을 알려 줍니다. 경고를 띄울 때 쓰세요.

```typescript
function useBatteryLevelIsLow(): number | null
```

**반환값**: 잔량이 기준보다 낮으면 그 잔량을 반환하고, 아니면 `null`을 반환합니다. 잔량을 읽을 수 없을 때도 `null`이므로 이런 기기에 배터리 부족 경고가 뜨는 일은 없습니다.

**기준**:

- **iOS**: 20%. iOS가 저전력 모드를 권하는 잔량과 같습니다.
- **Android**: 15%. Android가 배터리 부족 경고를 띄우는 잔량과 같습니다.

**예제**:

```tsx
import { Text, View } from 'react-native';
import { useBatteryLevelIsLow } from 'react-native-nitro-device-info';

function LowBatteryWarning() {
  const lowBattery = useBatteryLevelIsLow();

  if (lowBattery !== null) {
    return (
      <View>
        <Text>Low Battery: {Math.round(lowBattery * 100)}%</Text>
      </View>
    );
  }

  return null;
}
```

---

### `usePowerState()` {#usepowerstate}

<span class="rp-badge rp-badge--tip">v1.4.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 제한적 지원</span>

배터리 잔량과 충전 상태, 저전력 모드를 함께 알려 줍니다.

```typescript
function usePowerState(): Partial<PowerState>
```

**반환값**: 다음 속성이 있는 객체입니다. 처음 렌더링할 때는 빈 객체라서 모든 속성이 `undefined`입니다.

- `batteryLevel?: number`: 배터리 잔량입니다. `0`부터 `1` 사이의 수이고, 읽을 수 없으면 `-1`입니다.
- `batteryState?: BatteryState`: 충전 상태입니다. [BatteryState](/ko/api/types#batterystate)를 참고하세요.
- `lowPowerMode?: boolean`: iOS 저전력 모드나 Android 절전 모드가 켜져 있으면 `true`입니다.

**예제**:

```tsx
import { Text, View } from 'react-native';
import { usePowerState } from 'react-native-nitro-device-info';

function PowerStatus() {
  const powerState = usePowerState();
  const level = powerState.batteryLevel;

  return (
    <View>
      <Text>Level: {level === undefined || level < 0
        ? 'Loading or unavailable'
        : Math.round(level * 100) + '%'}</Text>
      <Text>Status: {powerState.batteryState ?? 'unknown'}</Text>
      <Text>Low Power: {powerState.lowPowerMode ? 'Yes' : 'No'}</Text>
    </View>
  );
}
```

---

## 헤드폰 훅 {#headphone-hooks}

### `useIsHeadphonesConnected()` {#useisheadphonesconnected}

<span class="rp-badge rp-badge--tip">v1.4.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

유선이나 Bluetooth 헤드폰이 연결됐는지 알려 줍니다.

```typescript
function useIsHeadphonesConnected(): boolean
```

**반환값**: 헤드폰이 하나라도 연결됐으면 `true`입니다. 아니면 `false`이고, 처음 렌더링할 때도 `false`입니다.

**예제**:

```tsx
import { Text } from 'react-native';
import { useIsHeadphonesConnected } from 'react-native-nitro-device-info';

function AudioOutput() {
  const headphonesConnected = useIsHeadphonesConnected();

  return (
    <Text>
      Audio: {headphonesConnected ? 'Headphones' : 'Speaker'}
    </Text>
  );
}
```

---

### `useIsWiredHeadphonesConnected()` {#useiswiredheadphonesconnected}

<span class="rp-badge rp-badge--tip">v1.4.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

유선 헤드폰이 연결됐는지 알려 줍니다.

```typescript
function useIsWiredHeadphonesConnected(): boolean
```

**반환값**: 유선 헤드폰이 연결됐으면 `true`입니다. 아니면 `false`이고, 처음 렌더링할 때도 `false`입니다.

**예제**:

```tsx
import { Text } from 'react-native';
import { useIsWiredHeadphonesConnected } from 'react-native-nitro-device-info';

function WiredAudioStatus() {
  const wiredConnected = useIsWiredHeadphonesConnected();

  return <Text>Wired headphones: {wiredConnected ? 'on' : 'off'}</Text>;
}
```

---

### `useIsBluetoothHeadphonesConnected()` {#useisbluetoothheadphonesconnected}

<span class="rp-badge rp-badge--tip">v1.4.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--info">Android API 24+</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

Bluetooth 헤드폰이 연결됐는지 알려 줍니다. 스피커처럼 소리를 내는 다른 Bluetooth 기기도 포함합니다.

```typescript
function useIsBluetoothHeadphonesConnected(): boolean
```

**반환값**: Bluetooth 오디오 기기가 연결됐으면 `true`입니다. 아니면 `false`이고, 처음 렌더링할 때도 `false`입니다.

**예제**:

```tsx
import { Text } from 'react-native';
import { useIsBluetoothHeadphonesConnected } from 'react-native-nitro-device-info';

function BluetoothAudioStatus() {
  const bluetoothConnected = useIsBluetoothHeadphonesConnected();

  return <Text>Bluetooth audio: {bluetoothConnected ? 'on' : 'off'}</Text>;
}
```

---

## 디스플레이 훅 {#display-hooks}

### `useBrightness()` {#usebrightness}

<span class="rp-badge rp-badge--tip">v1.4.0부터</span> <span class="rp-badge rp-badge--info">iOS 15.1+</span> <span class="rp-badge rp-badge--warning">Android: 대체 값</span> <span class="rp-badge rp-badge--warning">웹: 대체 값</span>

화면 밝기를 계속 알려 줍니다. iOS에서만 값을 읽을 수 있습니다.

```typescript
function useBrightness(): number | null
```

**반환값**:

- **iOS**: 밝기를 `0`부터 `1` 사이의 수로 반환합니다. 처음 렌더링할 때는 `null`입니다.
- **Android와 웹**: 값을 읽을 수 없으므로 처음 렌더링한 뒤부터 `-1`입니다.

**예제**:

```tsx
import { Text } from 'react-native';
import { useBrightness } from 'react-native-nitro-device-info';

function BrightnessIndicator() {
  const brightness = useBrightness();

  if (brightness === null || brightness < 0) {
    return <Text>Brightness: unavailable</Text>;
  }

  return <Text>Brightness: {Math.round(brightness * 100)}%</Text>;
}
```

---

## 플랫폼 지원 요약 {#platform-support-summary}

❌는 그 플랫폼에 값이 없다는 뜻이며, 이때 훅은 첫 렌더링 뒤로 항상 괄호 안의 값을 반환합니다.

| 훅 | iOS | Android |
| --- | --- | --- |
| `useBatteryLevel` | ✅ | ✅ |
| `useBatteryLevelIsLow` | ✅ | ✅ |
| `usePowerState` | ✅ | ✅ |
| `useIsHeadphonesConnected` | ✅ | ✅ |
| `useIsWiredHeadphonesConnected` | ✅ | ✅ |
| `useIsBluetoothHeadphonesConnected` | ✅ | ✅ |
| `useBrightness` | ✅ | ❌ (-1) |

---

## 권장 사용법 {#best-practices}

### 값이 없을 때 처리하기 {#handle-loading-states}

`null`은 아직 값을 읽지 않았다는 뜻일 수도 있고, 기기가 값을 끝까지 주지 않는다는 뜻일 수도 있습니다. 컴포넌트가 마운트되면 바로 값을 읽으므로 로딩 표시는 필요 없습니다. 아무것도 보여 주지 않거나 확인할 수 없다고 알려 주세요.

```tsx
const batteryLevel = useBatteryLevel();

if (batteryLevel === null) {
  return null;
}
```

### 훅 값을 사용하는 컴포넌트에 React.memo 적용 {#memoize-dependent-components}

값이 바뀌면 훅을 호출한 컴포넌트와 그 자식이 모두 다시 렌더링됩니다. 렌더링이 오래 걸리는 자식은 `React.memo`로 감싸고 필요한 값만 넘기세요. 아래에서는 `BatteryIcon`이 그런 자식입니다.

```tsx
import React from 'react';
import { Text } from 'react-native';

const BatteryIcon = React.memo(({ level }: { level: number }) => {
  return <Text>{level > 0.2 ? '🔋' : '🪫'}</Text>;
});

function Parent() {
  const level = useBatteryLevel();
  return level !== null && <BatteryIcon level={level} />;
}
```

### 플랫폼별 처리 {#platform-specific-handling}

값이 없는 플랫폼에서는 그 부분을 화면에서 빼세요. `BrightnessSlider`는 앱에서 직접 만드는 컴포넌트입니다.

```tsx
import { Platform } from 'react-native';

function BrightnessControl() {
  const brightness = useBrightness();

  if (Platform.OS === 'android') {
    return null; // Not supported on Android
  }

  return <BrightnessSlider value={brightness} />;
}
```

---

## react-native-device-info에서 옮기기 {#migration-from-react-native-device-info}

`/compat`에 있는 훅의 이름과 결과 형태는 `react-native-device-info`와 같으므로 import만 바꾸면 됩니다. 다만 잔량을 읽을 수 없으면 `react-native-device-info`는 `-1`, `/compat`은 `null`이고, 헤드폰 훅의 `loading`은 항상 `false`입니다.

```tsx
// Before (react-native-device-info)
import { useBatteryLevel } from 'react-native-device-info';

// After (compatibility entry point)
import { useBatteryLevel } from 'react-native-nitro-device-info/compat';

// Usage remains identical
const batteryLevel = useBatteryLevel();
```

앱 전체를 옮기는 방법은 [옮기기 안내](/ko/api/migration)에 있습니다.
