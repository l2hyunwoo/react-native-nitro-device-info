---
description: "/compat 진입점과 codemod로 react-native-device-info에서 앱을 옮기고, 달라지는 값을 확인합니다."
translationOf: api/migration.md
sourceCommit: 311f650ce3195dc675349725f80b127f0123cdbf
---

# 마이그레이션 가이드 {#migration-guide}

`react-native-device-info`에서 `react-native-nitro-device-info`로 전환하는 방법입니다.

## 개요 {#overview}

`react-native-nitro-device-info`는 `react-native-device-info`(RNDI) 15.x와 같은 함수 이름, 시그니처, 기본 `DeviceInfo` 객체, 훅을 제공하는 **호환 계층**이 있습니다. `react-native-device-info` 대신 `react-native-nitro-device-info/compat`에서 import하면 **호출 코드는 유지할 수 있습니다**.

어디까지 바꿀지에 따라 호환 API와 네이티브 API 중 하나를 선택하세요.

| 경로 | 작업량 | 결과 |
| --- | --- | --- |
| **호환 API(권장)** | 명령 하나로 import 경로만 변경 | 호출 코드 유지. fallback 값과 플랫폼 차이는 확인해야 합니다. |
| **네이티브 API(선택)** | 호출 코드 수동 변경 | 속성을 직접 읽고 동기 getter 사용 |

호환 API부터 사용하세요. 필요하면 나중에 개별 호출을 네이티브 API로 옮길 수 있습니다. 두 API를 함께 사용할 수 있습니다.

## 호환 API로 마이그레이션하기(권장) {#drop-in-migration-recommended}

### 1. 설치 {#1-install}

```bash
# Install the new library + its peer dependency
npm install react-native-nitro-device-info react-native-nitro-modules
# (or: yarn add react-native-nitro-device-info react-native-nitro-modules)

# iOS
cd ios && pod install && cd ..
```

### 2. codemod 실행 {#2-run-the-codemod}

라이브러리에 포함된 codemod는 정적으로 import한 `react-native-device-info`를 `react-native-nitro-device-info/compat`으로 바꿉니다. **import 경로만 수정**하며 호출 코드는 바꾸지 않습니다.

```bash
npx react-native-nitro-device-info migrate
# or target a specific directory:
npx react-native-nitro-device-info migrate src
```

ES import(default, named, namespace), re-export, CommonJS `require()`를 바꿉니다.

```typescript
// Before
import DeviceInfo from 'react-native-device-info';
import { getModel, useBatteryLevel } from 'react-native-device-info';

// After (rewritten automatically — call sites unchanged)
import DeviceInfo from 'react-native-nitro-device-info/compat';
import { getModel, useBatteryLevel } from 'react-native-nitro-device-info/compat';
```

codemod는 `jest.mock('react-native-device-info')`와 동적 `import()`를 바꾸지 않으며 `node_modules`, `lib`, `build`, `dist` 폴더는 열지 않습니다. 이전 패키지를 제거하기 전에 직접 바꾸세요. 수동으로 작업한다면 프로젝트 전체에서 import 문자열 `'react-native-device-info'`를 `'react-native-nitro-device-info/compat'`으로 바꾸면 이 코드도 함께 바뀝니다. 작은따옴표와 큰따옴표를 모두 찾되 소스 파일에서만 바꾸고, `package.json`과 lockfile은 바꾸지 마세요.

### 3. 이전 의존성 제거 {#3-remove-the-old-dependency}

```bash
npm uninstall react-native-device-info
```

### 4. 문서의 주의 사항 확인 {#4-review-the-documented-caveats}

