import { DeviceInfoModule } from '@nitro-device-info/react-native';
import { useNativeEvent } from './useNativeEvent';

/**
 * Monitor battery level changes.
 *
 * Returns the current battery level as a number between 0.0 and 1.0.
 * The value updates automatically when the battery level changes.
 *
 * @returns Battery level (0.0 to 1.0), or null during initial load or when unavailable
 *
 * @example
 * ```tsx
 * import { useBatteryLevel } from '@nitro-device-info/react-native';
 *
 * function BatteryIndicator() {
 *   const batteryLevel = useBatteryLevel();
 *
 *   if (batteryLevel === null) {
 *     return <Text>Loading...</Text>;
 *   }
 *
 *   return <Text>Battery: {Math.round(batteryLevel * 100)}%</Text>;
 * }
 * ```
 *
 * @platform iOS, Android
 */
export function useBatteryLevel(): number | null {
  return useNativeEvent<number | null>(
    null,
    () => toBatteryLevel(DeviceInfoModule.getBatteryLevel()),
    (onChange) =>
      DeviceInfoModule.addPowerStateListener((state) =>
        onChange(toBatteryLevel(state.batteryLevel))
      )
  );
}

function toBatteryLevel(level: number): number | null {
  return level >= 0 && level <= 1 ? level : null;
}
