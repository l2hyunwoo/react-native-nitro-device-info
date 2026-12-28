---
description: "플랫폼별 값, 캐시, 기기에 맞춘 화면, 오류 처리의 React Native 예제입니다."
translationOf: examples/advanced-usage.md
sourceCommit: 3d53f125a194764ed27ccee3131d5dbc8abaf0ec
---

# 고급 사용 예제 {#advanced-usage-examples}

플랫폼마다 다른 값을 다루고, 훅을 직접 만들고, 오류를 처리하는 코드를 모았습니다. 값을 읽기만 하면 된다면 [기본 사용법](/ko/examples/basic-usage)부터 보세요.

## 플랫폼별 코드 {#platform-specific-code}

### 플랫폼에 따른 조건 분기 {#conditional-logic-based-on-platform}

한 플랫폼에서만 실제 값을 돌려주는 API가 많습니다. 대체 값을 저장하거나 보여 주지 않도록 `Platform.OS`를 먼저 확인하세요.

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getDeviceDetails() {
  if (Platform.OS === 'ios') {
    return {
      hasNotch: DeviceInfoModule.getHasNotch(),
      hasDynamicIsland: DeviceInfoModule.getHasDynamicIsland(),
      isDisplayZoomed: DeviceInfoModule.isDisplayZoomed,
      brightness: DeviceInfoModule.getBrightness(),
    };
  }
  return {
    apiLevel: DeviceInfoModule.apiLevel,
    securityPatch: DeviceInfoModule.securityPatch,
    hasGms: DeviceInfoModule.getHasGms(),
    hasHms: DeviceInfoModule.getHasHms(),
  };
}
```

### Android 전용 기능 {#android-specific-features}

앱에 [`play-services-base`](/ko/api/platform-specific#gethasgms-boolean)가 없으면 Google Play Services가 있는 기기에서도 `getHasGms()`가 `false`를 반환합니다.

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getAndroidDetails() {
  if (Platform.OS !== 'android') {
    return null;
  }

  return {
    // API Level
    apiLevel: DeviceInfoModule.apiLevel,

    // Build Information
    androidId: DeviceInfoModule.androidId,
    securityPatch: DeviceInfoModule.securityPatch,
    fingerprint: DeviceInfoModule.fingerprint,

    // ABIs (CPU architectures)
    supportedAbis: DeviceInfoModule.supportedAbis,
    supported32BitAbis: DeviceInfoModule.supported32BitAbis,
    supported64BitAbis: DeviceInfoModule.supported64BitAbis,

    // Mobile Services
    hasGooglePlayServices: DeviceInfoModule.getHasGms(),
    hasHuaweiMobileServices: DeviceInfoModule.getHasHms(),

    // Device State
    isAirplaneMode: DeviceInfoModule.getIsAirplaneMode(),
    isLowRamDevice: DeviceInfoModule.isLowRamDevice,

    // System Features
    hasNfc: DeviceInfoModule.hasSystemFeature('android.hardware.nfc'),
    hasBluetooth: DeviceInfoModule.hasSystemFeature('android.hardware.bluetooth'),

    // All Available Features
    availableFeatures: DeviceInfoModule.systemAvailableFeatures,
  };
}
```

### iOS 전용 기능 {#ios-specific-features}

`getDeviceToken()`은 토큰을 받지 못하면 Promise가 거부되므로 그 경우를 처리해야 합니다.

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

async function getIOSDetails() {
  if (Platform.OS !== 'ios') {
    return null;
  }

  return {
    // Display Features
    hasNotch: DeviceInfoModule.getHasNotch(),
    hasDynamicIsland: DeviceInfoModule.getHasDynamicIsland(),
    isDisplayZoomed: DeviceInfoModule.isDisplayZoomed,

    // Screen Brightness
    brightness: DeviceInfoModule.getBrightness(),

    // DeviceCheck Token (async, requires network)
    deviceToken: await DeviceInfoModule.getDeviceToken().catch(() => null),

    // Write the current IDFV to the local app-specific Keychain item
    syncedUniqueId: await DeviceInfoModule.syncUniqueId(),
  };
}
```

## 성능 최적화 {#performance-optimization}

### 비용이 큰 작업의 결과 캐시 {#caching-expensive-operations}

라이브러리도 일부 값을 짧게 보관합니다. 예를 들어 `getIpAddressSync()`와 `getCarrierSync()`는 읽은 값을 5초 동안 다시 씁니다. 더 오래 보관하려면 직접 저장하세요.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

let cached: { value: string; time: number } | undefined;

export async function getCachedIpAddress(ttlMs = 60_000): Promise<string> {
  if (cached && Date.now() - cached.time < ttlMs) {
    return cached.value;
  }

  const value = await DeviceInfoModule.getIpAddress();
  cached = { value, time: Date.now() };
  return value;
}
```

