import { DeviceInfoModule } from '@nitro-device-info/react-native';
import { useNativeEvent } from './useNativeEvent';
import { isLowBatteryLevel } from './utils';

/**
 * Monitor for low battery conditions.
 *
 * Returns the battery level only when it drops below the platform-specific threshold:
 * - iOS: 20% (matches iOS low power mode trigger)
 * - Android: 15% (matches Android low battery warning)
 *
 * When the battery is above the threshold or unavailable, returns null.
 *
 * @returns Battery level when low, or null if not low or unavailable
 *
 * @example
 * ```tsx
 * import { useBatteryLevelIsLow } from '@nitro-device-info/react-native';
 *
 * function LowBatteryWarning() {
 *   const lowBattery = useBatteryLevelIsLow();
 *
 *   if (lowBattery !== null) {
 *     return (
 *       <View style={styles.warning}>
 *         <Text>Low Battery: {Math.round(lowBattery * 100)}%</Text>
 *       </View>
 *     );
 *   }
 *
 *   return null;
 * }
 * ```
 *
 * @platform iOS, Android
 */
export function useBatteryLevelIsLow(): number | null {
  return useNativeEvent<number | null>(
    null,
    () => toLowLevel(DeviceInfoModule.getBatteryLevel()),
    (onChange) =>
      DeviceInfoModule.addPowerStateListener((state) =>
        onChange(toLowLevel(state.batteryLevel))
      )
  );
}

function toLowLevel(level: number | undefined): number | null {
  return level !== undefined && isLowBatteryLevel(level) ? level : null;
}
