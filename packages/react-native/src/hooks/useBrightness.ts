import { DeviceInfoModule } from '@nitro-device-info/react-native';
import { OS } from '../platform';
import { useNativeEvent } from './useNativeEvent';

/**
 * Monitor screen brightness changes (iOS only).
 *
 * Returns the current screen brightness as a number between 0.0 and 1.0 on iOS.
 * On Android, returns -1 as brightness monitoring is not supported.
 *
 * @returns Brightness level (0.0-1.0) on iOS, -1 on Android, or null during initial load
 *
 * @platform iOS only (returns -1 on Android)
 *
 * @example
 * ```tsx
 * import { useBrightness } from '@nitro-device-info/react-native';
 * import { Platform } from 'react-native';
 *
 * function BrightnessIndicator() {
 *   const brightness = useBrightness();
 *
 *   if (brightness === null) {
 *     return <Text>Loading...</Text>;
 *   }
 *
 *   if (brightness < 0) {
 *     return <Text>Brightness monitoring not supported</Text>;
 *   }
 *
 *   return <Text>Brightness: {Math.round(brightness * 100)}%</Text>;
 * }
 * ```
 */
export function useBrightness(): number | null {
  return useNativeEvent<number | null>(
    null,
    // -1 is the documented Android value; the native getter is not needed for it.
    () => (OS === 'android' ? -1 : DeviceInfoModule.getBrightness()),
    (onChange) => DeviceInfoModule.addBrightnessListener(onChange)
  );
}
