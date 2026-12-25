import { DeviceInfoModule } from '@nitro-device-info/react-native';
import { useNativeEvent } from './useNativeEvent';

/**
 * Monitor headphone connection state (wired or Bluetooth).
 *
 * Returns true if any headphones are connected (wired or Bluetooth),
 * false if no headphones are connected.
 *
 * @returns true if any headphones are connected, false otherwise
 *
 * @example
 * ```tsx
 * import { useIsHeadphonesConnected } from '@nitro-device-info/react-native';
 *
 * function AudioOutput() {
 *   const headphonesConnected = useIsHeadphonesConnected();
 *
 *   return (
 *     <Text>
 *       Audio: {headphonesConnected ? 'Headphones' : 'Speaker'}
 *     </Text>
 *   );
 * }
 * ```
 *
 * @platform iOS, Android
 */
export function useIsHeadphonesConnected(): boolean {
  return useNativeEvent(
    false,
    () => DeviceInfoModule.getIsHeadphonesConnected(),
    (onChange) =>
      DeviceInfoModule.addHeadphonesListener((state) =>
        onChange(state.wired || state.bluetooth)
      )
  );
}
