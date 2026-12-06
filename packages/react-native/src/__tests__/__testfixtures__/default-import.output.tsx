import DeviceInfo from '@nitro-device-info/react-native/compat';

export function getName() {
  return DeviceInfo.getDeviceName();
}
