const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const { createRequire } = require('node:module');
const os = require('node:os');
const path = require('node:path');
const { after, test } = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const packageDir = path.join(root, 'packages/react-native');
const { name, version } = require(path.join(packageDir, 'package.json'));
const { buildSync } = createRequire(
  path.join(root, 'example/showcase/package.json')
)('esbuild');
const consumer = fs.mkdtempSync(path.join(os.tmpdir(), 'nitro-web-package-'));
after(() => fs.rmSync(consumer, { recursive: true, force: true }));
fs.mkdirSync(path.dirname(path.join(consumer, 'node_modules', name)), {
  recursive: true,
});
execFileSync('tar', [
  '-xzf',
  path.join(
    packageDir,
    `${name.replace(/^@/, '').replace('/', '-')}-${version}.tgz`
  ),
  '-C',
  consumer,
]);
fs.renameSync(
  path.join(consumer, 'package'),
  path.join(consumer, 'node_modules', name)
);

function bundle(entry, platform = 'browser', conditions = []) {
  return buildSync({
    stdin: {
      contents: `export * from '${entry}';`,
      resolveDir: consumer,
    },
    bundle: true,
    write: false,
    metafile: true,
    platform,
    mainFields:
      platform === 'browser'
        ? ['browser', 'main']
        : ['react-native', 'browser', 'main'],
    conditions,
    format: 'cjs',
    tsconfigRaw: {},
    external: [
      'react',
      'react-native',
      'react-native-nitro-modules',
      'nitro-core',
    ],
  });
}

async function loadWeb(result, battery) {
  const effects = [];
  const states = [];
  const timers = [];
  const module = { exports: {} };
  vm.runInNewContext(result.outputFiles[0].text, {
    module,
    exports: module.exports,
    ...(battery && {
      navigator: { getBattery: () => Promise.resolve(battery) },
    }),
    setInterval: (callback) => timers.push(callback),
    require(id) {
      if (id === 'react-native') return { Platform: { OS: 'web' } };
      assert.equal(id, 'react', 'web package must not import Nitro bindings');
      return {
        useState(value) {
          const slot = states.length;
          states.push(value);
          return [
            value,
            (next) => {
              states[slot] =
                typeof next === 'function' ? next(states[slot]) : next;
            },
          ];
        },
        useEffect: (effect) => effects.push(effect),
      };
    },
  });
  await new Promise(setImmediate);
  return { api: module.exports, effects, states, timers };
}

for (const entry of [name, `${name}/compat`]) {
  for (const conditions of [[], ['source']]) {
    test(`${entry}: web hooks use the fallback (${conditions[0] || 'built'})`, async () => {
      const result = bundle(entry, 'browser', conditions);
      assert.equal(
        Object.keys(result.metafile.inputs).some((file) =>
          /\/(?:lib\/module\/index\.js|src\/index\.ts)$/.test(file)
        ),
        false,
        'internal imports must not select the native entry'
      );
      const listeners = new Set();
      const battery = {
        level: 0.5,
        charging: false,
        addEventListener: (_type, listener) => listeners.add(listener),
        removeEventListener: (_type, listener) => listeners.delete(listener),
      };
      const { api, effects, states, timers } = await loadWeb(result, battery);
      for (const hook of [
        'useBatteryLevel',
        'useBatteryLevelIsLow',
        'usePowerState',
        'useIsHeadphonesConnected',
        'useIsWiredHeadphonesConnected',
        'useIsBluetoothHeadphonesConnected',
        'useBrightness',
      ])
        api[hook]();
      const cleanups = effects.map((effect) => effect());
      assert.equal(states[0], 0.5);
      assert.equal(states[1], null);
      assert.equal(states[2].batteryLevel, 0.5);
      assert.equal(states[3], false);
      assert.equal(states[4], false);
      assert.equal(states[5], false);
      assert.equal(states[6], entry.endsWith('/compat') ? -1 : null);
      battery.level = 0.1;
      for (const listener of listeners) listener();
      assert.equal(states[0], 0.1);
      assert.equal(states[1], 0.1);
      assert.equal(states[2].batteryLevel, 0.1);
      if (entry.endsWith('/compat')) {
        assert.equal(await api.getBatteryLevel(), 0.1);
        assert.equal(api.getBatteryLevelSync(), 0.1);
      }
      assert.equal(timers.length, 0, 'hooks must not poll');
      assert.equal(listeners.size, 3);
      for (const cleanup of cleanups) cleanup();
      assert.equal(listeners.size, 0);
    });
  }
}

test('web entry remains import-safe without browser globals', async () => {
  const { api, effects, states } = await loadWeb(bundle(name));
  assert.equal(api.DeviceInfoModule.getBatteryLevel(), undefined);
  api.useBatteryLevel();
  const cleanup = effects[0]();
  assert.equal(states[0], null);
  cleanup();
});

for (const conditions of [[], ['source']]) {
  test(`${name}/compat/expo: import yields null constants (${conditions[0] || 'built'})`, async () => {
    const { api } = await loadWeb(
      bundle(`${name}/compat/expo`, 'browser', conditions)
    );
    assert.equal(api.isDevice, true);
    for (const key of ['brand', 'modelName', 'osVersion', 'applicationId'])
      assert.equal(api[key], null, key);
    await assert.rejects(api.getAppleStoreEnvironmentAsync(), {
      code: 'ERR_UNAVAILABLE',
    });
  });
}

for (const conditions of [[], ['source']]) {
  test(`server rendering can import the native entries (${conditions[0] || 'built'})`, async () => {
    // Bundle the installed Nitro packages: a stub would hide what they do at import.
    const load = (entry) => {
      const { outputFiles } = buildSync({
        stdin: { contents: `export * from '${entry}';`, resolveDir: consumer },
        bundle: true,
        write: false,
        platform: 'node',
        conditions,
        format: 'cjs',
        tsconfigRaw: {},
        nodePaths: [path.join(root, 'node_modules')],
        external: ['react', 'react-native'],
      });
      const module = { exports: {} };
      vm.runInNewContext(outputFiles[0].text, {
        module,
        exports: module.exports,
        require: (id) =>
          id === 'react-native'
            ? { Platform: { OS: 'web' }, NativeModules: {} }
            : require(id),
      });
      return module.exports;
    };

    const api = load(name);
    for (const read of [
      () => api.DeviceInfoModule.model,
      () => api.createDeviceInfo(),
      () => load(`${name}/compat`).getModel(),
    ])
      assert.throws(read, /NitroModules are not yet supported on web/);

    const expo = load(`${name}/compat/expo`);
    assert.equal(expo.isDevice, true);
    assert.equal(expo.modelName, null);
  });
}

for (const [platform, conditions] of [
  ['node', []],
  ['neutral', ['react-native']],
  ['neutral', ['react-native', 'source']],
]) {
  test(`native resolution retains native imports (${platform}, ${conditions})`, () => {
    for (const entry of [name, `${name}/compat`, `${name}/compat/expo`]) {
      const inputs = Object.keys(
        bundle(entry, platform, conditions).metafile.inputs
      );
      assert.ok(
        inputs.some((file) =>
          /\/(?:lib\/module\/index\.js|src\/index\.ts)$/.test(file)
        )
      );
      assert.equal(
        inputs.some((file) => /\/index\.web\.[jt]s$/.test(file)),
        false
      );
    }
  });
}
