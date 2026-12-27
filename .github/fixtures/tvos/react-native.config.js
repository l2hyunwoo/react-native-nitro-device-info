const path = require('path');

module.exports = {
  dependencies: {
    '@nitro-device-info/react-native': {
      root: path.join(__dirname, '../../../packages/react-native'),
      platforms: { ios: {}, android: null },
    },
    'nitro-core': {
      // nitro-core ships no RN native code; RN CLI probes native folders before platform exclusions.
      root: path.dirname(require.resolve('nitro-core')),
      platforms: { ios: null, android: null },
    },
  },
};
