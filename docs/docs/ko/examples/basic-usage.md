---
description: "기기, 배터리, 저장 공간, 앱, 네트워크 값을 읽는 짧은 React Native 예제입니다."
translationOf: examples/basic-usage.md
sourceCommit: 3d53f125a194764ed27ccee3131d5dbc8abaf0ec
---

# 기본 사용 예제 {#basic-usage-examples}

기기, 배터리, 저장 공간, 앱, 네트워크 정보를 읽는 코드를 복사해서 쓸 수 있습니다.

## 시작하기 {#getting-started}

모든 예제가 다음 모듈을 import합니다. 먼저 [라이브러리를 설치](/ko/guide/getting-started)하고 앱을 다시 빌드하세요.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

## 간단한 기기 정보 {#simple-device-information}

### 기기 속성 읽기 {#accessing-device-properties}

속성을 읽으면 값이 바로 나옵니다. `await`는 필요 없습니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function showDeviceInfo() {
  console.log('Device ID:', DeviceInfoModule.deviceId);
  console.log('Brand:', DeviceInfoModule.brand);
  console.log('Model:', DeviceInfoModule.model);
  console.log('OS:', DeviceInfoModule.systemName);
  console.log('OS Version:', DeviceInfoModule.systemVersion);
}

showDeviceInfo();
// Output on an iPhone 13 Pro:
// Device ID: iPhone14,2
// Brand: Apple
// Model: iPhone 13 Pro
// OS: iOS
// OS Version: 18.0
```

Android에서 `model`은 `"panther"` 같은 기기의 코드 이름이고, `deviceId`가 `"Pixel 7"` 같은 제품 이름입니다.

### 기본 React 컴포넌트 {#basic-react-component}

앱이 실행되는 동안 바뀌지 않는 값이므로 컴포넌트에서 바로 읽어도 됩니다.

```tsx
import { StyleSheet, Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export default function DeviceInfoCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Device Information</Text>
      <Text>Brand: {DeviceInfoModule.brand}</Text>
      <Text>Model: {DeviceInfoModule.model}</Text>
      <Text>Device ID: {DeviceInfoModule.deviceId}</Text>
      <Text>OS: {DeviceInfoModule.systemName} {DeviceInfoModule.systemVersion}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
});
```

## 기기 기능 {#device-capabilities}

### 기기 유형 확인 {#check-device-type}

`isTablet`은 앱 창의 크기가 아니라 기기의 종류를 알려 줍니다. 레이아웃을 정할 때는 React Native의 `useWindowDimensions()`로 창 크기를 읽으세요.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getDeviceCategory(): string {
  return DeviceInfoModule.isTablet ? 'Tablet' : 'Not a tablet';
}

console.log(getDeviceCategory());
```

### 특정 기능 확인 {#check-for-specific-features}

노치와 Dynamic Island는 iPhone에서만 찾을 수 있습니다. Android에서 `getHasNotch()`와 `getHasDynamicIsland()`는 둘 다 항상 `false`입니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

if (DeviceInfoModule.getHasNotch()) {
  console.log('iPhone with a notch');
}

if (DeviceInfoModule.getHasDynamicIsland()) {
  console.log('iPhone with a Dynamic Island');
}

if (DeviceInfoModule.isCameraPresent) {
  console.log('Camera is available');
}

if (DeviceInfoModule.isEmulator) {
  console.log('Running in a simulator or emulator');
}
```

## 배터리 정보 {#battery-information}

이 예제들은 배터리 정보를 한 번만 읽습니다. 화면이 열려 있는 동안 값을 갱신하려면 [배터리 훅](/ko/guide/react-hooks#battery-monitoring)을 사용하세요.

### 간단한 배터리 표시 {#simple-battery-display}

잔량은 `0`에서 `1` 사이의 비율이며, 읽을 수 없으면 `-1`입니다.

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export default function BatteryIndicator() {
  const batteryLevel = DeviceInfoModule.getBatteryLevel();
  const isCharging = DeviceInfoModule.getIsBatteryCharging();

  const batteryText = batteryLevel < 0
    ? 'Unavailable'
    : `${(batteryLevel * 100).toFixed(0)}%`;

  return (
    <View>
      <Text>Battery: {batteryText}</Text>
      {isCharging && <Text>⚡ Charging</Text>}
    </View>
  );
}
```

`getIsBatteryCharging()`은 배터리가 가득 찬 채로 전원에 연결되어 있을 때도 `true`입니다.

### 배터리 잔량 경고 {#battery-level-warning}

