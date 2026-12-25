import { DeviceInfoModule } from '@nitro-device-info/react-native';
import type { PowerState } from '../DeviceInfo.nitro';
import { useNativeEvent } from './useNativeEvent';

/**
 * Monitor comprehensive power state including battery level, charging status, and low power mode.
 *
 * Returns a Partial<PowerState> object containing:
 * - batteryLevel?: Battery charge level (0.0 to 1.0, or undefined when unavailable)
 * - batteryState?: Current charging state ('unknown', 'unplugged', 'charging', 'full')
 * - lowPowerMode?: Whether iOS Low Power Mode or Android Battery Saver is enabled
 *
 * @returns Partial<PowerState> object, or empty object during initial load
 *
 * @example
 * ```tsx
 * import { usePowerState } from '@nitro-device-info/react-native';
 *
 * function PowerStatus() {
 *   const powerState = usePowerState();
 *
 *   return (
 *     <View>
 *       <Text>Level: {powerState.batteryLevel === undefined
 *         ? 'unavailable'
 *         : `${Math.round(powerState.batteryLevel * 100)}%`}</Text>
 *       <Text>Status: {powerState.batteryState ?? 'unknown'}</Text>
 *       <Text>Low Power: {powerState.lowPowerMode ? 'Yes' : 'No'}</Text>
 *     </View>
 *   );
 * }
 * ```
 *
 * @platform iOS, Android
 */
export function usePowerState(): Partial<PowerState> {
  return useNativeEvent<Partial<PowerState>>(
    {},
    () => DeviceInfoModule.getPowerState(),
    (onChange) => DeviceInfoModule.addPowerStateListener(onChange)
  );
}
