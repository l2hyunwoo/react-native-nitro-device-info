/**
 * Options for the @nitro-device-info/react-native Expo config plugin.
 *
 * Every option is opt-in and defaults to off — declaring permissions a user
 * does not need risks Play Store / App Store rejection.
 */
export type DeviceInfoPluginProps = {
  /**
   * Add the Android `READ_PHONE_STATE` permission so `serialNumber` can return
   * the real device serial on Android 8.0+ (`Build.getSerial()` is guarded by
   * this runtime permission). Without it, `serialNumber` returns `undefined`.
   *
   * `READ_PHONE_STATE` is a sensitive permission — only enable this if you
   * actually read `serialNumber`. The Play Data safety form asks about data, not
   * permissions: declare the serial number there if your app sends it off the
   * device or shares it with another app.
   *
   * @default false
   */
  enableSerialNumber?: boolean;

  /**
   * Declare the URL schemes that `isDeviceCompromised()` and
   * `verifyDeviceIntegrity()` look for on iOS (`LSApplicationQueriesSchemes`).
   * Without the declaration, the URL scheme check always finds nothing. The
   * other checks do not need it.
   *
   * iOS limits the number of declared schemes: 25 for apps built with the iOS
   * 27 SDK or later. This option uses five of them.
   *
   * @default false
   */
  enableJailbreakUrlSchemes?: boolean;
};
