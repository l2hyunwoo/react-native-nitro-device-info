---
description: "/compat 진입점과 codemod로 react-native-device-info에서 앱을 옮기고, 달라지는 값을 확인합니다."
translationOf: api/migration.md
sourceCommit: 311f650ce3195dc675349725f80b127f0123cdbf
---

# 옮기기 안내 {#migration-guide}

`react-native-device-info`, `expo-device`, `expo-application`, `react-native-carrier-info`를 `react-native-nitro-device-info`로 바꾸는 방법입니다. 지금 쓰는 라이브러리의 절로 가세요.

- [react-native-device-info](#overview)
- [expo-device와 expo-application](#migrating-from-expo-device)
- [react-native-carrier-info](#migrating-from-react-native-carrier-info)

## react-native-device-info에서 옮기기 {#overview}

`react-native-nitro-device-info/compat`에는 `react-native-device-info`(RNDI) 15.x와 같은 함수와 훅, 기본 `DeviceInfo` 객체가 있습니다. import 경로만 바꾸고 나머지 코드는 그대로 두면 됩니다. 다만 RNDI와 다른 값을 반환하는 함수가 있으니 앱을 배포하기 전에 확인하세요.

네이티브 API인 `DeviceInfoModule`에 맞춰 코드를 고칠 수도 있습니다.

| 방법 | 할 일 | 결과 |
| --- | --- | --- |
| **호환 API(권장)** | 명령 하나로 import를 바꾼 다음, 값이 다른 함수를 확인합니다. | 호출하는 코드는 그대로입니다. |
| **네이티브 API(선택)** | 호출하는 코드를 하나씩 직접 고칩니다. | 대부분의 값을 `await` 없이 읽습니다. 이벤트 리스너 같은 새 API는 여기에만 있습니다. |

호환 API부터 시작하세요. 한 앱에서 둘을 함께 쓸 수 있으므로 나중에 필요한 호출만 네이티브 API로 옮기면 됩니다.

## 호환 API로 옮기기(권장) {#drop-in-migration-recommended}

### 1. iOS 기기 ID 저장 {#save-ios-ids}

iOS에서 `getUniqueId()`와 `getUniqueIdSync()`를 모두 쓰지 않는다면 건너뛰세요. 두 함수는 같은 ID를 반환합니다.

RNDI는 ID를 Keychain에 보관합니다. `react-native-nitro-device-info`는 이 ID를 읽지 않으므로 다른 값을 반환할 수 있습니다. 앱이나 서버가 이 ID로 기기를 알아본다면 **앱에 RNDI가 있는 동안** 저장해 두세요.

이미 저장한 값이 있으면 다시 쓰지 마세요. 다시 쓰면 나중 버전에서 옛 ID가 새 ID로 바뀔 수 있습니다.

```typescript
import DeviceInfo from 'react-native-device-info';

// readDeviceId() and saveDeviceId() are functions of your app that use its own storage.
// readDeviceId() returns null when nothing is saved.
if ((await readDeviceId()) === null) {
  await saveDeviceId(await DeviceInfo.getUniqueId());
}
```

사용자가 앱을 지웠다가 다시 설치해도 같은 기기로 알아봐야 한다면 RNDI처럼 ID를 Keychain에 저장하세요. `NSUserDefaults` 같은 다른 저장소는 앱을 지울 때 함께 지워집니다.

이 버전을 배포하고, 대부분의 사용자가 연 뒤에 다음 단계로 가세요. 이 버전을 열지 않은 사용자의 ID는 저장되지 않습니다. 두 값이 어떻게 다른지는 [iOS `getUniqueId()`](#ios-unique-id)에 있습니다.

### 2. 설치 {#1-install}

iOS에서는 CocoaPods가 필요합니다. 새로 만든 React Native 0.89 앱처럼 Swift Package Manager(SPM)를 쓰고 있다면 먼저 [CocoaPods로 바꾸세요](/ko/guide/getting-started#ios-configuration).

```bash
npm install react-native-nitro-device-info react-native-nitro-modules
# or: yarn add react-native-nitro-device-info react-native-nitro-modules

cd ios && pod install && cd ..
```

설치한 뒤에는 앱을 다시 빌드하세요. Metro만 다시 시작하면 네이티브 코드가 들어가지 않습니다.

### 3. codemod 실행 {#2-run-the-codemod}

**1단계에서 iOS ID를 저장했다면 그 코드부터 고치세요.** codemod는 저장 코드의 import도 바꾸므로, 같은 호출이 그때부터 새 ID를 반환합니다. ID를 저장하는 코드를 지우고, 앞으로는 저장한 ID를 읽으세요. 저장한 값이 없을 때만 `getUniqueId()`나 `getUniqueIdSync()`를 씁니다.

```typescript
import DeviceInfo from 'react-native-device-info';

const deviceId = (await readDeviceId()) ?? (await DeviceInfo.getUniqueId());
```

`getUniqueIdSync()`를 호출하는 코드도 바꿔야 합니다. 저장소를 비동기로만 읽을 수 있다면 앱을 시작할 때 저장한 ID를 한 번 읽어 메모리에 두세요.

```typescript
import DeviceInfo from 'react-native-device-info';

let deviceId: string | null = null;

// Call this once when the app starts, and wait for it before you show screens that need the ID.
export async function loadDeviceId(): Promise<void> {
  deviceId = (await readDeviceId()) ?? DeviceInfo.getUniqueIdSync();
}

// Use this in place of getUniqueIdSync().
export function getDeviceIdSync(): string {
  if (deviceId === null) {
    throw new Error('Call loadDeviceId() first.');
  }
  return deviceId;
}
```

패키지에 들어 있는 명령이 import 경로를 `react-native-device-info`에서 `react-native-nitro-device-info/compat`으로 바꿉니다. 호출하는 코드는 바꾸지 않습니다.

```bash
npx react-native-nitro-device-info migrate

# only one directory
npx react-native-nitro-device-info migrate src
```

ES import와 re-export, `require()`를 찾아 바꿉니다.

```typescript
// Before
import DeviceInfo from 'react-native-device-info';
import { getModel, useBatteryLevel } from 'react-native-device-info';

// After (rewritten automatically — call sites unchanged)
import DeviceInfo from 'react-native-nitro-device-info/compat';
import { getModel, useBatteryLevel } from 'react-native-nitro-device-info/compat';
```

이 명령은 `jest.mock('react-native-device-info')`와 동적 `import()`를 바꾸지 않습니다. Jest의 `moduleNameMapper` 같은 설정도 바꾸지 않고, `node_modules`, `lib`, `build`, `dist` 폴더도 열지 않습니다. 이런 코드는 이전 패키지를 제거하기 전에 직접 바꾸세요.

이 단계를 전부 손으로 할 수도 있습니다. 프로젝트에서 `'react-native-device-info'`를 찾아 `'react-native-nitro-device-info/compat'`으로 바꾸면 mock과 동적 import까지 함께 바뀝니다. 작은따옴표와 큰따옴표를 모두 찾되 소스 파일에서만 바꾸세요. `package.json`과 lockfile에 있는 의존성 이름은 바꾸지 마세요. 의존성 이름이 바뀌면 npm이 패키지를 설치하지 못합니다. 다만 `package.json`이나 Jest 설정 파일의 `moduleNameMapper` 같은 설정에 옛 이름이 있다면 그 이름은 직접 바꾸세요. 그대로 두면 테스트가 mock 대신 실제 모듈을 불러옵니다.

### 4. 값이 다른 함수 확인 {#4-review-the-documented-caveats}

함수 시그니처는 RNDI와 같으므로 `await`를 더하거나 뺄 필요는 없습니다. 하지만 반환하는 값이 다른 함수가 있습니다.

1. codemod는 마지막에 실제 값을 더는 반환하지 않거나 다른 ID를 반환하는 호출을 보여 줍니다. 여기에 나온 호출을 고치세요. 목록을 다시 보거나 옮기기 전에 확인하려면 다음을 실행합니다.

   ```bash
   npx react-native-nitro-device-info check
   ```

2. [RNDI와 값이 다른 API](#values-that-differ-from-rndi)에 있는 함수를 코드에서 찾아보세요. 이 함수들은 `check`에 나오지 않습니다.

`check`는 파일을 읽기만 합니다. `getUniqueId`, `getInstanceId`, `getAppSetId`, `getUserAgentSync`, `getInstallReferrerSync`를 호출한 파일과 줄, 고칠 방법을 출력합니다. `info`로 나온 줄은 모듈 전체를 다른 코드에 넘기는 곳입니다. 그 뒤에서 무엇을 호출하는지는 검사할 수 없습니다. `build`, `dist`, 심볼릭 링크는 열지 않습니다.

결과를 스크립트에서 쓰려면 `--json`을 붙이세요. 종료 코드는 오류가 있으면 1, 검사를 끝내지 못하면 2입니다.

### 5. 이전 의존성 제거 {#3-remove-the-old-dependency}

앱에서 iOS ID를 쓴다면 대부분의 사용자가 [1단계](#save-ios-ids)의 저장 코드가 든 버전을 연 뒤에 제거하세요. 그 버전을 열지 않은 사용자의 ID는 저장되지 않습니다. 패키지를 제거한 다음에는 앱을 다시 빌드합니다.

```bash
npm uninstall react-native-device-info
```

## 호환 계층 주의 사항 {#compat-layer-caveats}

다음 함수는 이 라이브러리에 대응하는 기능이 없거나 비동기로만 읽을 수 있습니다. 그래서 항상 표에 적힌 값을 반환합니다.

| API | 호환 계층 동작 | 이유 |
| --- | --- | --- |
| `getInstanceId()` / `getInstanceIdSync()` | `'unknown'` 반환 | RNDI에서 사용 중단 예정입니다(Firebase/GMS Instance ID 제거 예정). 네이티브 대응 기능이 없습니다. |
| `getAppSetId()` | `{ id: 'unknown', scope: -1 }` 반환 | 선택 의존성 Play Services App Set이 없을 때 RNDI가 반환하는 값과 같습니다. |
| `getUserAgentSync()` | `''` 반환 | 사용자 에이전트를 비동기로 계산합니다(iOS WebView). 실제 값은 비동기 `getUserAgent()`를 사용하세요. |
| `getInstallReferrerSync()` | `'unknown'` 반환 | 설치 리퍼러는 비동기로만 읽을 수 있습니다. `getInstallReferrer()`를 사용하세요. |

나머지 함수는 이 라이브러리에서 값을 읽습니다. 플랫폼에 값이 없을 때는 RNDI와 다른 대체 값이 나올 수 있습니다.

### RNDI와 값이 다른 API {#values-that-differ-from-rndi}

다음 함수는 실제 값을 반환하지만 RNDI의 값과 다릅니다. 모든 차이가 아니라 주요한 차이만 적었으니, 앱에서 중요하게 쓰는 값은 직접 확인하세요.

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

- RNDI는 처음 읽은 ID를 Keychain과 `NSUserDefaults`에 저장하고, 그 뒤로 `getUniqueId()`와 `getUniqueIdSync()`는 항상 저장한 ID를 반환합니다.
- `react-native-nitro-device-info`는 읽을 때마다 현재 `identifierForVendor`를 반환합니다. RNDI가 저장한 ID는 읽지 않습니다.

그래서 라이브러리를 옮기고 나면 값이 달라질 수 있습니다. 새 값은 사용자가 같은 회사(vendor)의 앱을 모두 삭제하고 다시 설치할 때도 바뀔 수 있습니다. 이 ID로 기기를 알아보는 앱이라면 RNDI를 제거하기 전에 [기존 ID를 저장하세요](#save-ios-ids).

## 네이티브 API로 옮기기(선택) {#native-migration-optional-for-maximum-performance}

`DeviceInfoModule`을 import하고 아래 표를 보며 호출을 고칩니다. 새로 쓰는 코드나 `await` 없이 값을 읽고 싶은 코드에 알맞습니다.

### 주요 차이 {#key-differences}

- **대부분의 함수가 속성이 됩니다.** 괄호 없이 읽으세요.
- **대부분의 값에 `await`가 필요 없습니다.** 고유 ID, 메모리, 저장 공간, 배터리 잔량도 바로 읽습니다. IP 주소, MAC 주소, 통신사, 설치 시각은 그대로 Promise로 받습니다.
- **값이 없으면 `"unknown"`이나 `-1` 같은 [대체 값](/ko/api/#fallback-values)을 반환합니다.** 결과를 쓰기 전에 확인하세요.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

// react-native-device-info: DeviceInfo.getBrand()
const brand = DeviceInfoModule.brand;

// react-native-device-info: await DeviceInfo.getBatteryLevel()
const batteryLevel = DeviceInfoModule.getBatteryLevel();

// Still a Promise
const ipAddress = await DeviceInfoModule.getIpAddress();
```

### 빠른 대응표 {#quick-migration-reference}

[RNDI와 값이 다른 API](#values-that-differ-from-rndi)는 여기서도 값이 다릅니다.

### 기기 정보 {#device-information}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `DeviceInfo.getDeviceId()` | `DeviceInfoModule.deviceId` | 속성. Android에서는 `board` 사용 |
| `DeviceInfo.getBrand()` | `DeviceInfoModule.brand` | 속성 |
| `DeviceInfo.getModel()` | `DeviceInfoModule.model` | 속성. Android에서는 `deviceId` 사용 |
| `DeviceInfo.getSystemName()` | `DeviceInfoModule.systemName` | 속성 |
| `DeviceInfo.getSystemVersion()` | `DeviceInfoModule.systemVersion` | 속성 |
| `await DeviceInfo.getUniqueId()` | `DeviceInfoModule.uniqueId` | 속성. `await` 없음 |
| `await DeviceInfo.getManufacturer()` | `DeviceInfoModule.manufacturer` | 속성. `await` 없음 |
| `DeviceInfo.isTablet()` | `DeviceInfoModule.isTablet` | 속성 |

### 시스템 리소스 {#system-resources}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `await DeviceInfo.getTotalMemory()` | `DeviceInfoModule.totalMemory` | 속성. `await` 없음 |
| `await DeviceInfo.getUsedMemory()` | `DeviceInfoModule.getUsedMemory()` | 메서드. `await` 없음 |
| `await DeviceInfo.getTotalDiskCapacity()` | `DeviceInfoModule.totalDiskCapacity` | 속성. `await` 없음 |
| `await DeviceInfo.getFreeDiskStorage()` | `DeviceInfoModule.getFreeDiskStorage()` | 메서드. `await` 없음 |

### 배터리 정보 {#battery-information}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `await DeviceInfo.getBatteryLevel()` | `DeviceInfoModule.getBatteryLevel()` | 메서드. `await` 없음 |
| `await DeviceInfo.getPowerState()` | `DeviceInfoModule.getPowerState()` | 메서드. `await` 없음 |
| `await DeviceInfo.isBatteryCharging()` | `DeviceInfoModule.getIsBatteryCharging()` | 메서드. `await` 없음 |

### 앱 메타데이터 {#application-metadata}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `DeviceInfo.getVersion()` | `DeviceInfoModule.version` | 속성 |
| `DeviceInfo.getBuildNumber()` | `DeviceInfoModule.buildNumber` | 속성 |
| `DeviceInfo.getBundleId()` | `DeviceInfoModule.bundleId` | 속성 |
| `DeviceInfo.getApplicationName()` | `DeviceInfoModule.applicationName` | 속성 |
| `DeviceInfo.getReadableVersion()` | `DeviceInfoModule.readableVersion` | 속성 |

### 네트워크와 연결 {#network--connectivity}

| react-native-device-info | `react-native-nitro-device-info` | 참고 |
| --- | --- | --- |
| `await DeviceInfo.getIpAddress()` | `await DeviceInfoModule.getIpAddress()` | 그대로 Promise |
| `await DeviceInfo.getMacAddress()` | `await DeviceInfoModule.getMacAddress()` | 그대로 Promise |
| `await DeviceInfo.getCarrier()` | `await DeviceInfoModule.getCarrier()` | 그대로 Promise |
| `await DeviceInfo.isLocationEnabled()` | `await DeviceInfoModule.isLocationEnabled()` | 그대로 Promise |

### 네이티브 API로 옮기는 순서 {#step-by-step-native-path}

#### 1. 새 라이브러리 설치 {#1-install-the-new-library}

호환 API로 옮길 때의 [1단계](#save-ios-ids)와 [2단계](#1-install)를 그대로 하세요. iOS ID를 쓴다면 저장 코드가 든 버전을 배포하고, 대부분의 사용자가 그 버전을 연 뒤에 패키지를 설치합니다. 이전 패키지는 아직 지우지 마세요.

#### 2. import 수정 {#2-update-imports}

iOS ID를 저장했다면 저장하는 코드를 지우세요. 앞으로는 저장한 ID를 읽고, 저장한 값이 없을 때만 `uniqueId`를 씁니다.

```typescript
const deviceId = (await readDeviceId()) ?? DeviceInfoModule.uniqueId;
```

그런 다음 import를 바꿉니다.

```typescript
// Before
import DeviceInfo from 'react-native-device-info';

// After
import { DeviceInfoModule } from 'react-native-nitro-device-info';
```

#### 3. 모듈 이름 수정 {#3-update-module-name}

모든 호출에서 `DeviceInfo`를 `DeviceInfoModule`로 바꿉니다.

#### 4. 메서드 호출을 속성으로 변경 {#4-convert-method-calls-to-properties}

호출마다 위의 표에서 대응하는 API를 찾으세요. 속성으로 바뀐 것은 `get`과 괄호를 뺍니다.

```typescript
// Before
const systemName = DeviceInfo.getSystemName();
const readableVersion = DeviceInfo.getReadableVersion();

// After
const systemName = DeviceInfoModule.systemName;
const readableVersion = DeviceInfoModule.readableVersion;
```

#### 5. 필요 없는 `await` 제거 {#5-remove-unnecessary-await-keywords}

```typescript
// Before
const uniqueId = await DeviceInfo.getUniqueId();
const batteryLevel = await DeviceInfo.getBatteryLevel();

// After
const uniqueId = DeviceInfoModule.uniqueId;
const batteryLevel = DeviceInfoModule.getBatteryLevel();
```

#### 6. 변경 테스트 {#6-test-your-changes}

먼저 TypeScript를 실행해 잘못된 이름과 빠진 인자를 찾습니다. 그런 다음 iOS와 Android에서 앱을 실행하고 다음을 확인하세요.

- 기기 정보를 보여 주는 화면마다 값이 맞게 나옵니다.
- 값이 없을 때도 앱이 제대로 동작합니다. 예를 들어 iOS 시뮬레이터에서는 배터리 잔량을 읽을 수 없습니다.

#### 7. 이전 라이브러리 제거 {#remove-the-old-library}

`react-native-device-info`를 import하는 곳이 더 없으면 패키지를 제거하고 앱을 다시 빌드합니다. 앱에서 iOS ID를 쓴다면 대부분의 사용자가 [1단계](#save-ios-ids)의 저장 코드가 든 버전을 연 뒤에 제거하세요. 그 버전을 열지 않은 사용자의 ID는 저장되지 않습니다.

```bash
npm uninstall react-native-device-info
```

## 전체 예제 {#complete-example}

### 변경 전(react-native-device-info) {#before-react-native-device-info}

```typescript
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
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
import { Text, View } from 'react-native';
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

## React 훅 옮기기 {#react-hooks-migration}

**호환 API:** `react-native-nitro-device-info/compat`에 있는 훅의 이름과 결과 형태는 RNDI와 같습니다. 다만 잔량을 읽을 수 없으면 RNDI는 `-1`, compat은 `null`이고, 헤드폰 훅의 `loading`은 항상 `false`입니다. codemod가 import를 바꾸고 나머지 코드는 그대로 둡니다.

```tsx
import { Text } from 'react-native';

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

**네이티브 API:** `react-native-nitro-device-info`에는 훅이 일곱 개 있습니다. 헤드폰 훅은 `boolean`을 바로 반환합니다.

| react-native-device-info | 패키지 루트의 훅 | 참고 |
| --- | --- | --- |
| `useBatteryLevel()` | `useBatteryLevel()` | 동일(`number \| null`) |
| `useBatteryLevelIsLow()` | `useBatteryLevelIsLow()` | 동일 |
| `usePowerState()` | `usePowerState()` | 동일 |
| `useIsHeadphonesConnected()` | `useIsHeadphonesConnected()` | `boolean` 반환(호환 계층은 `{ loading, result }`로 감쌈) |
| `useIsWiredHeadphonesConnected()` | `useIsWiredHeadphonesConnected()` | `boolean` 반환(호환 계층은 래퍼 사용) |
| `useIsBluetoothHeadphonesConnected()` | `useIsBluetoothHeadphonesConnected()` | `boolean` 반환(호환 계층은 래퍼 사용) |
| `useBrightness()` | `useBrightness()` | 동일(`number \| null`) |

RNDI의 나머지 훅(`useFirstInstallTime`, `useDeviceName`, `useHasSystemFeature`, `useIsEmulator`, `useManufacturer`)은 `/compat`에만 있습니다. 네이티브 API를 쓴다면 이 값들은 `DeviceInfoModule`에서 읽으세요.

훅마다 자세한 설명은 [훅 API](/ko/api/hooks)에 있습니다.

### 이벤트 {#behavioral-changes-native-path-only}

React 밖에서 값이 바뀔 때 코드를 실행하려면 `addPowerStateListener()`나 `addHeadphonesListener()` 같은 `DeviceInfoModule`의 [이벤트 리스너](/ko/api/events)를 쓰세요. 네트워크 변화를 알려 주는 리스너는 없으므로 `@react-native-community/netinfo`를 쓰면 됩니다.

## 문제 해결 {#troubleshooting}

### 옮긴 뒤 TypeScript 오류가 날 때 {#typescript-errors-after-migration}

- **`Cannot find module 'react-native-nitro-device-info/compat'`**(`TS2307`)이나 `TS1479` 오류: `moduleResolution`을 `bundler`로 설정하세요. [TypeScript 설정](/ko/api/types#typescript-configuration)에 자세한 설명이 있습니다.
- **맞게 쓴 호출에 오류가 표시될 때**: 편집기가 예전 타입을 아직 쓰고 있을 수 있습니다. 편집기의 TypeScript 서버를 다시 시작하세요.

### 실행 중 오류가 날 때 {#runtime-errors}

"Cannot read property" 같은 오류는 대개 앱에 네이티브 코드가 들어가지 않았을 때 납니다.

1. 앱의 `dependencies`에 `react-native-nitro-modules`가 있는지 확인하세요.
2. iOS에서는 `ios` 폴더에서 `pod install`을 다시 실행하세요.
3. 이전 빌드를 지우고 다시 빌드하세요. Android에서는 `android` 폴더에서 `./gradlew clean`을 실행하고, Xcode에서는 **Product > Clean Build Folder**를 선택합니다.

### 메서드를 찾을 수 없을 때 {#missing-methods}

1. 이름이 바뀐 메서드도 있으니 위의 표에서 예전 이름을 찾아보세요.
2. 표에 없으면 [API 레퍼런스](/ko/api/device-info)에서 필요한 값을 찾아보세요.
3. 그래도 없으면 [GitHub 이슈](https://github.com/l2hyunwoo/react-native-nitro-device-info/issues)를 등록해 주세요.

---

## expo-device와 expo-application에서 옮기기 {#migrating-from-expo-device}

`react-native-nitro-device-info/compat/expo`에는 `expo-device`, `expo-application`과 같은 이름과 타입이 있어서 import만 바꾸면 됩니다. 두 패키지에는 겹치는 이름이 없으므로 진입점 하나로 둘 다 대신할 수 있습니다.

### import만 바꾸기(권장) {#expo-drop-in}

먼저 [패키지를 설치](#1-install)하고 다음을 실행하세요.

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

`--expo`를 붙여도 `react-native-device-info` import는 함께 바뀝니다. `expo` 패키지는 없어도 됩니다. 앱에서 쓰는 API를 테스트한 뒤 이전 패키지를 제거하세요.

Expo와 마찬가지로 읽을 수 없는 값은 `null`입니다. 플랫폼이 지원하지 않는 메서드는 `ERR_UNAVAILABLE` 코드로 실패합니다.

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

TestFlight와 개발 빌드를 구분하려면 [`getInstallEnvironment()`](./application.md#getinstallenvironment-promiseinstallenvironment)를 쓰세요. Expo는 둘 다 `sandbox`로 알려 줍니다.

### 네이티브 API로 옮기기(선택) {#expo-native-path}

대부분의 값은 `DeviceInfoModule`에서도 읽을 수 있습니다.

### 주요 차이 {#key-differences-1}

| 항목 | expo-device | react-native-nitro-device-info |
| --- | --- | --- |
| 값 읽기 | 일부는 `await` 필요 | 대부분 `await` 없음 |
| 값이 없을 때 | `null` | `"unknown"`이나 `-1` 같은 [대체 값](/ko/api/#fallback-values) |
| Expo | 필요 | 필요 없음 |
| 네이티브 모듈 | Expo Modules | Nitro Modules(JSI) |

### API 대응표 {#api-migration-reference}

| expo-device | react-native-nitro-device-info | 참고 |
| --- | --- | --- |
| `Device.isDevice` | `!DeviceInfoModule.isEmulator` | `isEmulator`는 뜻이 반대 |
| `Device.brand` | `DeviceInfoModule.brand` | 동일 |
| `Device.manufacturer` | `DeviceInfoModule.manufacturer` | 동일 |
| `Device.modelName` | `DeviceInfoModule.model` | Android에서는 `deviceId` 사용 |
| `Device.modelId` | `DeviceInfoModule.deviceId` | iOS 전용 |
| `Device.designName` | `DeviceInfoModule.device` | Android 전용 |
| `Device.productName` | `DeviceInfoModule.product` | Android 전용 |
| `Device.deviceYearClass` | `DeviceInfoModule.deviceYearClass` | 동일 |
| `Device.totalMemory` | `DeviceInfoModule.totalMemory` | 동일 |
| `Device.supportedCpuArchitectures` | `DeviceInfoModule.supportedAbis` | 속성 이름 다름 |
| `Device.osName` | `DeviceInfoModule.systemName` | 속성 이름 다름 |
| `Device.osVersion` | `DeviceInfoModule.systemVersion` | 속성 이름 다름 |
| `Device.osBuildId` | `DeviceInfoModule.display` | iOS에서는 `buildId` 사용 |
| `Device.osInternalBuildId` | `DeviceInfoModule.buildId` | 속성 이름 다름 |
| `Device.osBuildFingerprint` | `DeviceInfoModule.fingerprint` | Android 전용 |
| `Device.platformApiLevel` | `DeviceInfoModule.apiLevel` | Android 전용 |
| `Device.deviceName` | `DeviceInfoModule.deviceName` | 동일 |
| `Device.deviceType` | `DeviceInfoModule.deviceType` | 숫자가 아니라 `"Handset"` 같은 문자열 |
| `Device.getDeviceTypeAsync()` | `DeviceInfoModule.deviceType` | `await` 없음 |
| `Device.getUptimeAsync()` | `DeviceInfoModule.getUptime()` | `await` 없음. 단위는 똑같이 밀리초 |
| `Device.isRootedExperimentalAsync()` | `DeviceInfoModule.isDeviceCompromised()` | `await` 없음. 검사 범위가 더 넓음 |
| `Device.isSideLoadingEnabledAsync()` | `DeviceInfoModule.isSideLoadingEnabled()` | `await` 없음. Android 전용 |
| `Device.getMaxMemoryAsync()` | `DeviceInfoModule.maxMemory` | `await` 없음. iOS에서도 값이 있음 |
| `Device.getPlatformFeaturesAsync()` | `DeviceInfoModule.systemAvailableFeatures` | `await` 없음. Android 전용 |
| `Device.hasPlatformFeatureAsync(feature)` | `DeviceInfoModule.hasSystemFeature(feature)` | `await` 없음. Android 전용 |

`expo-application`의 API는 다음과 같이 대응합니다.

| expo-application | react-native-nitro-device-info | 참고 |
| --- | --- | --- |
| `Application.applicationName` | `DeviceInfoModule.applicationName` | 동일 |
| `Application.applicationId` | `DeviceInfoModule.bundleId` | 속성 이름 다름 |
| `Application.nativeApplicationVersion` | `DeviceInfoModule.version` | 속성 이름 다름 |
| `Application.nativeBuildVersion` | `DeviceInfoModule.buildNumber` | 속성 이름 다름 |
| `Application.getAndroidId()` | `DeviceInfoModule.androidId` | 속성. Android 전용 |
| `Application.getIosIdForVendorAsync()` | `DeviceInfoModule.uniqueId` | `await` 없음. Android에서는 `ANDROID_ID` |
| `Application.getInstallReferrerAsync()` | `DeviceInfoModule.getInstallReferrer()` | 그대로 Promise. Android 전용 |
| `Application.getInstallationTimeAsync()` | `DeviceInfoModule.getFirstInstallTime()` | 그대로 Promise. `Date`가 아니라 밀리초 |
| `Application.getLastUpdateTimeAsync()` | `DeviceInfoModule.getLastUpdateTime()` | 그대로 Promise. `Date`가 아니라 밀리초 |
| `Application.getIosApplicationReleaseTypeAsync()` | `DeviceInfoModule.getInstallEnvironment()` | 그대로 Promise. [값이 다름](./application.md#getinstallenvironment-promiseinstallenvironment) |

### 옮기는 예제 {#migration-example}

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
import { Platform } from 'react-native';
import { DeviceInfoModule } from 'react-native-nitro-device-info';

function getDeviceInfo() {
  return {
    brand: DeviceInfoModule.brand,
    model:
      Platform.OS === 'android' ? DeviceInfoModule.deviceId : DeviceInfoModule.model,
    yearClass: DeviceInfoModule.deviceYearClass,
    totalMemory: DeviceInfoModule.totalMemory,
    deviceType: DeviceInfoModule.deviceType,
    isRooted: DeviceInfoModule.isDeviceCompromised(),
    canSideload: DeviceInfoModule.isSideLoadingEnabled(),
  };
}
```

### 플랫폼별 주의 사항 {#platform-specific-considerations}

#### 가동 시간 {#uptime-behavior}

`getUptime()`은 `expo-device`의 `getUptimeAsync()`처럼 밀리초를 반환하며, 기기가 깊은 절전에 들어간 시간은 세지 않습니다.

iOS의 `getUptime()`은 앱 이벤트 시간 측정에만 지원합니다. 경과 시간 측정, 타이머, 또는 `startupTime`으로 앱 이벤트 uptime을 절대 타임스탬프로 변환하는 용도입니다. 원시 가동 시간과 부팅 타임스탬프는 일반 기기 정보 데이터에 포함하지 마세요. 선언한 목적과 전송 제한은 [iOS 개인정보 매니페스트](../guide/getting-started.md#ios-privacy-manifest)를 참고하세요.

#### year class {#device-year-class}

이 라이브러리는 주로 RAM으로 year class를 추정합니다. iOS의 `expo-device`는 기기 모델별 표에서 찾으므로 값이 다를 수 있습니다. year class는 하드웨어가 고급 사양으로 평가됐을 것으로 추정하는 연도입니다.

#### 루팅·탈옥 탐지 {#rootjailbreak-detection}

- **expo-device**: `isRootedExperimentalAsync()` — 실험적 기본 검사
- **react-native-nitro-device-info**: `isDeviceCompromised()` — 종합 검사
  - Android: su 바이너리, 루팅 앱, 시스템 속성, test-keys 검사
  - iOS: Cydia, 탈옥 파일, 샌드박스 탈출, 의심 경로 검사

---

## react-native-carrier-info에서 옮기기 {#migrating-from-react-native-carrier-info}

`react-native-nitro-device-info`로도 통신사 정보를 읽을 수 있으므로 호출을 바꾼 뒤 `react-native-carrier-info`를 제거하면 됩니다. 먼저 [패키지를 설치](#1-install)하세요.

> [!WARNING]
> iOS 16.4 SDK 이상으로 빌드한 앱은 SIM이 있어도 iOS에서 실제 통신사 정보를 읽을 수 없습니다. iOS의 제한입니다. [통신사 정보](/ko/api/connectivity#carrier-information-7-apis)를 참고하세요.

### API 대응표 {#api-migration-reference-1}

이제 모두 `await` 없이 읽습니다.

| react-native-carrier-info | react-native-nitro-device-info | 참고 |
| --- | --- | --- |
| `await CarrierInfo.allowsVOIP()` | `DeviceInfoModule.carrierAllowsVOIP` | 속성 |
| `await CarrierInfo.carrierName()` | `DeviceInfoModule.getCarrierSync()` | 메서드 |
| `await CarrierInfo.isoCountryCode()` | `DeviceInfoModule.carrierIsoCountryCode` | 속성 |
| `await CarrierInfo.mobileCountryCode()` | `DeviceInfoModule.mobileCountryCode` | 속성 |
| `await CarrierInfo.mobileNetworkCode()` | `DeviceInfoModule.mobileNetworkCode` | 속성 |
| `await CarrierInfo.mobileNetworkOperator()` | `DeviceInfoModule.mobileNetworkOperator` | 속성 |

### 옮기는 예제 {#migration-example-1}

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

### 플랫폼 참고 사항 {#platform-notes}

- **`carrierAllowsVOIP`**: iOS에서는 위와 같은 이유로 실제 통신사 정책이 아닙니다. Android에는 이런 API가 없어서 항상 `true`입니다.
- **SIM 카드가 없을 때**: 문자열 속성은 `""`이고, iOS의 `getCarrierSync()`만 `"unknown"`입니다.

## 도움이 필요한 경우 {#need-help}

- [전체 API 레퍼런스](/ko/api/device-info)
- [타입 정의](/ko/api/types)
- [예제](/ko/examples/basic-usage)
- [GitHub 이슈](https://github.com/l2hyunwoo/react-native-nitro-device-info/issues)
