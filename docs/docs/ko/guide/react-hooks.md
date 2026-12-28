---
translationOf: guide/react-hooks.md
sourceCommit: 033f8f3082afa478ab241e18a741527175a8292d
---

# React 훅 가이드 {#react-hooks-guide}

배터리, 헤드폰, 화면 밝기가 바뀔 때 컴포넌트도 함께 바뀌어야 한다면 이 훅을 사용하세요.

## 개요 {#overview}

훅은 컴포넌트가 마운트된 뒤에 값을 읽고, 시스템이 이벤트를 보내면 값을 갱신합니다. 주기적으로 값을 다시 읽지 않으며, 컴포넌트가 마운트 해제되면 리스너도 함께 제거됩니다.

값을 한 번만 읽으면 된다면 훅 대신 [`DeviceInfoModule`](/ko/guide/quick-start)에서 읽으세요.

## 설치 {#installation}

훅은 `@nitro-device-info/react-native`에 들어 있으므로 따로 설치할 것이 없습니다. 아직 라이브러리를 설치하지 않았다면 [시작하기](/ko/guide/getting-started)를 따르세요.

## 갱신 시점과 초기값 {#update-sources-and-initial-values}

| 훅 | 갱신되는 때 | 처음 값, 읽을 수 없을 때의 값 |
| --- | --- | --- |
| `useBatteryLevel()` | 시스템이 새 배터리 잔량을 알릴 때 | `null` |
| `useBatteryLevelIsLow()` | 시스템이 새 배터리 잔량을 알릴 때 | `null`. 배터리가 부족하지 않을 때도 `null`입니다. |
| `usePowerState()` | 배터리 잔량, 충전 상태, 저전력 모드가 바뀔 때 | 처음에는 `{}`. `batteryLevel`은 `undefined`일 수 있습니다. |
| `useIsHeadphonesConnected()`, `useIsWiredHeadphonesConnected()`, `useIsBluetoothHeadphonesConnected()` | 헤드폰을 연결하거나 해제할 때 | 처음에는 `false` |
| `useBrightness()` | 화면 밝기가 바뀔 때(iOS) | 처음에는 `null`. Android에서는 항상 `null` |

배터리가 부족하다고 보는 기준은 **iOS와 웹에서 20% 미만**, **Android에서 15% 미만**입니다. 이때 `useBatteryLevelIsLow()`가 잔량을 반환합니다. 다른 기준을 쓰려면 `useBatteryLevel()`의 값을 직접 비교하세요.

