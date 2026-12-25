import { DeviceInfoModule } from '@nitro-device-info/react-native';
import { useNativeEvent } from './useNativeEvent';

/**
 * Monitor screen brightness changes (iOS only).
 *
 * Returns the current screen brightness as a number between 0.0 and 1.0 on iOS.
 * On Android, returns null because brightness is not available.
 *
 * @returns Brightness level (0.0-1.0) on iOS, or null during initial load and on Android
 *
 * @platform iOS only (returns null on Android)
 *
 * @example
 * ```tsx
 * import { useBrightness } from '@nitro-device-info/react-native';
 *
 * function BrightnessIndicator() {
 *   const brightness = useBrightness();
 *
 *   if (brightness === null) {
 *     return <Text>Brightness is not available</Text>;
 *   }
 *
 *   return <Text>Brightness: {Math.round(brightness * 100)}%</Text>;
 * }
 * ```
 */
export function useBrightness(): number | null {
  return useNativeEvent<number | null>(
    null,
    () => DeviceInfoModule.getBrightness() ?? null,
    (onChange) => DeviceInfoModule.addBrightnessListener(onChange)
  );
}
