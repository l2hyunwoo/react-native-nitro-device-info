const path = require('path');

module.exports = {
  dependencies: {
    'react-native-nitro-device-info': {
      root: path.join(
        __dirname,
        '../../../packages/react-native-nitro-device-info'
      ),
      platforms: { ios: {}, android: null },
    },
  },
};