기기가 다른 네트워크에 연결되면 저장해 둔 주소가 맞지 않을 수 있습니다.

### 비동기 호출 묶기 {#batch-async-calls}

호출을 하나씩 기다리지 말고 함께 시작하세요.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

async function fetchAllNetworkInfo() {
  const [ipAddress, macAddress, carrier, locationEnabled, headphones] =
    await Promise.all([
      DeviceInfoModule.getIpAddress(),
      DeviceInfoModule.getMacAddress(),
      DeviceInfoModule.getCarrier(),
      DeviceInfoModule.isLocationEnabled(),
      DeviceInfoModule.isHeadphonesConnected(),
    ]);

  return {
    ipAddress,
    macAddress,
    carrier,
    locationEnabled,
    headphones,
  };
}
```

### 동기 API 사용 {#use-synchronous-variants}

Promise 메서드 가운데 일부는 동기 버전도 있습니다. `await`가 필요 없는 대신 호출한 스레드가 결과를 기다립니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getNetworkInfoSync() {
  return {
    // Reused for 5 seconds
    ipAddress: DeviceInfoModule.getIpAddressSync(),
    carrier: DeviceInfoModule.getCarrierSync(),

    // Install times
    firstInstallTime: DeviceInfoModule.firstInstallTimeSync,
    lastUpdateTime: DeviceInfoModule.lastUpdateTimeSync, // -1 on iOS

    // Read from the system on each call
    isLocationEnabled: DeviceInfoModule.getIsLocationEnabled(),
    isHeadphonesConnected: DeviceInfoModule.getIsHeadphonesConnected(),
  };
}
```

## React 훅 {#react-hooks}

### 내장 훅(권장) {#built-in-hooks-recommended}

훅을 직접 만들기 전에 내장 훅을 먼저 사용하세요. 네이티브 이벤트를 받아 값을 갱신하고 리스너도 알아서 제거합니다.

```tsx
import { Text, View } from 'react-native';
import {
  useBatteryLevel,
  useBatteryLevelIsLow,
  useBrightness,
  useIsHeadphonesConnected,
  usePowerState,
} from 'react-native-nitro-device-info';

export function DeviceMonitor() {
  const batteryLevel = useBatteryLevel();        // 0.0 - 1.0, or null
  const lowBattery = useBatteryLevelIsLow();     // the level when low, otherwise null
  const powerState = usePowerState();            // { batteryLevel, batteryState, lowPowerMode }
  const headphones = useIsHeadphonesConnected(); // boolean
  const brightness = useBrightness();            // 0.0 - 1.0 on iOS, -1 on Android

  return (
    <View>
      <Text>
        Battery: {batteryLevel !== null
          ? `${Math.round(batteryLevel * 100)}%`
          : 'Loading or unavailable'}
      </Text>
      <Text>Charging: {powerState.batteryState === 'charging' ? 'Yes' : 'No'}</Text>
      <Text>Headphones: {headphones ? 'Connected' : 'Disconnected'}</Text>
      {brightness !== null && brightness >= 0 && (
        <Text>Brightness: {Math.round(brightness * 100)}%</Text>
      )}
      {lowBattery !== null && <Text>⚠️ Low Battery Warning!</Text>}
    </View>
  );
}
```

모든 훅과 각각의 갱신 시점은 [React 훅 가이드](/ko/guide/react-hooks)에 있습니다.

### 커스텀 훅으로 기능 확장 {#custom-hooks-for-extended-functionality}

내장 훅으로 부족하면 직접 만드세요.

#### 커스텀 기기 정보 훅 {#custom-device-info-hook}

화면에 필요한 값을 객체 하나로 모으는 훅입니다. IP 주소는 불러오기 전까지 `undefined`입니다.

```tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { DeviceInfoModule, useBatteryLevel } from 'react-native-nitro-device-info';

type DeviceSummary = {
  brand: string;
  model: string;
  systemVersion: string;
  batteryLevel: number | null;
  ipAddress: string | undefined;
};

export function useDeviceSummary(): DeviceSummary {
  const [ipAddress, setIpAddress] = useState<string>();
  const batteryLevel = useBatteryLevel();

  useEffect(() => {
    DeviceInfoModule.getIpAddress()
      .then(setIpAddress)
      .catch(() => setIpAddress(undefined));
  }, []);

  return {
    brand: DeviceInfoModule.brand,
    model: DeviceInfoModule.model,
    systemVersion: DeviceInfoModule.systemVersion,
    batteryLevel,
    ipAddress,
  };
}

// Usage
export function DeviceLabel() {
  const device = useDeviceSummary();

  return <Text>Running on {device.brand} {device.model}</Text>;
}
```

#### 커스텀 배터리 관찰 훅 {#custom-battery-monitoring-hook}

값이 바뀔 때 로그를 남기는 등 다른 일도 해야 한다면 이벤트 리스너를 직접 구독하세요. effect에서 구독 해제 함수를 반환해야 리스너가 제거됩니다.

```tsx
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { PowerState } from 'react-native-nitro-device-info';

// Custom hook that also logs each change
export function useBatteryMonitor() {
  const [powerState, setPowerState] = useState<PowerState>(() =>
    DeviceInfoModule.getPowerState()
  );

  useEffect(() => {
    const unsubscribe = DeviceInfoModule.addPowerStateListener((state) => {
      console.log('Power state changed', state);
      setPowerState(state);
    });
    // Read again, because the state can change before the listener is added.
    setPowerState(DeviceInfoModule.getPowerState());

    return unsubscribe;
  }, []);

  return powerState;
}

// Usage
export function BatteryMonitor() {
  const { batteryLevel, batteryState, lowPowerMode } = useBatteryMonitor();

  return (
    <View>
      <Text>
        Battery: {batteryLevel < 0
          ? 'Unavailable'
          : `${(batteryLevel * 100).toFixed(0)}%`}
      </Text>
      <Text>Status: {batteryState}</Text>
      {lowPowerMode && <Text>Low Power Mode Active</Text>}
    </View>
  );
}
```

