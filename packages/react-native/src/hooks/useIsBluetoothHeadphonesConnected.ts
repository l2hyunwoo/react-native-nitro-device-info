import { DeviceInfoModule } from '@nitro-device-info/react-native';
import { useNativeEvent } from './useNativeEvent';

/**
 * Monitor Bluetooth headphone/audio device connection state.
 *
 * Returns true if Bluetooth audio devices are connected (headphones, earbuds, speakers),
 * false if no Bluetooth audio devices are connected.
 *
 * @returns true if Bluetooth audio devices are connected, false otherwise
 *
 * @example
 * ```tsx
 * import { useIsBluetoothHeadphonesConnected } from '@nitro-device-info/react-native';
 *
 * function BluetoothAudioStatus() {
 *   const bluetoothConnected = useIsBluetoothHeadphonesConnected();
 *
 *   return (
 *     <Icon
 *       name="bluetooth"
 *       color={bluetoothConnected ? 'blue' : 'gray'}
 *     />
 *   );
 * }
 * ```
 *
 * @platform iOS, Android
 */
export function useIsBluetoothHeadphonesConnected(): boolean {
  return useNativeEvent(
    false,
    () => DeviceInfoModule.getIsBluetoothHeadphonesConnected(),
    (onChange) =>
      DeviceInfoModule.addHeadphonesListener((state) =>
        onChange(state.bluetooth)
      )
  );
}
