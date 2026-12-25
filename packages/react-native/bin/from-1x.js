'use strict';

/** What `migrate --from-1x` rewrites and reports. Reported code is never changed. */

const TARGETS = {
  'react-native-nitro-device-info': '@nitro-device-info/react-native',
  'react-native-nitro-device-info/compat':
    '@nitro-device-info/react-native/compat',
  'react-native-nitro-device-info/compat/expo':
    '@nitro-device-info/react-native/compat/expo',
};
const SPECIFIER =
  /(\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)(['"])(react-native-nitro-device-info(?:\/compat(?:\/expo)?)?)\2/g;
const ROOT_IMPORT =
  /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)(['"])(?:react-native-nitro-device-info|@nitro-device-info\/react-native)\1/;

// Without a value, 1.x returned a placeholder and 2.x returns undefined.
const UNDEFINED_APIS = [
  'androidId',
  'apiLevel',
  'apiLevelFull',
  'baseOs',
  'batteryLevel',
  'board',
  'bootloader',
  'buildId',
  'carrierAllowsVOIP',
  'carrierIsoCountryCode',
  'codename',
  'device',
  'deviceName',
  'deviceYearClass',
  'display',
  'fingerprint',
  'firstInstallTimeSync',
  'getAvailableMemory',
  'getBatteryCycleCount',
  'getBatteryLevel',
  'getBrightness',
  'getCarrier',
  'getCarrierSync',
  'getFirstInstallTime',
  'getFreeDiskStorage',
  'getFreeDiskStorageOld',
  'getHasNotch',
  'getInstallReferrer',
  'getIpAddress',
  'getIpAddressSync',
  'getIsAirplaneMode',
  'getIsDeveloperOptionsEnabled',
  'getLastUpdateTime',
  'getMacAddress',
  'getMacAddressSync',
  'getMaxRefreshRate',
  'getPowerState',
  'getRefreshRate',
  'getThermalHeadroom',
  'getUsedMemory',
  'getUserAgent',
  'getWebViewVersion',
  'hardware',
  'host',
  'incremental',
  'installerPackageName',
  'lastUpdateTimeSync',
  'maxMemory',
  'mediaPerformanceClass',
  'mobileCountryCode',
  'mobileNetworkCode',
  'mobileNetworkOperator',
  'previewSdkInt',
  'product',
  'radioVersion',
  'securityPatch',
  'serialNumber',
  'socManufacturer',
  'socModel',
  'syncUniqueId',
  'tags',
  'totalDiskCapacity',
  'totalDiskCapacityOld',
  'type',
  'uniqueId',
];
const REMOVED_APIS = [
  'hostNames',
  'isKeyboardConnected',
  'isMouseConnected',
  'isTabletMode',
];
const MODEL_APIS = {
  model: 'is Build.MODEL on Android in 2.x; read `device` for the 1.x value',
  deviceId: 'is Build.BOARD on Android in 2.x; read `model` for the 1.x value',
};

const PLACEHOLDER =
  /(['"])(?:unknown|--|65535|02:00:00:00:00:00)?\1|[=<>]\s*-1\b|-1\s*[=!<>]|<\s*0(?![.\w])|>=?\s*0(?![.\w])/;
const word = (names) => new RegExp(`\\b(${names.join('|')})\\b`, 'g');
const undefinedApi = word(UNDEFINED_APIS);
const removedApi = word(REMOVED_APIS);
const modelApi = word(Object.keys(MODEL_APIS));

/** True for `x.name` and for `{ name } = ...DeviceInfo...`, not for an unrelated variable. */
function isMember(line, index) {
  return (
    line[index - 1] === '.' ||
    (/[{,]\s*$/.test(line.slice(0, index)) &&
      /\}\s*=.*DeviceInfo/.test(line.slice(index)))
  );
}

/** Lines to check by hand: `[{ line, reason }]`. */
function findChanges(source) {
  if (!ROOT_IMPORT.test(source)) return [];
  return source.split('\n').flatMap((text, index) => {
    const names = (pattern, accept = () => true) => [
      ...new Set(
        [...text.matchAll(pattern)]
          .filter((match) => accept(match.index))
          .map((match) => match[1])
      ),
    ];
    const reasons = [
      ...(PLACEHOLDER.test(text)
        ? names(undefinedApi).map(
            (name) => `\`${name}\` is undefined without a value in 2.x`
          )
        : []),
      ...names(removedApi).map((name) => `\`${name}\` does not exist in 2.x`),
      ...names(modelApi, (at) => isMember(text, at)).map(
        (name) => `\`${name}\` ${MODEL_APIS[name]}`
      ),
    ];
    return reasons.map((reason) => ({ line: index + 1, reason }));
  });
}

module.exports = {
  TARGETS,
  SPECIFIER,
  UNDEFINED_APIS,
  REMOVED_APIS,
  MODEL_APIS,
  findChanges,
};
