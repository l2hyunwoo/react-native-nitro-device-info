module.exports = {
  // Nitro v1 specs decorate `declare class`; the library source is bundled from src.
  parserOpts: { plugins: ['decorators'] },
  presets: ['module:@react-native/babel-preset'],
};
