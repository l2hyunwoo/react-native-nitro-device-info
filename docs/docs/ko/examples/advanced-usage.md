---
translationOf: examples/advanced-usage.md
sourceCommit: 3d53f125a194764ed27ccee3131d5dbc8abaf0ec
---

# 고급 사용 예제 {#advanced-usage-examples}

`@nitro-device-info/react-native`의 고급 패턴과 활용 방법입니다.

## 플랫폼별 코드 {#platform-specific-code}

### 플랫폼에 따른 조건 분기 {#conditional-logic-based-on-platform}

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from '@nitro-device-info/react-native';

function getDeviceDetails() {
  if (Platform.OS === 'ios') {
    return {
      hasNotch: DeviceInfoModule.getHasNotch(),
      hasDynamicIsland: DeviceInfoModule.getHasDynamicIsland(),
      isDisplayZoomed: DeviceInfoModule.isDisplayZoomed,
      brightness: DeviceInfoModule.getBrightness(),
    };
  } else {
    return {
      apiLevel: DeviceInfoModule.apiLevel,
      securityPatch: DeviceInfoModule.securityPatch,
      hasGms: DeviceInfoModule.getHasGms(),
      hasHms: DeviceInfoModule.getHasHms(),
    };
  }
}
```

### Android 전용 기능 {#android-specific-features}

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from '@nitro-device-info/react-native';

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

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from '@nitro-device-info/react-native';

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

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

class DeviceInfoCache {
  private static cache: Map<string, any> = new Map();

  // Cache User-Agent (slow on iOS first call)
  static async getUserAgent(): Promise<string | undefined> {
    if (this.cache.has('userAgent')) {
      return this.cache.get('userAgent');
    }

    const userAgent = await DeviceInfoModule.getUserAgent();
    this.cache.set('userAgent', userAgent);
    return userAgent;
  }

  // Cache IP address with TTL
  static async getIpAddress(ttlMs: number = 60000): Promise<string | undefined> {
    const now = Date.now();
    const cached = this.cache.get('ipAddress');

    if (cached && (now - cached.timestamp) < ttlMs) {
      return cached.value;
    }

    const ipAddress = await DeviceInfoModule.getIpAddress();
    this.cache.set('ipAddress', { value: ipAddress, timestamp: now });
    return ipAddress;
  }

  // Use synchronous cached values when available
  static getIpAddressSync(): string | undefined {
    return DeviceInfoModule.getIpAddressSync();
  }

  static getCarrierSync(): string | undefined {
    return DeviceInfoModule.getCarrierSync();
  }
}
```

### 비동기 호출 묶기 {#batch-async-calls}

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

