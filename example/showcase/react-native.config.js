const path = require('path');
const pkg = require('../../packages/react-native/package.json');

module.exports = {
  dependencies: {
    [pkg.name]: {
      root: path.join(__dirname, '../../packages/react-native'),
    },
    'nitro-core': {
      // nitro-core ships no RN native code; RN CLI probes native folders before platform exclusions.
      root: path.dirname(require.resolve('nitro-core')),
      platforms: {
        ios: null,
        android: null,
      },
    },
  },
};