호환 계층은 **RNDI 15.x API**를 대상으로 합니다. 이 라이브러리에 네이티브 대응 기능이 없는 일부 API는 fallback 값을 반환합니다. 아래 [호환 계층 주의 사항](#compat-layer-caveats)을 확인하세요. 실제 값을 반환하지만 RNDI와 다른 API도 있습니다. [RNDI와 값이 다른 API](#values-that-differ-from-rndi)를 확인하세요.

codemod는 마지막에 값이 달라지는 호출을 보여 줍니다. 목록을 다시 보거나 옮기기 전에 확인하려면 다음을 실행하세요.

```bash
npx react-native-nitro-device-info check
```

`check`는 파일을 읽기만 합니다. `getUniqueId`, `getInstanceId`, `getAppSetId`, `getUserAgentSync`, `getInstallReferrerSync` 호출마다 파일, 줄, 고칠 방법을 출력합니다. 도구에서 쓰려면 `--json`을 붙이세요. 종료 코드는 오류가 있으면 1, 검사를 끝내지 못하면 2입니다. `info`는 모듈 전체를 다른 코드에 넘기는 곳입니다. 그 뒤의 호출은 검사가 볼 수 없습니다. `build`, `dist`, 심볼릭 링크는 열지 않습니다.

이 목록에는 [RNDI와 값이 다른 API](#values-that-differ-from-rndi)가 나오지 않으므로 그 호출도 직접 찾아 확인하세요. 함수 시그니처는 RNDI와 같으므로 `await`를 추가하거나 제거할 필요는 없습니다.

## 호환 계층 주의 사항 {#compat-layer-caveats}

호환 계층은 다음 예외를 포함해 RNDI 전체 API의 시그니처에 맞춥니다.

| API | 호환 계층 동작 | 이유 |
| --- | --- | --- |
| `getInstanceId()` / `getInstanceIdSync()` | `'unknown'` 반환 | RNDI에서 사용 중단 예정입니다(Firebase/GMS Instance ID 제거 예정). 네이티브 대응 기능이 없습니다. |
| `getAppSetId()` | `{ id: 'unknown', scope: -1 }` 반환 | 선택 의존성 Play Services App Set이 없을 때 RNDI가 반환하는 값과 같습니다. |
| `getUserAgentSync()` | `''` 반환 | 사용자 에이전트를 비동기로 계산합니다(iOS WebView). 실제 값은 비동기 `getUserAgent()`를 사용하세요. |
| `getInstallReferrerSync()` | `'unknown'` 반환 | 설치 리퍼러는 비동기로만 읽을 수 있습니다. `getInstallReferrer()`를 사용하세요. |

다른 API는 이 라이브러리의 네이티브 구현에 위임합니다. 플랫폼별 fallback 값을 반환하거나 RNDI와 다르게 동작할 수 있습니다. 일부 결과 형태는 자동 변환합니다. 예를 들어 비동기 오디오 기기 훅은 RNDI의 `{ loading, result }` 형태를 반환합니다.

### RNDI와 값이 다른 API {#values-that-differ-from-rndi}

다음 API는 실제 값을 반환하지만 RNDI가 반환하는 값과 다릅니다. 모든 차이가 아니라 주요한 차이만 적었으니, 앱에서 중요하게 쓰는 값은 직접 확인하세요.

| API | RNDI 15 | 호환 계층 |
| --- | --- | --- |
| `getStartupTime()` | 앱 프로세스가 시작한 시각 | 기기가 켜진 시각 |
| `hasNotch()` | 모델 목록으로 판단합니다. Dynamic Island가 있는 iPhone과 목록에 있는 Android 기기에서 `true` | Dynamic Island가 있는 iPhone과 모든 Android 기기에서 `false` |
| iOS의 `getInstallerPackageName()` | `AppStore`, `TestFlight`, `Other` | `com.apple.AppStore`, `com.apple.TestFlight`, `unknown`. App Store 영수증만 확인하므로 RNDI에서 `Other`인 빌드가 항상 `unknown`인 것은 아닙니다 |
| iOS의 `getAvailableLocationProviders()` | `locationServicesEnabled`, `significantLocationChangeMonitoringAvailable`, `headingAvailable`, `isRangingAvailable` | `{ gps: true, network: true }`처럼 사용할 수 있는 provider만 |
| Android의 `getAvailableLocationProviders()` | 꺼진 provider도 `false`로 포함 | 켜진 provider만 |
| `isBatteryCharging()` | 배터리가 완충되면 `false` | 전원에 연결된 채 완충되면 `true` |
| iOS의 `getFreeDiskStorage(storageType)` | `important`나 `opportunistic`을 넘기면 그 용도로 쓸 수 있는 용량 | 인자를 무시하고 남은 디스크 용량을 반환 |
| Android의 `getTotalDiskCapacity()`, `getFreeDiskStorage()` | 시스템 파티션과 데이터 파티션을 더한 값 | 데이터 파티션만 |
| Android의 `getTotalDiskCapacityOld()` | 시스템 파티션 | 데이터 파티션 |
| Android의 `getFreeDiskStorageOld()` | 공유(외부) 저장 공간 | 데이터 파티션 |
| iOS의 `getUsedMemory()` | 상주 메모리 크기(resident size) | Xcode 메모리 게이지와 같은 physical footprint |

이름이 `Sync`로 끝나는 함수도 똑같이 다릅니다.

### Android `getModel()`과 `getDeviceId()` {#android-model-values}

1.9.4보다 높은 버전의 호환 계층은 Android에서 RNDI와 같은 값을 반환합니다. 1.9.4까지는 다른 값을 반환했습니다. iOS 값은 바뀌지 않았습니다.

| 함수 | RNDI, 1.9.4보다 높은 버전 | 1.9.4까지 |
| --- | --- | --- |
| `getModel()` | `Build.MODEL`(`"Pixel 7"`) | `Build.DEVICE`(`"panther"`) |
| `getDeviceId()` | `Build.BOARD` | `Build.MODEL`(`"Pixel 7"`) |

이전 호환 계층의 값을 앱에 저장했거나 서버로 보냈다면 업데이트 후 값이 달라집니다. `DeviceInfoModule.model`과 `DeviceInfoModule.deviceId`의 값은 1.x에서 바뀌지 않습니다.

### iOS `getUniqueId()` {#ios-unique-id}

RNDI는 처음 읽은 ID를 Keychain과 `NSUserDefaults`에 저장하고 이후에는 저장한 ID를 반환합니다. 이 라이브러리는 읽을 때마다 현재 `identifierForVendor`를 반환하며 RNDI가 저장한 ID는 읽지 않습니다. 그래서 이전 후 값이 달라질 수 있습니다. 사용자가 같은 공급업체의 앱을 모두 삭제하고 다시 설치해도 값이 바뀔 수 있습니다.

이 ID로 재방문 기기를 구분한다면 RNDI를 제거하기 전에 RNDI로 ID를 읽어 직접 저장하세요.

## 네이티브 API로 전환하기(선택사항) {#native-migration-optional-for-maximum-performance}

호환 계층 대신 속성을 직접 읽고 동기 getter를 사용하려면 패키지 루트에서 `DeviceInfoModule`을 import하고 아래 표에 따라 호출 코드를 바꾸세요.

### 주요 차이 {#key-differences}

**구조**

- **react-native-device-info**: 설치한 릴리스에 따라 API와 구현이 다릅니다.
- **react-native-nitro-device-info**: Nitro HybridObject(JSI)를 사용합니다.

**속성과 메서드**: 대부분의 RNDI 메서드는 직접 읽는 속성으로 바뀝니다.

```typescript
// react-native-device-info        // native API
const deviceId = DeviceInfo.getDeviceId();   const deviceId = DeviceInfoModule.deviceId;
const brand = DeviceInfo.getBrand();         const brand = DeviceInfoModule.brand;
```

**기본 동기 호출**: RNDI에서 비동기였던 값이 동기로 바뀝니다.

```typescript
const uniqueId = DeviceInfoModule.uniqueId;            // sync property
const totalMemory = DeviceInfoModule.totalMemory;       // sync property
const batteryLevel = DeviceInfoModule.getBatteryLevel(); // sync method
const isTablet = DeviceInfoModule.isTablet;             // sync property
```

**Promise 메서드는 여전히 `await`가 필요합니다**.

```typescript
const ipAddress = await DeviceInfoModule.getIpAddress();
const carrier = await DeviceInfoModule.getCarrier();
const installTime = await DeviceInfoModule.getFirstInstallTime();
```

### 빠른 대응표 {#quick-migration-reference}

### 기기 정보 {#device-information}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `DeviceInfo.getDeviceId()` | `DeviceInfoModule.deviceId` | 속성으로 변경. Android에서는 `board` 사용 |
| `DeviceInfo.getBrand()` | `DeviceInfoModule.brand` | 속성으로 변경 |
| `DeviceInfo.getModel()` | `DeviceInfoModule.model` | 속성으로 변경. Android에서는 `deviceId` 사용 |
| `DeviceInfo.getSystemName()` | `DeviceInfoModule.systemName` | 속성으로 변경 |
| `DeviceInfo.getSystemVersion()` | `DeviceInfoModule.systemVersion` | 속성으로 변경 |
| `await DeviceInfo.getUniqueId()` | `DeviceInfoModule.uniqueId` | 동기 속성으로 변경 |
| `DeviceInfo.getManufacturer()` | `DeviceInfoModule.manufacturer` | 속성으로 변경 |
| `DeviceInfo.isTablet()` | `DeviceInfoModule.isTablet` | 속성으로 변경 |

### 시스템 리소스 {#system-resources}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `await DeviceInfo.getTotalMemory()` | `DeviceInfoModule.totalMemory` | 동기 속성으로 변경 |
| `await DeviceInfo.getUsedMemory()` | `DeviceInfoModule.getUsedMemory()` | 동기 메서드로 변경 |
| `await DeviceInfo.getTotalDiskCapacity()` | `DeviceInfoModule.totalDiskCapacity` | 동기 속성으로 변경 |
| `await DeviceInfo.getFreeDiskStorage()` | `DeviceInfoModule.getFreeDiskStorage()` | 동기 메서드로 변경 |

### 배터리 정보 {#battery-information}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `await DeviceInfo.getBatteryLevel()` | `DeviceInfoModule.getBatteryLevel()` | 동기 메서드로 변경 |
| `await DeviceInfo.getPowerState()` | `DeviceInfoModule.getPowerState()` | 동기 메서드로 변경 |
| `await DeviceInfo.isBatteryCharging()` | `DeviceInfoModule.getIsBatteryCharging()` | 동기 메서드로 변경 |

### 앱 메타데이터 {#application-metadata}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `DeviceInfo.getVersion()` | `DeviceInfoModule.version` | 속성으로 변경 |
| `DeviceInfo.getBuildNumber()` | `DeviceInfoModule.buildNumber` | 속성으로 변경 |
| `DeviceInfo.getBundleId()` | `DeviceInfoModule.bundleId` | 속성으로 변경 |
| `DeviceInfo.getApplicationName()` | `DeviceInfoModule.applicationName` | 속성으로 변경 |
| `DeviceInfo.getReadableVersion()` | `DeviceInfoModule.readableVersion` | 속성으로 변경 |

### 네트워크와 연결 {#network--connectivity}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `await DeviceInfo.getIpAddress()` | `await DeviceInfoModule.getIpAddress()` | 비동기 유지(I/O) |
| `await DeviceInfo.getMacAddress()` | `await DeviceInfoModule.getMacAddress()` | 비동기 유지(I/O) |
| `await DeviceInfo.getCarrier()` | `await DeviceInfoModule.getCarrier()` | 비동기 유지(I/O) |
| `await DeviceInfo.isLocationEnabled()` | `await DeviceInfoModule.isLocationEnabled()` | 비동기 유지(I/O) |

### 네이티브 API로 전환하는 순서 {#step-by-step-native-path}

> 네이티브 API로 전환하는 절차입니다. 호출 코드를 유지하려면 [호환 API 마이그레이션](#drop-in-migration-recommended)을 사용하세요.

#### 1. 새 라이브러리 설치 {#1-install-the-new-library}

```bash
# Remove old library
npm uninstall react-native-device-info

# Install new library
npm install react-native-nitro-device-info react-native-nitro-modules

# iOS
cd ios && pod install && cd ..
```

#### 2. import 수정 {#2-update-imports}

코드 전체에서 import를 찾아 바꾸세요.

```typescript
// Before
import DeviceInfo from 'react-native-device-info';

// After
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

#### 3. 모듈 이름 수정 {#3-update-module-name}

모든 `DeviceInfo` 참조를 `DeviceInfoModule`로 바꾸세요.

```typescript
// Before
const brand = DeviceInfo.getBrand();

// After
const brand = DeviceInfoModule.brand; // Also changed to property
```

#### 4. 메서드 호출을 속성 접근으로 변경 {#4-convert-method-calls-to-properties}

메서드가 속성으로 바뀌었다면 호출 대신 속성을 읽도록 수정하세요.

```typescript
// Before
const deviceId = DeviceInfo.getDeviceId();
const brand = DeviceInfo.getBrand();
const model = DeviceInfo.getModel();
const systemName = DeviceInfo.getSystemName();
const systemVersion = DeviceInfo.getSystemVersion();
const readableVersion = DeviceInfo.getReadableVersion();

// After
const deviceId = DeviceInfoModule.deviceId;
const brand = DeviceInfoModule.brand;
const model = DeviceInfoModule.model;
const systemName = DeviceInfoModule.systemName;
const systemVersion = DeviceInfoModule.systemVersion;
const readableVersion = DeviceInfoModule.readableVersion;
```

#### 5. 불필요한 `await` 제거 {#5-remove-unnecessary-await-keywords}

동기로 바뀐 메서드의 `await`를 제거하세요.

```typescript
// Before
const uniqueId = await DeviceInfo.getUniqueId();
const totalMemory = await DeviceInfo.getTotalMemory();
const batteryLevel = await DeviceInfo.getBatteryLevel();

// After (no await needed, now sync properties/methods)
const uniqueId = DeviceInfoModule.uniqueId;
const totalMemory = DeviceInfoModule.totalMemory;
const batteryLevel = DeviceInfoModule.getBatteryLevel();
```

#### 6. 변경 테스트 {#6-test-your-changes}

앱을 실행하고 확인하세요.

- 모든 기기 정보 호출의 정상 동작
- 비동기·동기 변경으로 인한 런타임 오류 여부
- TypeScript 타입의 정확성

## 전체 예제 {#complete-example}

### 변경 전(react-native-device-info) {#before-react-native-device-info}

```typescript
import React, { useEffect, useState } from 'react';
import DeviceInfo from 'react-native-device-info';

function DeviceInfoScreen() {
  const [deviceId, setDeviceId] = useState('');
  const [brand, setBrand] = useState('');
  const [uniqueId, setUniqueId] = useState('');
  const [totalMemory, setTotalMemory] = useState(0);
  const [batteryLevel, setBatteryLevel] = useState(0);
  const [ipAddress, setIpAddress] = useState('');

  useEffect(() => {
    async function loadDeviceInfo() {
      // Everything was async or method-based
      const id = DeviceInfo.getDeviceId();
      const b = DeviceInfo.getBrand();
      const uid = await DeviceInfo.getUniqueId();
      const mem = await DeviceInfo.getTotalMemory();
      const bat = await DeviceInfo.getBatteryLevel();
      const ip = await DeviceInfo.getIpAddress();

      setDeviceId(id);
      setBrand(b);
      setUniqueId(uid);
      setTotalMemory(mem);
      setBatteryLevel(bat);
      setIpAddress(ip);
    }

    loadDeviceInfo();
  }, []);

  return (
    <View>
      <Text>Device: {brand} {deviceId}</Text>
      <Text>Unique ID: {uniqueId}</Text>
      <Text>Memory: {totalMemory}</Text>
      <Text>Battery: {batteryLevel < 0 ? 'Unavailable' : `${(batteryLevel * 100).toFixed(0)}%`}</Text>
      <Text>IP: {ipAddress}</Text>
    </View>
  );
}
```

### 변경 후(`react-native-nitro-device-info`) {#after-react-native-nitro-device-info}

```typescript
import React, { useEffect, useState } from 'react';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function DeviceInfoScreen() {
  const [ipAddress, setIpAddress] = useState('');

  // Synchronous: no state needed
  const deviceId = DeviceInfoModule.deviceId;
  const brand = DeviceInfoModule.brand;
  const uniqueId = DeviceInfoModule.uniqueId;
  const totalMemory = DeviceInfoModule.totalMemory;
  const batteryLevel = DeviceInfoModule.getBatteryLevel();

  useEffect(() => {
    // Only async operations need useEffect
    DeviceInfoModule.getIpAddress().then(setIpAddress);
  }, []);

  return (
    <View>
      <Text>Device: {brand} {deviceId}</Text>
      <Text>Unique ID: {uniqueId}</Text>
      <Text>Memory: {totalMemory}</Text>
      <Text>Battery: {batteryLevel < 0 ? 'Unavailable' : `${(batteryLevel * 100).toFixed(0)}%`}</Text>
      <Text>IP: {ipAddress}</Text>
    </View>
  );
}
```

## 코드에서 달라지는 점 {#benefits-of-migration}

### Promise 없이 읽는 값 {#1-performance-improvement}

```typescript
// react-native-device-info: model and brand already return synchronously.
const brand = DeviceInfo.getBrand();
const model = DeviceInfo.getModel();
const memory = await DeviceInfo.getTotalMemory();

// Native API: direct properties.
const brand = DeviceInfoModule.brand;
const model = DeviceInfoModule.model;
const memory = DeviceInfoModule.totalMemory;
```

### 타입이 있는 반환값 {#3-better-typescript-support}

```typescript
import type { PowerState, BatteryState } from 'react-native-nitro-device-info';

const powerState: PowerState = DeviceInfoModule.getPowerState();
// TypeScript knows: powerState.batteryLevel, powerState.batteryState, powerState.lowPowerMode
```

## React 훅 마이그레이션 {#react-hooks-migration}

**호환 API:** 모든 RNDI 훅을 같은 시그니처로 re-export합니다. 비동기 훅의 `{ loading, result }` 형태도 포함합니다. codemod가 import를 수정하며 사용법은 같습니다.

```tsx
// Before
import { useBatteryLevel, useDeviceName } from 'react-native-device-info';

// After (rewritten to the compat subpath — usage identical)
import { useBatteryLevel, useDeviceName } from 'react-native-nitro-device-info/compat';

function BatteryWidget() {
  const batteryLevel = useBatteryLevel();        // number | null
  const { result: name } = useDeviceName();       // AsyncHookResult<string>
  return <Text>{name}: {batteryLevel}</Text>;
}
```

**네이티브 API:** 패키지 루트에서는 `AsyncHookResult` 래퍼 없이 값 자체를 반환하는 훅 7개를 직접 export합니다. 호출 코드를 네이티브 API로 옮길 때 사용하세요.

| react-native-device-info | 패키지 루트의 훅 | 참고 |
| --- | --- | --- |
| `useBatteryLevel()` | `useBatteryLevel()` | 동일(`number \| null`) |
| `useBatteryLevelIsLow()` | `useBatteryLevelIsLow()` | 동일 |
| `usePowerState()` | `usePowerState()` | 동일 |
| `useIsHeadphonesConnected()` | `useIsHeadphonesConnected()` | `boolean` 반환(호환 계층은 `{ loading, result }`로 감쌈) |
| `useIsWiredHeadphonesConnected()` | `useIsWiredHeadphonesConnected()` | `boolean` 반환(호환 계층은 래퍼 사용) |
| `useIsBluetoothHeadphonesConnected()` | `useIsBluetoothHeadphonesConnected()` | `boolean` 반환(호환 계층은 래퍼 사용) |
| `useBrightness()` | `useBrightness()` | 동일(`number \| null`) |

나머지 RNDI 훅(`useFirstInstallTime`, `useDeviceName`, `useHasSystemFeature`, `useIsEmulator`, `useManufacturer`)은 **호환 API에서만** 제공하며 RNDI의 `AsyncHookResult<T>` 형태를 반환합니다.

전체 훅 설명은 [React 훅 가이드](/ko/guide/react-hooks)를 참고하세요.

### 네이티브 API로 전환할 때 달라지는 동작 {#behavioral-changes-native-path-only}

다음 차이는 **네이티브 API**(`DeviceInfoModule`)를 사용할 때 적용됩니다. 호환 계층은 함수 시그니처와 훅 결과 형태를 맞추지만 모든 플랫폼 동작을 재현하지는 않습니다. [호환 계층 주의 사항](#compat-layer-caveats)을 확인하세요.

1. **기본 동기 호출**: 대부분의 메서드는 더 이상 Promise를 반환하지 않습니다.
2. **속성 접근**: 일부 getter는 속성입니다.
3. **모듈 이름**: `DeviceInfo` 대신 `DeviceInfoModule`을 사용합니다.
4. **이벤트 리스너**: 원시 배터리·네트워크 상태 리스너를 export하지 않습니다. 상태 관찰에는 제공하는 React 훅(`useBatteryLevel`, `usePowerState` 등)을 사용하세요. 호환 계층은 RNDI 훅을 같은 형태로 re-export합니다.

## 문제 해결 {#troubleshooting}

### 마이그레이션 후 TypeScript 오류 {#typescript-errors-after-migration}

타입 오류가 발생하면 다음을 확인하세요.

```bash
# Clear TypeScript cache
rm -rf node_modules/.cache
yarn install

# Restart TypeScript server in your IDE
```

### 런타임 오류 {#runtime-errors}

"Cannot read property" 오류가 발생하면 확인하세요.

1. peer dependencies `react-native-nitro-modules` 설치 여부
2. iOS의 `pod install` 실행 여부
3. 정리 후 빌드(`yarn android` / `yarn ios`)

### 메서드를 찾을 수 없는 경우 {#missing-methods}

1. [API 레퍼런스](/ko/api/device-info)에서 정확한 메서드 이름을 확인하세요.
2. 일부 메서드는 이름이 바뀌거나 통합됐을 수 있습니다.
3. 필요한 메서드가 없으면 GitHub 이슈를 등록하세요.

---

## expo-device와 expo-application에서 마이그레이션 {#migrating-from-expo-device}

`react-native-nitro-device-info/compat/expo`는 `expo-device`, `expo-application`과 같은 이름과 타입을 export하므로 호출 코드를 바꾸지 않아도 됩니다. 두 패키지는 export 이름이 겹치지 않아 진입점 하나로 모두 대체합니다.

### import만 바꾸기(권장) {#expo-drop-in}

```bash
npx react-native-nitro-device-info migrate --expo
```

```typescript
// Before
import * as Device from 'expo-device';
import * as Application from 'expo-application';

// After (rewritten automatically — call sites unchanged)
import * as Device from 'react-native-nitro-device-info/compat/expo';
import * as Application from 'react-native-nitro-device-info/compat/expo';
```

`--expo`를 붙여도 `react-native-device-info` import는 옵션이 없을 때처럼 함께 바뀝니다. `expo` 패키지는 필요하지 않습니다. 앱에서 쓰는 API를 테스트한 뒤 이전 패키지를 제거하세요.

Expo와 마찬가지로 읽을 수 없는 값은 `null`이고, 플랫폼이 지원하지 않는 메서드는 `ERR_UNAVAILABLE` 코드로 실패합니다.

### Expo와 다른 점 {#expo-differences}

| API | 차이 |
| --- | --- |
| `deviceYearClass` | RAM으로 추정하므로 Expo의 값과 다를 수 있습니다. |
| `modelId`, `modelName` | iOS 시뮬레이터에서 `arm64` 대신 시뮬레이션 중인 기기를 반환합니다. |
| `deviceType` | Mac에서 실행한 iPad 앱은 `DESKTOP`이 아니라 `TABLET`입니다. Mac인지 확인하려면 [`DeviceInfoModule.isiOSAppOnMac`](/ko/api/device#isiosapponmac-boolean)을 사용하세요. |
| `applicationName` | iOS에서 `CFBundleDisplayName`이 없으면 `CFBundleName`을 사용합니다. Expo는 `null`을 반환합니다. |
| `isRootedExperimentalAsync()` | 검사 범위가 더 넓은 `isDeviceCompromised()`를 실행합니다. |
| `isSideLoadingEnabledAsync()` | `REQUEST_INSTALL_PACKAGES` 권한이 없으면 `false`를 반환합니다. Expo는 거부합니다. |
| `getInstallReferrerAsync()` | 실패하면 항상 `ERR_APPLICATION_INSTALL_REFERRER` 코드로 거부합니다. |
| `getAppleStoreEnvironmentAsync()` | StoreKit에 검증된 거래가 없으면 프로비저닝 프로필이나 영수증으로 판단합니다. Expo는 `null`을 반환합니다. |
| `getIosPushNotificationServiceEnvironmentAsync()` | 서명 종류로 판단합니다. 앱에 푸시 권한(entitlement)이 있는지는 알 수 없습니다. |
| 웹 | 사용자 에이전트를 분석하지 않습니다. `manufacturer`, `modelName`, `osVersion`은 `null`이고 `deviceType`은 `UNKNOWN`입니다. |

TestFlight와 개발 빌드를 구분하려면 [`getInstallEnvironment()`](./application.md#getinstallenvironment-promiseinstallenvironment)를 사용하세요. Expo는 둘 다 `sandbox`로 표시합니다.

### 네이티브 API로 전환하기(선택사항) {#expo-native-path}

대부분의 API는 `DeviceInfoModule`에도 대응하는 API가 있습니다.

### 주요 차이 {#key-differences-1}

| 항목 | expo-device | react-native-nitro-device-info |
| --- | --- | --- |
| 구조 | Expo Module API | Nitro Modules(JSI) |
| 동기/비동기 | 혼합(일부 비동기) | 대부분 동기 |
| Expo 의존성 | Expo 필요 | 일반 React Native에서 동작 |
| 성능 | 양호 | 직접 동기 접근. 앱에서 측정하세요. |

### API 대응표 {#api-migration-reference}

| expo-device | react-native-nitro-device-info | 참고 |
| --- | --- | --- |
| `Device.brand` | `DeviceInfoModule.brand` | 동일 |
| `Device.manufacturer` | `DeviceInfoModule.manufacturer` | 동일 |
| `Device.modelName` | `DeviceInfoModule.model` | Android에서는 `deviceId` 사용 |
| `Device.modelId` | `DeviceInfoModule.deviceId` | iOS 전용 |
| `Device.designName` | `DeviceInfoModule.device` | Android 전용 |
| `Device.productName` | `DeviceInfoModule.product` | Android 전용 |
| `Device.deviceYearClass` | `DeviceInfoModule.deviceYearClass` | 동일 |
| `Device.totalMemory` | `DeviceInfoModule.totalMemory` | 동일 |
| `Device.supportedCpuArchitectures` | `DeviceInfoModule.supportedAbis` | Android 전용 |
| `Device.osName` | `DeviceInfoModule.systemName` | 속성 이름 다름 |
| `Device.osVersion` | `DeviceInfoModule.systemVersion` | 속성 이름 다름 |
| `Device.osBuildId` | `DeviceInfoModule.display` | iOS에서는 `buildId` 사용 |
| `Device.osInternalBuildId` | `DeviceInfoModule.buildId` | 속성 이름 다름 |
| `Device.osBuildFingerprint` | `DeviceInfoModule.fingerprint` | Android 전용 |
| `Device.platformApiLevel` | `DeviceInfoModule.apiLevel` | Android 전용 |
| `Device.deviceName` | `DeviceInfoModule.deviceName` | 동일 |
| `Device.DeviceType` | `DeviceInfoModule.deviceType` | 문자열 열거형 반환 |
| `Device.getDeviceTypeAsync()` | `DeviceInfoModule.deviceType` | 동기로 변경 |
| `Device.getUptimeAsync()` | `DeviceInfoModule.getUptime()` | 동기로 변경. 밀리초 반환 |
| `Device.isRootedExperimentalAsync()` | `DeviceInfoModule.isDeviceCompromised()` | 동기. 더 넓은 탐지 범위 |
| `Device.isSideLoadingEnabledAsync()` | `DeviceInfoModule.isSideLoadingEnabled()` | 동기로 변경. Android 전용 |

### 마이그레이션 예제 {#migration-example}

**변경 전**(`expo-device`):

```typescript
import * as Device from 'expo-device';

async function getDeviceInfo() {
  const deviceType = await Device.getDeviceTypeAsync();
  const isRooted = await Device.isRootedExperimentalAsync();
  const canSideload = await Device.isSideLoadingEnabledAsync();

  return {
    brand: Device.brand,
    model: Device.modelName,
    yearClass: Device.deviceYearClass,
    totalMemory: Device.totalMemory,
    deviceType,
    isRooted,
    canSideload,
  };
}
```

**변경 후**(`react-native-nitro-device-info`):

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getDeviceInfo() {
  // All synchronous - no async/await needed!
  return {
    brand: DeviceInfoModule.brand,
    model: DeviceInfoModule.model,
    yearClass: DeviceInfoModule.deviceYearClass,
    totalMemory: DeviceInfoModule.totalMemory,
    deviceType: DeviceInfoModule.deviceType,
    isRooted: DeviceInfoModule.isDeviceCompromised(),
    canSideload: DeviceInfoModule.isSideLoadingEnabled(),
  };
}
```

### 제공하지 않는 API {#apis-not-available}

다음 `expo-device` API에는 직접 대응하는 API가 없습니다.

| expo-device API | 대안 |
| --- | --- |
| `Device.isDevice` | `!DeviceInfoModule.isEmulator` 사용 |
| `Device.getPlatformFeaturesAsync()` | `DeviceInfoModule.systemAvailableFeatures` |

### 플랫폼별 주의 사항 {#platform-specific-considerations}

#### 가동 시간 동작 {#uptime-behavior}

iOS의 `getUptime()`은 앱 이벤트 시간 측정에만 지원합니다. 경과 시간 측정, 타이머, 또는 `startupTime`으로 앱 이벤트 uptime을 절대 타임스탬프로 변환하는 용도입니다. 원시 가동 시간과 부팅 타임스탬프는 일반 기기 정보 데이터에 포함하지 마세요. 선언한 목적과 전송 제한은 [iOS privacy info manifest](../guide/getting-started.md#ios-privacy-manifest)를 참고하세요.

- **expo-device**: 깊은 절전을 제외한 가동 시간을 밀리초로 반환
- **react-native-nitro-device-info**: 깊은 절전을 제외한 가동 시간을 밀리초로 반환
  - iOS: `systemUptime` 사용
  - Android: `uptimeMillis()` 사용
  - 두 플랫폼 모두 expo-device와 같은 활성 시간 반환

#### year class {#device-year-class}

이 라이브러리는 주로 RAM으로 year class를 추정합니다. iOS의 `expo-device`는 기기 모델별 표에서 찾으므로 값이 다를 수 있습니다. year class는 하드웨어가 고급 사양으로 평가됐을 것으로 추정하는 연도입니다.

#### 루팅·탈옥 탐지 {#rootjailbreak-detection}

- **expo-device**: `isRootedExperimentalAsync()` — 실험적 기본 검사
- **react-native-nitro-device-info**: `isDeviceCompromised()` — 종합 검사
  - Android: su 바이너리, 루팅 앱, 시스템 속성, test-keys 검사
  - iOS: Cydia, 탈옥 파일, 샌드박스 탈출, 의심 경로 검사

---

## react-native-carrier-info에서 마이그레이션 {#migrating-from-react-native-carrier-info}

통신사 정보에 `react-native-carrier-info`를 사용하고 있다면 `react-native-nitro-device-info`로 통합할 수 있습니다.

### API 대응표 {#api-migration-reference-1}

| react-native-carrier-info | react-native-nitro-device-info | 참고 |
| --- | --- | --- |
| `await CarrierInfo.allowsVOIP()` | `DeviceInfoModule.carrierAllowsVOIP` | 동기 속성으로 변경 |
| `await CarrierInfo.carrierName()` | `DeviceInfoModule.getCarrierSync()` | 동기 메서드로 변경 |
| `await CarrierInfo.isoCountryCode()` | `DeviceInfoModule.carrierIsoCountryCode` | 동기 속성으로 변경 |
| `await CarrierInfo.mobileCountryCode()` | `DeviceInfoModule.mobileCountryCode` | 동기 속성으로 변경 |
| `await CarrierInfo.mobileNetworkCode()` | `DeviceInfoModule.mobileNetworkCode` | 동기 속성으로 변경 |
| `await CarrierInfo.mobileNetworkOperator()` | `DeviceInfoModule.mobileNetworkOperator` | 동기 속성으로 변경 |

### 마이그레이션 예제 {#migration-example-1}

**변경 전**(`react-native-carrier-info`):

```typescript
import CarrierInfo from 'react-native-carrier-info';

async function getCarrierDetails() {
  const carrierName = await CarrierInfo.carrierName();
  const allowsVOIP = await CarrierInfo.allowsVOIP();
  const isoCountryCode = await CarrierInfo.isoCountryCode();
  const mcc = await CarrierInfo.mobileCountryCode();
  const mnc = await CarrierInfo.mobileNetworkCode();
  const operator = await CarrierInfo.mobileNetworkOperator();

  return { carrierName, allowsVOIP, isoCountryCode, mcc, mnc, operator };
}
```

**변경 후**(`react-native-nitro-device-info`):

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getCarrierDetails() {
  // All synchronous - no async/await needed!
  return {
    carrierName: DeviceInfoModule.getCarrierSync(),
    allowsVOIP: DeviceInfoModule.carrierAllowsVOIP,
    isoCountryCode: DeviceInfoModule.carrierIsoCountryCode,
    mcc: DeviceInfoModule.mobileCountryCode,
    mnc: DeviceInfoModule.mobileNetworkCode,
    operator: DeviceInfoModule.mobileNetworkOperator,
  };
}
```

### 주요 이점 {#key-benefits}

1. **async/await 불필요**: 모든 통신사 속성은 동기입니다.
2. **단일 의존성**: 별도 carrier-info 패키지가 필요하지 않습니다.
3. **통합 API**: 다른 80개 이상의 기기 속성과 통신사 정보를 함께 제공합니다.

### 플랫폼 참고 사항 {#platform-notes}

- **iOS**: `CTTelephonyNetworkInfo`와 `CTCarrier` API 사용. iOS 16.4 SDK 이상으로 빌드한 앱에서는 SIM이 있어도 실제 통신사 정보를 읽을 수 없습니다. [통신사 정보](/ko/api/connectivity#carrier-information-7-apis)를 참고하세요
- **Android**: `TelephonyManager` API 사용
- **carrierAllowsVOIP**: iOS에서는 위와 같은 이유로 실제 통신사 정책이 아닌 값, Android에서는 대응 API가 없어 항상 `true`
- **SIM 카드가 없을 때**: 문자열 속성은 `""`를 반환합니다. iOS의 `getCarrierSync()`만 `"unknown"`을 반환합니다

## 도움이 필요한 경우 {#need-help}

- [전체 API 레퍼런스](/ko/api/device-info)
- [타입 정의](/ko/api/types)
- [예제](/ko/examples/basic-usage)
- [GitHub 이슈](https://github.com/l2hyunwoo/react-native-nitro-device-info/issues)