async function fetchAllNetworkInfo() {
  // Fetch multiple async values in parallel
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

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

// These variants return cached values. A refresh queries the OS.
function getCachedNetworkInfo() {
  return {
    // 5-second cache
    ipAddress: DeviceInfoModule.getIpAddressSync(),
    macAddress: DeviceInfoModule.getMacAddressSync(),
    carrier: DeviceInfoModule.getCarrierSync(),

    // Cached install times
    firstInstallTime: DeviceInfoModule.firstInstallTimeSync,
    lastUpdateTime: DeviceInfoModule.lastUpdateTimeSync,

    // Cached connectivity
    isLocationEnabled: DeviceInfoModule.getIsLocationEnabled(),
    isHeadphonesConnected: DeviceInfoModule.getIsHeadphonesConnected(),
  };
}
```

## React 훅 {#react-hooks}

### 내장 훅(권장) {#built-in-hooks-recommended}

일반적인 상태 관찰에는 내장 React 훅을 권장합니다.

```typescript
import {
  useBatteryLevel,
  useBatteryLevelIsLow,
  usePowerState,
  useIsHeadphonesConnected,
  useIsWiredHeadphonesConnected,
  useIsBluetoothHeadphonesConnected,
  useBrightness,
} from '@nitro-device-info/react-native';

function DeviceMonitor() {
  // Battery monitoring
  const batteryLevel = useBatteryLevel();         // 0.0 - 1.0
  const lowBattery = useBatteryLevelIsLow();      // null or level when low
  const powerState = usePowerState();             // { batteryLevel, batteryState, lowPowerMode }

  // Audio monitoring
  const headphones = useIsHeadphonesConnected();  // boolean
  const wired = useIsWiredHeadphonesConnected();  // boolean
  const bluetooth = useIsBluetoothHeadphonesConnected(); // boolean

  // Display monitoring (iOS only)
  const brightness = useBrightness();             // 0.0 - 1.0 on iOS, null on Android

  return (
    <View>
      <Text>Battery: {batteryLevel !== null ? `${Math.round(batteryLevel * 100)}%` : 'Loading...'}</Text>
      <Text>Charging: {powerState.batteryState === 'charging' ? 'Yes' : 'No'}</Text>
      <Text>Headphones: {headphones ? 'Connected' : 'Disconnected'}</Text>
      {lowBattery !== null && <Text>⚠️ Low Battery Warning!</Text>}
    </View>
  );
}
```

전체 문서는 [React 훅 가이드](/ko/guide/react-hooks)를 참고하세요.

### 커스텀 훅으로 기능 확장 {#custom-hooks-for-extended-functionality}

내장 훅에 없는 기능이 필요하면 커스텀 훅을 만들 수 있습니다.

#### 커스텀 기기 정보 훅 {#custom-device-info-hook}

```typescript
import { useEffect, useState } from 'react';
import { DeviceInfoModule } from '@nitro-device-info/react-native';

type DeviceInfo = {
  deviceId: string;
  brand: string;
  model: string;
  systemVersion: string;
  isTablet: boolean;
  batteryLevel?: number;
  ipAddress?: string;
};

export function useDeviceInfo(): DeviceInfo {
  const [ipAddress, setIpAddress] = useState<string | undefined>();

  // Synchronous values
  const deviceId = DeviceInfoModule.deviceId;
  const brand = DeviceInfoModule.brand;
  const model = DeviceInfoModule.model;
  const systemVersion = DeviceInfoModule.systemVersion;
  const isTablet = DeviceInfoModule.isTablet;
  const batteryLevel = DeviceInfoModule.getBatteryLevel();

  // Async values - fetch on mount
  useEffect(() => {
    DeviceInfoModule.getIpAddress()
      .then(setIpAddress)
      .catch(() => setIpAddress(undefined));
  }, []);

  return {
    deviceId,
    brand,
    model,
    systemVersion,
    isTablet,
    batteryLevel,
    ipAddress,
  };
}

// Usage
function MyComponent() {
  const deviceInfo = useDeviceInfo();

  return (
    <Text>Running on {deviceInfo.brand} {deviceInfo.model}</Text>
  );
}
```

#### 커스텀 배터리 관찰 훅 {#custom-battery-monitoring-hook}

직접 만든 로직이 필요하면 네이티브 이벤트 리스너를 구독하세요.

```typescript
import { useEffect, useState } from 'react';
import { DeviceInfoModule } from '@nitro-device-info/react-native';
import type { PowerState } from '@nitro-device-info/react-native';

// Custom hook that also logs each change
export function useBatteryMonitor() {
  const [powerState, setPowerState] = useState<PowerState>(
    DeviceInfoModule.getPowerState()
  );

  useEffect(() => {
    const unsubscribe = DeviceInfoModule.addPowerStateListener((state) => {
      console.log('Power state changed', state);
      setPowerState(state);
    });
    setPowerState(DeviceInfoModule.getPowerState());

    return unsubscribe;
  }, []);

  return powerState;
}

// Usage
function BatteryMonitor() {
  const powerState = useBatteryMonitor();

  return (
    <View>
      <Text>Battery: {powerState.batteryLevel === undefined ? 'Unavailable' : `${(powerState.batteryLevel * 100).toFixed(0)}%`}</Text>
      <Text>Status: {powerState.batteryState}</Text>
      {powerState.lowPowerMode && <Text>Low Power Mode Active</Text>}
    </View>
  );
}
```

#### 메모리 관찰 훅 {#memory-monitoring-hook}

```typescript
import { useEffect, useState } from 'react';
import { DeviceInfoModule } from '@nitro-device-info/react-native';

type MemoryInfo = {
  totalMemory: number;
  usedMemory?: number;
  usedPercentage?: number;
};

export function useMemoryMonitor(intervalMs: number = 1000): MemoryInfo {
  const [memoryInfo, setMemoryInfo] = useState<MemoryInfo>(() => {
    const total = DeviceInfoModule.totalMemory;
    const used = DeviceInfoModule.getUsedMemory();
    return {
      totalMemory: total,
      usedMemory: used,
      usedPercentage: used === undefined ? undefined : (used / total) * 100,
    };
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const total = DeviceInfoModule.totalMemory;
      const used = DeviceInfoModule.getUsedMemory();
      setMemoryInfo({
        totalMemory: total,
        usedMemory: used,
        usedPercentage: used === undefined ? undefined : (used / total) * 100,
      });
    }, intervalMs);

    return () => clearInterval(interval);
  }, [intervalMs]);

  return memoryInfo;
}

