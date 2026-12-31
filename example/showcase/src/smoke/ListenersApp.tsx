// Device side of scripts/listeners-e2e.mjs. Metro serves this instead of src/App when
// started with NITRO_SMOKE=listeners (see metro.config.js). The commands are in
// example-shared/listeners.ts.
import { useEffect, useState } from 'react';
import { DevSettings, Text, TurboModuleRegistry } from 'react-native';
import * as DeviceInfo from '@nitro-device-info/react-native';
import {
  createListeners,
  HOOK_NAMES,
} from '../../../../example-shared/listeners';

const { scriptURL } = (
  TurboModuleRegistry.getEnforcing('SourceCode') as any
).getConstants() as { scriptURL: string };
const { post, serve } = createListeners({
  devServerPort: Number(scriptURL.match(/^https?:\/\/[^/]+:(\d+)\//)![1]),
  device: DeviceInfo.DeviceInfoModule,
  createDeviceInfo: DeviceInfo.createDeviceInfo,
});

function HookProbe({ name }: { name: (typeof HOOK_NAMES)[number] }) {
  const value = DeviceInfo[name]();
  useEffect(() => {
    post('hook', name, value);
  }, [name, value]);
  return null;
}

export default function ListenersApp() {
  const [hooks, setHooks] = useState(false);

  useEffect(() => serve(setHooks, () => DevSettings.reload()), []);

  return (
    <>
      <Text style={{ marginTop: 80, textAlign: 'center' }}>LISTENERS</Text>
      {hooks && HOOK_NAMES.map((name) => <HookProbe key={name} name={name} />)}
    </>
  );
}