`-1`도 `0.2`보다 작으므로 잔량을 읽었는지부터 확인하세요. 여기에 쓴 기준은 예시입니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function checkBatteryStatus() {
  const batteryLevel = DeviceInfoModule.getBatteryLevel();

  if (batteryLevel < 0) {
    return 'unavailable';
  }
  if (batteryLevel < 0.2) {
    return 'low';
  }
  if (batteryLevel < 0.5) {
    return 'moderate';
  }
  return 'good';
}

console.log('Battery:', checkBatteryStatus());
```

### 전체 전원 상태 {#complete-power-state}

`getPowerState()`는 잔량, 충전 상태, 저전력 모드를 한 번에 돌려줍니다. Android에서는 절전 모드가 저전력 모드에 해당합니다.

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { PowerState } from 'react-native-nitro-device-info';

export default function PowerStateDisplay() {
  const powerState: PowerState = DeviceInfoModule.getPowerState();

  const batteryText = powerState.batteryLevel < 0
    ? 'Unavailable'
    : `${(powerState.batteryLevel * 100).toFixed(0)}%`;

  return (
    <View>
      <Text>Battery: {batteryText}</Text>
      <Text>Status: {powerState.batteryState}</Text>
      {powerState.lowPowerMode && <Text>🔋 Low Power Mode</Text>}
    </View>
  );
}
```

## 시스템 리소스 {#system-resources}

메모리와 저장 공간의 단위는 바이트입니다. 읽을 수 없으면 `-1`이 오고, iOS에서는 `0`이 오는 값도 있습니다. 예제에서는 이런 값을 읽을 수 없는 값으로 표시합니다. Android에서 남은 저장 공간이 `0`이면 공간이 가득 찼다는 실제 값입니다.

### 메모리 사용량 표시 {#memory-usage-display}

`getUsedMemory()`는 기기 전체가 아니라 앱이 쓰는 메모리입니다.

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const MB = 1024 ** 2;
const GB = 1024 ** 3;

export default function MemoryInfo() {
  const totalMemory = DeviceInfoModule.totalMemory;
  const usedMemory = DeviceInfoModule.getUsedMemory();

  return (
    <View>
      <Text>
        Total RAM: {totalMemory > 0
          ? `${(totalMemory / GB).toFixed(1)} GB`
          : 'Unavailable'}
      </Text>
      <Text>
        App Memory Usage: {usedMemory > 0
          ? `${(usedMemory / MB).toFixed(0)} MB`
          : 'Unavailable'}
      </Text>
    </View>
  );
}
```

### 저장 공간 정보 {#storage-information}

```tsx
import { Platform, Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

// On Android, 0 bytes means that the disk is full. On iOS, it can mean that the value could not be read.
function formatGB(bytes: number): string {
  const known = Platform.OS === 'android' ? bytes >= 0 : bytes > 0;
  return known ? `${(bytes / 1024 ** 3).toFixed(1)} GB` : 'Unavailable';
}

export default function StorageInfo() {
  return (
    <View>
      <Text>Total Storage: {formatGB(DeviceInfoModule.totalDiskCapacity)}</Text>
      <Text>Free Space: {formatGB(DeviceInfoModule.getFreeDiskStorage())}</Text>
    </View>
  );
}
```

iOS에서 디스크 공간은 Apple이 허용한 용도로만 쓸 수 있습니다. [개인정보 보호 매니페스트 절](/ko/guide/getting-started#ios-privacy-manifest)을 확인하세요.

## 앱 정보 {#application-information}

### 앱 버전 표시 {#app-version-display}

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export default function AppVersionInfo() {
  return (
    <View>
      <Text>{DeviceInfoModule.applicationName}</Text>
      <Text>Version: {DeviceInfoModule.version}</Text>
      <Text>Build: {DeviceInfoModule.buildNumber}</Text>
      <Text>Bundle ID: {DeviceInfoModule.bundleId}</Text>
    </View>
  );
}
```

### 읽기 쉬운 버전 문자열 {#readable-version-string}

`readableVersion`은 버전과 빌드 번호를 이어 붙인 값입니다. 설정 화면에 버전을 보여 줄 때 쓸 수 있습니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const version = DeviceInfoModule.readableVersion;
console.log(`App version: ${version}`); // "1.2.3.42"
```

## 네트워크 정보(비동기) {#network-information-async}

이 메서드들은 Promise를 반환합니다. IP 주소나 통신사 이름이 없어도 Promise는 거부되지 않습니다. iOS에서는 `"unknown"`, Android에서는 `""`가 오므로 받은 값을 직접 확인하세요.

### IP 주소 읽기 {#get-ip-address}

```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export default function NetworkInfo() {
  const [ipAddress, setIpAddress] = useState('Loading...');

  useEffect(() => {
    DeviceInfoModule.getIpAddress()
      .then((ip) => setIpAddress(ip && ip !== 'unknown' ? ip : 'Unavailable'))
      .catch(() => setIpAddress('Unavailable'));
  }, []);

  return <Text>IP Address: {ipAddress}</Text>;
}
```

### 통신사 정보 읽기 {#get-carrier-information}

iOS는 통신사 이름 대신 `"--"`를 주기도 하니 이 값도 없는 것으로 처리하세요.

```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const MISSING = ['', 'unknown', '--'];

export default function CarrierInfo() {
  const [carrier, setCarrier] = useState('Loading...');

  useEffect(() => {
    DeviceInfoModule.getCarrier()
      .then((name) => setCarrier(MISSING.includes(name) ? 'Unavailable' : name))
      .catch(() => setCarrier('Unavailable'));
  }, []);

  return <Text>Carrier: {carrier}</Text>;
}
```

### 여러 비동기 호출 {#multiple-async-calls}

호출을 하나씩 기다리지 않고 함께 시작하려면 `Promise.all`을 사용하세요.

```tsx
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

type NetworkState = {
  ipAddress: string;
  carrier: string;
  locationEnabled: boolean;
};

function orUnavailable(value: string): string {
  return ['', 'unknown', '--'].includes(value) ? 'Unavailable' : value;
}

export default function CompleteNetworkInfo() {
  const [networkState, setNetworkState] = useState<NetworkState | null>(null);

  useEffect(() => {
    Promise.all([
      DeviceInfoModule.getIpAddress(),
      DeviceInfoModule.getCarrier(),
      DeviceInfoModule.isLocationEnabled(),
    ])
      .then(([ipAddress, carrier, locationEnabled]) => {
        setNetworkState({
          ipAddress: orUnavailable(ipAddress),
          carrier: orUnavailable(carrier),
          locationEnabled,
        });
      })
      .catch((error) => {
        console.error('Failed to fetch network info:', error);
      });
  }, []);

  if (networkState === null) {
    return <Text>Loading...</Text>;
  }

  return (
    <View>
      <Text>IP: {networkState.ipAddress}</Text>
      <Text>Carrier: {networkState.carrier}</Text>
      <Text>Location: {networkState.locationEnabled ? 'Enabled' : 'Disabled'}</Text>
    </View>
  );
}
```

## 전체 예제 앱 {#complete-example-app}

기기와 저장 공간 정보는 바로 보여 주고, 배터리는 훅으로 갱신하고, IP 주소는 화면이 열린 뒤에 불러오는 예제입니다.

```tsx
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DeviceInfoModule, useBatteryLevel } from 'react-native-nitro-device-info';