// Usage
function MemoryMonitor() {
  const memory = useMemoryMonitor(1000); // Update every second

  return (
    <View>
      <Text>Used: {((memory.usedMemory ?? 0) / 1024 / 1024).toFixed(0)} MB</Text>
      <Text>Total: {(memory.totalMemory / 1024 / 1024).toFixed(0)} MB</Text>
      <Text>Usage: {memory.usedPercentage?.toFixed(1) ?? '-'}%</Text>
    </View>
  );
}
```

## 기기에 맞춘 UI {#adaptive-ui-based-on-device}

### 반응형 레이아웃 {#responsive-layout}

```typescript
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { DeviceInfoModule } from '@nitro-device-info/react-native';

function AdaptiveLayout({ children }: { children: React.ReactNode }) {
  const isTablet = DeviceInfoModule.isTablet;
  const hasNotch = DeviceInfoModule.getHasNotch();

  return (
    <View style={[
      styles.container,
      isTablet && styles.tabletContainer,
      hasNotch && styles.notchContainer,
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
  notchContainer: {
    paddingTop: 44, // Extra padding for notch
  },
});
```

### 기능 감지 UI {#feature-detection-ui}

```typescript
import React from 'react';
import { View, Text } from 'react-native';
import { DeviceInfoModule } from '@nitro-device-info/react-native';

function FeatureAwareUI() {
  const hasNotch = DeviceInfoModule.getHasNotch();
  const hasDynamicIsland = DeviceInfoModule.getHasDynamicIsland();
  const hasCamera = DeviceInfoModule.isCameraPresent;

  return (
    <View>
      {hasDynamicIsland && (
        <Text>🏝️ Dynamic Island Detected</Text>
      )}
      {hasNotch && !hasDynamicIsland && (
        <Text>📱 Notch Detected</Text>
      )}
      {!hasCamera && (
        <Text>⚠️ No Camera Available</Text>
      )}
    </View>
  );
}
```

## 오류 처리 {#error-handling}

### 비동기 오류 처리 {#graceful-async-error-handling}

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

async function getDeviceInfoSafely() {
  const deviceInfo = {
    // Sync values - always available
    deviceId: DeviceInfoModule.deviceId,
    brand: DeviceInfoModule.brand,
    model: DeviceInfoModule.model,

    // Async values - may fail
    ipAddress: 'Unknown',
    carrier: 'Unknown',
    deviceToken: null as string | null,
  };

  // Try to get IP address
  try {
    deviceInfo.ipAddress = (await DeviceInfoModule.getIpAddress()) ?? 'Unknown';
  } catch (error) {
    console.warn('Failed to get IP address:', error);
  }

  // Try to get carrier
  try {
    deviceInfo.carrier = (await DeviceInfoModule.getCarrier()) ?? 'Unknown';
  } catch (error) {
    console.warn('Failed to get carrier:', error);
  }

  // Try to get device token (iOS only, may fail)
  try {
    deviceInfo.deviceToken = await DeviceInfoModule.getDeviceToken();
  } catch (error) {
    console.log('DeviceCheck not available:', error);
  }

  return deviceInfo;
}
```

### TypeScript 타입 가드 {#typescript-type-guards}

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';
import type { BatteryState } from '@nitro-device-info/react-native';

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
    default:
      // TypeScript ensures exhaustive checking
      const _exhaustive: never = state;
      return 'Unknown';
  }
}

