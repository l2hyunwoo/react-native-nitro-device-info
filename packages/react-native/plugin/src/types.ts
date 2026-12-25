/**
 * Options for the @nitro-device-info/react-native Expo config plugin.
 *
 * Every native capability that needs an extra permission is opt-in and
 * defaults to off — declaring permissions a user does not need risks Play
 * Store / App Store rejection.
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
};