// On Android, 0 bytes means that the disk is full. On iOS, it can mean that the value could not be read.
function formatGB(bytes: number): string {
  const known = Platform.OS === 'android' ? bytes >= 0 : bytes > 0;
  return known ? `${(bytes / 1024 ** 3).toFixed(1)} GB` : 'Unavailable';
}

export default function DeviceInfoScreen() {
  const [ipAddress, setIpAddress] = useState('Loading...');
  const batteryLevel = useBatteryLevel();

  useEffect(() => {
    DeviceInfoModule.getIpAddress()
      .then((ip) => setIpAddress(ip && ip !== 'unknown' ? ip : 'Unavailable'))
      .catch(() => setIpAddress('Unavailable'));
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Device Information</Text>
        <Text>Brand: {DeviceInfoModule.brand}</Text>
        <Text>Model: {DeviceInfoModule.model}</Text>
        <Text>Device ID: {DeviceInfoModule.deviceId}</Text>
        <Text>OS Version: {DeviceInfoModule.systemVersion}</Text>
        <Text>Tablet: {DeviceInfoModule.isTablet ? 'Yes' : 'No'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Status</Text>
        <Text>
          Battery: {batteryLevel === null
            ? 'Loading or unavailable'
            : `${(batteryLevel * 100).toFixed(0)}%`}
        </Text>
        <Text>RAM: {formatGB(DeviceInfoModule.totalMemory)}</Text>
        <Text>Free Storage: {formatGB(DeviceInfoModule.getFreeDiskStorage())}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Network</Text>
        <Text>IP Address: {ipAddress}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
});
```

## 다음 단계 {#next-steps}

- [고급 사용법](/ko/examples/advanced-usage): 플랫폼마다 다른 값, 직접 만드는 훅, 오류 처리
- [React 훅](/ko/guide/react-hooks): 바뀌는 값을 화면에 반영하기
- [API 레퍼런스](/ko/api/device-info): 속성과 메서드 전체
- [타입 정의](/ko/api/types): TypeScript 타입
