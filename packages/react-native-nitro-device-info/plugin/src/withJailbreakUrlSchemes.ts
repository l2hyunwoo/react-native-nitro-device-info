import { type ConfigPlugin, withInfoPlist } from '@expo/config-plugins';

/** The schemes that `checkJailbreakUrlSchemes()` in `DeviceInfo+Security.swift` looks for. */
const SCHEMES = ['cydia', 'sileo', 'zbra', 'filza', 'activator'];

/** Adds the schemes to `LSApplicationQueriesSchemes` and keeps the ones that the app declares. */
export const withJailbreakUrlSchemes: ConfigPlugin = (config) =>
  withInfoPlist(config, (mod) => {
    const declared = mod.modResults.LSApplicationQueriesSchemes ?? [];
    if (!Array.isArray(declared)) {
      throw new Error(
        'enableJailbreakUrlSchemes: LSApplicationQueriesSchemes in Info.plist must be an array of strings.'
      );
    }
    mod.modResults.LSApplicationQueriesSchemes = [...new Set([...declared, ...SCHEMES])];
    return mod;
  });
