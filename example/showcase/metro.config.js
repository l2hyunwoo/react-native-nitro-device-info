const path = require('path');
const { getDefaultConfig } = require('@react-native/metro-config');
const { withMetroConfig } = require('react-native-monorepo-config');

const root = path.resolve(__dirname, '../..');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const baseConfig = withMetroConfig(getDefaultConfig(__dirname), {
  root,
  dirname: __dirname,
});

baseConfig.resolver.nodeModulesPaths = [path.join(__dirname, 'node_modules')];

// scripts/smoke.sh starts Metro with NITRO_SMOKE=1 so the debug app loads the
// smoke runner in place of the showcase UI without native or index.js changes.
// scripts/listeners-e2e.mjs uses NITRO_SMOKE=listeners the same way.
const smokeEntry = {
  1: './src/smoke/SmokeApp',
  listeners: './src/smoke/ListenersApp',
}[process.env.NITRO_SMOKE];
if (smokeEntry) {
  const indexPath = path.join(__dirname, 'index.js');
  const resolve = baseConfig.resolver.resolveRequest;
  baseConfig.resolver.resolveRequest = (context, moduleName, platform) =>
    (resolve ?? context.resolveRequest)(
      context,
      moduleName === './src/App' && context.originModulePath === indexPath
        ? smokeEntry
        : moduleName,
      platform
    );
}

module.exports = baseConfig;
