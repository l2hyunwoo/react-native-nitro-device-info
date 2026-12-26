import { execFileSync } from 'node:child_process';
import {
  androidEmulator,
  androidPlatform,
  physicalAndroidDevice,
} from '@react-native-harness/platform-android';
import {
  applePlatform,
  appleSimulator,
} from '@react-native-harness/platform-apple';

// CI environment detection - GitHub Actions sets CI=true
const isCI = process.env.CI === 'true';

// Every run names its device, so this file does not depend on one machine.
const runner =
  /--harnessRunner[= ](\S+)/.exec(process.argv.join(' '))?.[1] ?? 'ios';
const { ANDROID_SERIAL, SIM_DEVICE, SIM_OS } = process.env;

if (runner === 'ios' && !(SIM_DEVICE && SIM_OS)) {
  throw new Error(
    'Set SIM_DEVICE and SIM_OS to the name and iOS version of an existing simulator. ' +
      'List them with: xcrun simctl list devices available'
  );
}
if (runner === 'android' && !ANDROID_SERIAL) {
  throw new Error(
    'Set ANDROID_SERIAL to the serial of a running emulator or a connected device. ' +
      'List them with: adb devices'
  );
}

// Harness finds an emulator by its AVD name and a physical device by its model.
const androidDevice = () => {
  const adb = (...args) =>
    execFileSync('adb', ['-s', ANDROID_SERIAL, ...args], {
      encoding: 'utf8',
      timeout: 15000,
    }).trim();
  return ANDROID_SERIAL.startsWith('emulator-')
    ? androidEmulator(adb('emu', 'avd', 'name').split(/\r?\n/)[0])
    : physicalAndroidDevice(
        adb('shell', 'getprop', 'ro.product.manufacturer'),
        adb('shell', 'getprop', 'ro.product.model')
      );
};

/** @type {import('react-native-harness').HarnessConfig} */
const config = {
  entryPoint: './index.js',
  appRegistryComponentName: 'NitroDeviceInfoExample',
  bridgeTimeout: isCI ? 120000 : 60000,
  resetEnvironmentBetweenTestFiles: !isCI,

  // Only the platform in use needs a device.
  runners: [
    runner === 'ios'
      ? applePlatform({
          name: 'ios',
          device: appleSimulator(SIM_DEVICE, SIM_OS),
          bundleId: 'nitrodeviceinfo.example',
        })
      : androidPlatform({
          name: 'android',
          device: androidDevice(),
          bundleId: 'nitrodeviceinfo.example',
        }),
  ],
  defaultRunner: runner,
};

export default config;
