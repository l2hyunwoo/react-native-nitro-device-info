import { useState, useEffect } from 'react';
import { DeviceInfoModule } from '@nitro-device-info/react-native';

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
 * import { useIsWiredHeadphonesConnected } from '@nitro-device-info/react-native';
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
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    const updateStatus = () => {
      const connected = DeviceInfoModule.getIsWiredHeadphonesConnected();
      setIsConnected(prev => prev === connected ? prev : connected);
    };

    updateStatus();

    // Poll for changes (headphone events are instant, but polling is fallback)
    const intervalId = setInterval(updateStatus, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return isConnected;
}
