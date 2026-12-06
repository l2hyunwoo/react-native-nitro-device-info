import { OS } from '../platform';

/**
 * Low battery threshold constants by platform
 * - iOS: 20% (matches iOS low power mode trigger)
 * - Android: 15% (matches Android low battery warning)
 */
export const LOW_BATTERY_THRESHOLD = OS === 'android' ? 0.15 : 0.2;

/**
 * Check if a battery level is considered "low" based on platform-specific thresholds
 *
 * @param level Battery level (0.0 to 1.0)
 * @returns true if a valid battery reading is below the platform-specific threshold
 */
export function isLowBatteryLevel(level: number): boolean {
  return level >= 0 && level <= 1 && level < LOW_BATTERY_THRESHOLD;
}

/**
 * Calls `read` now and every `intervalMs` until the returned cleanup runs.
 * A throwing read stops the polling: an error thrown from a timer callback
 * is uncaught and can end the app on some hosts (for example a NitroUI app on
 * Android without an application context).
 */
export function startPolling(read: () => void, intervalMs: number): () => void {
  let id: ReturnType<typeof setInterval> | undefined;
  let stopped = false;
  const tick = () => {
    try {
      read();
    } catch (error) {
      stopped = true;
      clearInterval(id);
      console.error(error);
    }
  };
  tick();
  if (!stopped) id = setInterval(tick, intervalMs);
  return () => clearInterval(id);
}
