import { DeviceInfoModule } from 'react-native-nitro-device-info';
import { useNativeEvent } from './useNativeEvent';

/**
 * Monitor wired headphone connection state.
 *
 * Returns true if wired headphones are connected (3.5mm jack or Lightning/USB-C adapter),
 * false if no wired headphones are connected.
 *
 * @returns true if wired headphones are connected, false otherwise
 *
 * @example
 * ```tsx
 * import { useIsWiredHeadphonesConnected } from 'react-native-nitro-device-info';
 *
 * function WiredAudioStatus() {
 *   const wiredConnected = useIsWiredHeadphonesConnected();
 *
 *   return (
 *     <Icon
 *       name={wiredConnected ? 'headphones' : 'headphones-off'}
 *       color={wiredConnected ? 'green' : 'gray'}
 *     />
 *   );
 * }
 * ```
 *
 * @platform iOS, Android
 */
export function useIsWiredHeadphonesConnected(): boolean {
  return useNativeEvent(
    false,
    () => DeviceInfoModule.getIsWiredHeadphonesConnected(),
    (onChange) =>
      DeviceInfoModule.addHeadphonesListener((state) =>
        onChange(state.wired)
      )
  );
}