이벤트를 언제 보낼지는 운영체제가 정합니다. 예를 들어 iOS는 배터리 잔량 변화를 [최대 1분에 한 번](https://developer.apple.com/documentation/uikit/uidevice/batteryleveldidchangenotification) 알립니다. 웹에서는 배터리 훅만 갱신됩니다.

React 밖에서 같은 이벤트를 받으려면 [이벤트 리스너](/ko/api/events#event-listeners-10-apis)를 사용하세요. 화면 주사율, 발열 상태, 메모리 압박, 폴더블 기기의 자세는 훅이 없으므로 컴포넌트 안에서도 이벤트 리스너를 사용하세요.

훅은 아래 예제처럼 패키지 루트에서 import하세요. `/compat`의 헤드폰 훅은 이와 달리 `{ loading, result }`를 반환합니다. 자세한 내용은 [옮기기 안내](/ko/api/migration)에 있습니다.

## 간단한 예제 {#quick-examples}

### 배터리 잔량 보여 주기 {#battery-monitoring}

배터리 잔량과 충전 중인지를 보여 줍니다.

```tsx
import { Text, View } from 'react-native';
import { useBatteryLevel, usePowerState } from '@nitro-device-info/react-native';

export function BatteryWidget() {
  const batteryLevel = useBatteryLevel();
  const powerState = usePowerState();

  return (
    <View>
      <Text>Battery</Text>
      <Text>
        {batteryLevel !== null
          ? `${Math.round(batteryLevel * 100)}%`
          : 'Loading or unavailable'}
      </Text>
      <Text>
        {powerState.batteryState === 'charging' ? '⚡ Charging' : '🔋 Not charging'}
      </Text>
    </View>
  );
}
```

### 배터리 부족 알림 {#low-battery-alerts}

배터리가 부족한 동안에만 경고를 보여 줍니다.

```tsx
import { Text, View } from 'react-native';
import { useBatteryLevelIsLow } from '@nitro-device-info/react-native';

export function LowBatteryAlert() {
  const lowBattery = useBatteryLevelIsLow();

  // null: the battery is not low, or the level cannot be read
  if (lowBattery === null) {
    return null;
  }

  return (
    <View>
      <Text>⚠️ Low Battery: {Math.round(lowBattery * 100)}%</Text>
      <Text>Please connect your charger</Text>
    </View>
  );
}
```

### 헤드폰 감지 {#headphone-detection}

어떤 헤드폰이 연결되어 있는지 보여 줍니다.

```tsx
import { Text } from 'react-native';
import {
  useIsWiredHeadphonesConnected,
  useIsBluetoothHeadphonesConnected,
} from '@nitro-device-info/react-native';

export function AudioOutputIndicator() {
  const wiredHeadphones = useIsWiredHeadphonesConnected();
  const bluetoothHeadphones = useIsBluetoothHeadphonesConnected();

  if (bluetoothHeadphones) return <Text>🎧 Bluetooth</Text>;
  if (wiredHeadphones) return <Text>🔌 Wired</Text>;
  return <Text>🔊 No headphones</Text>;
}
```

종류를 구분하지 않아도 된다면 `useIsHeadphonesConnected()`를 사용하세요.

### 화면 밝기 보여 주기(iOS) {#brightness-monitoring-ios}

화면 밝기를 보여 줍니다.

```tsx
import { Text } from 'react-native';
import { useBrightness } from '@nitro-device-info/react-native';

export function BrightnessDisplay() {
  const brightness = useBrightness();

  if (brightness === null) {
    return <Text>Brightness is not available</Text>;
  }

  return <Text>Brightness: {Math.round(brightness * 100)}%</Text>;
}
```

## 전체 예제: 기기 상태 대시보드 {#complete-example-device-monitor-dashboard}

모든 훅을 쓰는 화면이며 스타일까지 들어 있습니다.

```tsx
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import {
  useBatteryLevel,
  usePowerState,
  useBatteryLevelIsLow,
  useIsHeadphonesConnected,
  useIsWiredHeadphonesConnected,
  useIsBluetoothHeadphonesConnected,
  useBrightness,
} from '@nitro-device-info/react-native';

export function DeviceMonitorDashboard() {
  // Battery hooks
  const batteryLevel = useBatteryLevel();
  const powerState = usePowerState();
  const lowBattery = useBatteryLevelIsLow();

  // Headphone hooks
  const headphones = useIsHeadphonesConnected();
  const wiredHeadphones = useIsWiredHeadphonesConnected();
  const bluetoothHeadphones = useIsBluetoothHeadphonesConnected();

  // Display hooks
  const brightness = useBrightness();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Device Monitor</Text>

      {/* Battery Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔋 Battery</Text>
        <Row label="Level" value={formatPercent(batteryLevel)} />
        <Row label="State" value={powerState.batteryState ?? 'unknown'} />
        <Row label="Low Power Mode" value={powerState.lowPowerMode ? 'Yes' : 'No'} />
        {lowBattery !== null && (
          <View style={styles.warning}>
            <Text style={styles.warningText}>⚠️ Low Battery!</Text>
          </View>
        )}
      </View>

      {/* Audio Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎧 Audio Output</Text>
        <Row label="Any Headphones" value={headphones ? 'Connected' : 'Disconnected'} />
        <Row label="Wired" value={wiredHeadphones ? 'Yes' : 'No'} />
        <Row label="Bluetooth" value={bluetoothHeadphones ? 'Yes' : 'No'} />
      </View>

      {/* Display Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📱 Display</Text>
        <Row
          label="Brightness"
          value={brightness !== null
            ? formatPercent(brightness)
            : 'N/A'
          }
        />
      </View>
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function formatPercent(value: number | null): string {
  if (value === null) return 'Loading or unavailable';
  return `${Math.round(value * 100)}%`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  label: {
    fontWeight: '500',
  },
  value: {
    color: '#666',
  },
  warning: {
    backgroundColor: '#fff3cd',
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  warningText: {
    color: '#856404',
  },
});
```

## 문제 해결 {#troubleshooting}

### 훅이 계속 null을 반환하는 경우 {#hook-returns-null-indefinitely}

먼저 값이 있어야 하는 상황인지 확인하세요. `useBatteryLevelIsLow()`는 배터리가 부족하지 않은 동안 계속 `null`이고, `useBrightness()`는 Android에서 항상 `null`입니다.

`useBatteryLevel()`이 계속 `null`이라면 잔량을 직접 읽어 보세요.

```tsx
import { DeviceInfoModule } from '@nitro-device-info/react-native';

console.log('Battery level:', DeviceInfoModule.getBatteryLevel());
```

- **`undefined`가 나올 때**: 기기가 배터리 잔량을 알려 주지 않는 것입니다. tvOS와 Battery Status API가 없는 브라우저에서는 항상 이렇습니다.
- **오류가 날 때**: 실행 중인 앱에 네이티브 모듈이 없는 것입니다. Metro를 재시작해도 네이티브 코드는 추가되지 않으니 네이티브 앱을 다시 빌드해서 설치하세요. 훅은 이 오류를 콘솔에 출력하고 처음 값을 그대로 유지합니다.

### 기기 상태가 바뀌어도 화면이 갱신되지 않는 경우 {#updates-not-received}

앱이 포그라운드에 있는지 확인하세요. 변화를 언제 알릴지는 운영체제가 정하므로 조금 기다려야 할 수도 있습니다.

### 밝기가 null인 경우 {#brightness-returns--1}

Android에서는 정상입니다. 밝기 변화는 iOS에서만 확인할 수 있습니다.

## 관련 문서 {#see-also}

- [훅 API 레퍼런스](/ko/api/hooks): 모든 훅의 시그니처와 타입
- [옮기기 안내](/ko/api/migration): `react-native-device-info`에서 옮기는 방법
- [기본 사용 예제](/ko/examples/basic-usage): 훅 없이 값을 읽는 방법
