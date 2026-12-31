const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const root = path.resolve(__dirname, '../../..');
const library = path.join(root, 'packages/react-native');
const ownModules = path.join(__dirname, 'node_modules') + path.sep;

module.exports = mergeConfig(getDefaultConfig(__dirname), {
  watchFolders: [
    library,
    path.join(root, 'packages/core'),
    path.join(root, 'example/showcase/src/smoke'),
    path.join(root, 'example-shared'),
  ],
  resolver: {
    extraNodeModules: { '@nitro-device-info/react-native': library },
    // The library and the smoke runner live outside this app. Without this, they
    // would load react-native from the monorepo instead of react-native-tvos.
    resolveRequest: (context, moduleName, platform) => {
      const isPackage = !/^[./#]/.test(moduleName);
      const isOutside = !context.originModulePath.startsWith(ownModules);
      return context.resolveRequest(
        isPackage && isOutside
          ? { ...context, originModulePath: path.join(__dirname, 'index.js') }
          : context,
        moduleName,
        platform
      );
    },
  },
});
