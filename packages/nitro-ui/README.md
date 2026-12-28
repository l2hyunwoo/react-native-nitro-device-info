# @nitro-device-info/nitro-ui

Device information for NitroUI apps on Nitro v1. It has the same `DeviceInfoModule` API and runtime hooks as `@nitro-device-info/react-native`.

```sh
bun add @nitro-device-info/nitro-ui@next
```

`nitro-ui prepare` links the package automatically. Rebuild the app after you install it. Requires `nitro-ui-core` `>=0.8.0 <0.9.0` and iOS 16.0 or later.

On Android, `nitroUI.android.activityInitializer` in this package's `package.json` registers `com.margelo.nitro.nitrodeviceinfo.HostContext`. The NitroUI runtime calls it for each `NitroActivity`, so no app code is necessary.

```ts
import { DeviceInfoModule } from '@nitro-device-info/nitro-ui';

const model = DeviceInfoModule.model;
```

On iOS, the URL scheme check of `isDeviceCompromised()` and `verifyDeviceIntegrity()` always finds nothing until your app [declares five schemes in `Info.plist`](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/device-integrity#declare-the-url-schemes). The other checks run without it.

See the [2.x guide](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/docs/docs/guide/v2.md) for the version table.