다른 이벤트는 [이벤트 리스너](/ko/api/events#event-listeners-10-apis)에 있습니다.

#### 메모리 관찰 훅 {#memory-monitoring-hook}

앱이 쓰는 메모리의 양을 알려 주는 이벤트가 없어서 이 훅은 타이머로 값을 읽습니다. 간격은 화면에 필요한 만큼만 짧게 정하세요.

```tsx
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function readMemory() {
  const total = DeviceInfoModule.totalMemory;
  const used = DeviceInfoModule.getUsedMemory();
  if (total <= 0 || used <= 0) {
    return null; // Not available on this platform
  }
  return { total, used, usedPercentage: (used / total) * 100 };
}

export function useMemoryMonitor(intervalMs = 1000) {
  const [memory, setMemory] = useState(readMemory);

  useEffect(() => {
    const interval = setInterval(() => setMemory(readMemory()), intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);

  return memory;
}

// Usage
export function MemoryMonitor() {
  const memory = useMemoryMonitor(1000); // Update every second

  if (memory === null) {
    return <Text>Memory: unavailable</Text>;
  }

  return (
    <View>
      <Text>Used: {(memory.used / 1024 / 1024).toFixed(0)} MB</Text>
      <Text>Total: {(memory.total / 1024 / 1024).toFixed(0)} MB</Text>
      <Text>Usage: {memory.usedPercentage.toFixed(1)}%</Text>
    </View>
  );
}
```

## 기기에 맞춘 UI {#adaptive-ui-based-on-device}

### 반응형 레이아웃 {#responsive-layout}

태블릿에서 여백을 더 넓게 쓰는 레이아웃입니다.

```tsx
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export function AdaptiveLayout({ children }: { children: ReactNode }) {
  return (
    <View style={[
      styles.container,
      DeviceInfoModule.isTablet && styles.tabletContainer,
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  tabletContainer: {
    padding: 32,
    maxWidth: 768,
    alignSelf: 'center',
  },
});
```

화면 분할처럼 창 크기가 바뀌는 경우에는 `isTablet` 대신 React Native의 `useWindowDimensions()`를 사용하세요.

노치 때문에 고정된 여백을 넣지 마세요. `getHasNotch()`는 iPhone의 노치만 찾고 크기는 알려 주지 않으므로, `react-native-safe-area-context` 같은 라이브러리의 안전 영역(safe area) 값을 쓰는 것이 맞습니다.

### 기능 감지 UI {#feature-detection-ui}

```tsx
import { Text, View } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

export function FeatureAwareUI() {
  return (
    <View>
      {DeviceInfoModule.getHasDynamicIsland() && (
        <Text>🏝️ Dynamic Island Detected</Text>
      )}
      {DeviceInfoModule.getHasNotch() && <Text>📱 Notch Detected</Text>}
      {!DeviceInfoModule.isCameraPresent && (
        <Text>⚠️ No Camera Available</Text>
      )}
    </View>
  );
}
```

Dynamic Island가 있는 iPhone에서 `getHasNotch()`는 `false`이므로 두 줄 가운데 하나만 나타납니다.

## 오류 처리 {#error-handling}

### 비동기 오류 처리 {#graceful-async-error-handling}

값이 없는 것과 오류는 다릅니다. `getIpAddress()`와 `getCarrier()`는 값이 없어도 Promise가 거부되지 않으니 결과를 확인하세요. 예제에서는 한 호출이 실패해도 나머지 값을 잃지 않도록 두 호출의 오류도 잡습니다. `getDeviceToken()`은 Android와 웹에서, 그리고 iOS에서 토큰을 받지 못했을 때 Promise가 거부되므로 오류를 잡아야 합니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function orNull(value: string): string | null {
  return ['', 'unknown', '--'].includes(value) ? null : value;
}

async function readDeviceToken(): Promise<string | null> {
  try {
    return await DeviceInfoModule.getDeviceToken();
  } catch (error) {
    console.log('DeviceCheck not available:', error);
    return null;
  }
}

async function getDeviceInfoSafely() {
  const [ipAddress, carrier, deviceToken] = await Promise.all([
    DeviceInfoModule.getIpAddress().then(orNull).catch(() => null),
    DeviceInfoModule.getCarrier().then(orNull).catch(() => null),
    readDeviceToken(),
  ]);

  return {
    brand: DeviceInfoModule.brand,
    model: DeviceInfoModule.model,
    ipAddress,
    carrier,
    deviceToken,
  };
}
```

### TypeScript 타입 가드 {#typescript-type-guards}

`BatteryState`는 네 문자열 가운데 하나입니다. `never`가 있는 줄 덕분에 빠뜨린 경우가 있으면 TypeScript가 오류를 냅니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';
import type { BatteryState } from 'react-native-nitro-device-info';

function getBatteryStatusMessage(state: BatteryState): string {
  switch (state) {
    case 'charging':
      return '⚡ Charging';
    case 'full':
      return '✅ Fully Charged';
    case 'unplugged':
      return '🔋 On Battery';
    case 'unknown':
      return '❓ Unknown';
    default: {
      const unhandled: never = state;
      return unhandled;
    }
  }
}

function checkBattery() {
  const powerState = DeviceInfoModule.getPowerState();
  console.log(getBatteryStatusMessage(powerState.batteryState));
}
```

## 고급 Android 기능 {#advanced-android-features}

### 시스템 기능 확인 {#check-system-features}

`hasSystemFeature()`에 Android 기능 이름을 넘깁니다. 다른 플랫폼에서는 `false`를 반환합니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getAndroidCapabilities() {
  return {
    hasNfc: DeviceInfoModule.hasSystemFeature('android.hardware.nfc'),
    hasBluetooth: DeviceInfoModule.hasSystemFeature('android.hardware.bluetooth'),
    hasWifi: DeviceInfoModule.hasSystemFeature('android.hardware.wifi'),
    hasCamera: DeviceInfoModule.hasSystemFeature('android.hardware.camera'),
    hasCameraFlash: DeviceInfoModule.hasSystemFeature('android.hardware.camera.flash'),
    hasFingerprint: DeviceInfoModule.hasSystemFeature('android.hardware.fingerprint'),
    hasGps: DeviceInfoModule.hasSystemFeature('android.hardware.location.gps'),
  };
}
```

### 위치 정보 provider 확인 {#location-providers}

목록에는 켜져 있는 provider만 들어 있습니다.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getLocationCapabilities() {
  const providers = DeviceInfoModule.getAvailableLocationProviders();

  return {
    hasGps: providers.includes('gps'),
    hasNetwork: providers.includes('network'),
    hasFused: providers.includes('fused'),
  };
}
```

## 전체 고급 예제 {#complete-advanced-example}

바로 읽는 값, 배터리 훅, 화면이 열린 뒤 불러오는 값, 플랫폼마다 다른 값을 한 화면에 모은 예제입니다. 메모리 값은 화면을 다시 렌더링할 때만 바뀝니다. 일정한 간격으로 갱신하려면 [커스텀 훅으로 기능 확장](#custom-hooks-for-extended-functionality)의 `useMemoryMonitor` 훅을 사용하세요.

```tsx
import { useEffect, useState, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DeviceInfoModule, usePowerState } from 'react-native-nitro-device-info';

const MB = 1024 ** 2;
const GB = 1024 ** 3;

function orUnavailable(value: string): string {
  return ['', 'unknown', '--'].includes(value) ? 'Unavailable' : value;
}

export default function AdvancedDeviceInfo() {
  const [network, setNetwork] = useState({
    ipAddress: 'Loading...',
    carrier: 'Loading...',
  });

  // Updates when the system reports a change
  const { batteryLevel, batteryState, lowPowerMode } = usePowerState();

  // Fetch async data on mount
  useEffect(() => {
    Promise.all([
      DeviceInfoModule.getIpAddress(),
      DeviceInfoModule.getCarrier(),
    ])
      .then(([ipAddress, carrier]) => {
        setNetwork({
          ipAddress: orUnavailable(ipAddress),
          carrier: orUnavailable(carrier),
        });
      })
      .catch((error) => {
        console.error('Failed to fetch async data:', error);
      });
  }, []);

  const totalMemory = DeviceInfoModule.totalMemory;
  const usedMemory = DeviceInfoModule.getUsedMemory();

  const platformInfo = Platform.OS === 'ios' ? {
    hasNotch: DeviceInfoModule.getHasNotch(),
    hasDynamicIsland: DeviceInfoModule.getHasDynamicIsland(),
    brightness: DeviceInfoModule.getBrightness(),
  } : {
    apiLevel: DeviceInfoModule.apiLevel,
    hasGms: DeviceInfoModule.getHasGms(),
    isAirplaneMode: DeviceInfoModule.getIsAirplaneMode(),
  };

  return (
    <ScrollView style={styles.container}>
      <Section title="Device">
        <Info label="Brand" value={DeviceInfoModule.brand} />
        <Info label="Model" value={DeviceInfoModule.model} />
        <Info label="Device ID" value={DeviceInfoModule.deviceId} />
        <Info label="Tablet" value={DeviceInfoModule.isTablet ? 'Yes' : 'No'} />
      </Section>

      <Section title="Power">
        <Info
          label="Battery"
          value={batteryLevel === undefined || batteryLevel < 0
            ? 'Loading or unavailable'
            : `${(batteryLevel * 100).toFixed(0)}%`}
        />
        <Info label="Status" value={batteryState ?? 'unknown'} />
        {lowPowerMode && <Info label="Low Power Mode" value="Active" />}
      </Section>

      <Section title="Memory">
        <Info
          label="Total RAM"
          value={totalMemory > 0
            ? `${(totalMemory / GB).toFixed(1)} GB`
            : 'Unavailable'}
        />
        <Info
          label="Used by this app"
          value={usedMemory > 0
            ? `${(usedMemory / MB).toFixed(0)} MB`
            : 'Unavailable'}
        />
      </Section>

      <Section title="Network">
        <Info label="IP Address" value={network.ipAddress} />
        <Info label="Carrier" value={network.carrier} />
      </Section>

      <Section title={`${Platform.OS} Specific`}>
        {Object.entries(platformInfo).map(([key, value]) => (
          <Info key={key} label={key} value={String(value)} />
        ))}
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}:</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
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
  row: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontWeight: '600',
    marginRight: 8,
  },
  value: {
    flex: 1,
  },
});
```

## 다음 단계 {#next-steps}

- [React 훅](/ko/guide/react-hooks): 바뀌는 값을 화면에 반영하기
- [API 레퍼런스](/ko/api/device-info): 속성과 메서드 전체
- [타입 정의](/ko/api/types): TypeScript 타입
- [옮기기 안내](/ko/api/migration): 다른 라이브러리에서 옮기는 방법