function checkBattery() {
  const powerState = DeviceInfoModule.getPowerState();
  const message = getBatteryStatusMessage(powerState.batteryState);
  console.log(message);
}
```

## 고급 Android 기능 {#advanced-android-features}

### 시스템 기능 확인 {#check-system-features}

```typescript
import { Platform } from 'react-native';
import { DeviceInfoModule } from '@nitro-device-info/react-native';

function getAndroidCapabilities() {
  if (Platform.OS !== 'android') {
    return {};
  }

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

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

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

```typescript
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Platform } from 'react-native';
import { DeviceInfoModule } from '@nitro-device-info/react-native';
import type { PowerState } from '@nitro-device-info/react-native';

export default function AdvancedDeviceInfo() {
  const [asyncData, setAsyncData] = useState({
    ipAddress: 'Loading...',
    carrier: 'Loading...',
  });

  const [powerState, setPowerState] = useState<PowerState>(
    DeviceInfoModule.getPowerState()
  );

  // Fetch async data on mount
  useEffect(() => {
    Promise.all([
      DeviceInfoModule.getIpAddress(),
      DeviceInfoModule.getCarrier(),
    ])
      .then(([ip, carrier]) => {
        setAsyncData({
          ipAddress: ip ?? 'Unavailable',
          carrier: carrier ?? 'Unavailable',
        });
      })
      .catch(error => {
        console.error('Failed to fetch async data:', error);
      });
  }, []);

  // Monitor battery every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPowerState(DeviceInfoModule.getPowerState());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Sync device info
  const deviceId = DeviceInfoModule.deviceId;
  const brand = DeviceInfoModule.brand;
  const model = DeviceInfoModule.model;
  const isTablet = DeviceInfoModule.isTablet;
  const totalMemory = DeviceInfoModule.totalMemory;
  const usedMemory = DeviceInfoModule.getUsedMemory();

  // Platform-specific info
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
        <Info label="Brand" value={brand} />
        <Info label="Model" value={model} />
        <Info label="Device ID" value={deviceId} />
        <Info label="Type" value={isTablet ? 'Tablet' : 'Phone'} />
      </Section>

      <Section title="Power">
        <Info
          label="Battery"
          value={powerState.batteryLevel === undefined ? 'Unavailable' : `${(powerState.batteryLevel * 100).toFixed(0)}%`}
        />
        <Info label="Status" value={powerState.batteryState} />
        {powerState.lowPowerMode && (
          <Info label="Low Power Mode" value="Active" />
        )}
      </Section>

      <Section title="Memory">
        <Info
          label="Total RAM"
          value={`${(totalMemory / 1024 / 1024 / 1024).toFixed(1)} GB`}
        />
        <Info
          label="Used"
          value={`${((usedMemory ?? 0) / 1024 / 1024).toFixed(0)} MB`}
        />
      </Section>

      <Section title="Network">
        <Info label="IP Address" value={asyncData.ipAddress} />
        <Info label="Carrier" value={asyncData.carrier} />
      </Section>

      <Section title={`${Platform.OS} Specific`}>
        {Object.entries(platformInfo).map(([key, value]) => (
          <Info key={key} label={key} value={String(value)} />
        ))}
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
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

- [React 훅](/ko/guide/react-hooks): 상태 변화 관찰
- [API 레퍼런스](/ko/api/device-info): 사용 가능한 전체 메서드
- [타입 정의](/ko/api/types): TypeScript 타입
- [마이그레이션 가이드](/ko/api/migration): 다른 라이브러리에서 전환
