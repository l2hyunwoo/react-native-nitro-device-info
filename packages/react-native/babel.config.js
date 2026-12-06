module.exports = {
  // Nitro v1 specs decorate `declare class`; parsing is enough because TS stripping removes it.
  parserOpts: { plugins: ['decorators'] },
  overrides: [
    {
      exclude: /\/node_modules\//,
      presets: ['module:react-native-builder-bob/babel-preset'],
    },
    {
      include: /\/node_modules\//,
      presets: ['module:@react-native/babel-preset'],
    },
  ],
};
