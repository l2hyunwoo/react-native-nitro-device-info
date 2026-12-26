// Device side of scripts/listeners-e2e.mjs nitro-ui. The dev server serves this file
// instead of src/index.tsx. The commands are in example-shared/listeners.ts.
import { useEffect, useState } from 'react';
import { DevBundles } from 'nitro-ui-dev';
import { Application, registerApp, Text, View } from 'nitro-ui-renderer';
import * as DeviceInfo from '@nitro-device-info/nitro-ui';
import { createListeners, HOOK_NAMES } from '../../example-shared/listeners';

const { post, serve } = createListeners({
  devServerPort: Number(DevBundles.getServerURL().match(/:(\d+)/)![1]),
  device: DeviceInfo.DeviceInfoModule,
  createDeviceInfo: DeviceInfo.createDeviceInfo,
});

function reload() {
  // Otherwise a Debug build can open the dev launcher instead of this screen.
  DevBundles.openAfterRestart(DevBundles.getServerURL());
  Application.reloadRuntime();
}

// React Compiler recognizes the hook by the `use` prefix of the prop. It treats `DeviceInfo[name]()` as a plain call.
function HookProbe({
  name,
  useValue,
}: {
  name: string;
  useValue: () => unknown;
}) {
  const value = useValue();
  useEffect(() => {
    post('hook', name, value);
  }, [name, value]);
  return null;
}

function ListenersApp() {
  const [hooks, setHooks] = useState(false);

  useEffect(() => serve(setHooks, reload), []);

  return (
    <View layout={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>LISTENERS</Text>
      {hooks &&
        HOOK_NAMES.map((name) => (
          <HookProbe key={name} name={name} useValue={DeviceInfo[name]} />
        ))}
    </View>
  );
}

registerApp(ListenersApp);
