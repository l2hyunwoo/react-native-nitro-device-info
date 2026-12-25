import type * as Application from 'expo-application';
import type * as Device from 'expo-device';
import * as compat from '../compat/expo';

const device: typeof Device = compat;
const application: typeof Application = compat;

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const push: Same<
  compat.PushNotificationServiceEnvironment,
  Application.PushNotificationServiceEnvironment
> = true;
const store: Same<
  compat.AppleAppStoreEnvironment,
  Application.AppleAppStoreEnvironment
> = true;
const deviceType: Same<compat.DeviceType, Device.DeviceType> = true;

export { device, application, push, store, deviceType };
