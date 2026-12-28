import { readFileSync } from 'fs';
import { join } from 'path';

import withDeviceInfo from '../../plugin/src/withDeviceInfo';

const swift = readFileSync(
  join(__dirname, '../../ios/DeviceInfo+Security.swift'),
  'utf8'
);
const schemesInCode = [...swift.matchAll(/"([a-z][a-z0-9+.-]*):\/\/"/g)].map(
  ([, scheme]) => scheme!
);

/** The Info.plist that the plugin writes for an app that has `infoPlist`. */
async function applyToInfoPlist(props: object, infoPlist: object) {
  const app = {
    name: 'app',
    slug: 'app',
    _internal: { projectRoot: __dirname },
  };
  const config = withDeviceInfo(app, props) as any;
  const mod = config.mods?.ios?.infoPlist;
  if (!mod) return infoPlist;
  const result = await mod({
    ...config,
    modRequest: {},
    modResults: infoPlist,
  });
  return result.modResults;
}

test('does not change Info.plist by default', async () => {
  expect(await applyToInfoPlist({}, {})).toEqual({});
  expect(await applyToInfoPlist({ enableSerialNumber: true }, {})).toEqual({});
});

test('enableJailbreakUrlSchemes declares the schemes that the code looks for', async () => {
  const plist = await applyToInfoPlist({ enableJailbreakUrlSchemes: true }, {});
  expect(schemesInCode).toHaveLength(5);
  expect(plist).toEqual({ LSApplicationQueriesSchemes: schemesInCode });
});

test('enableJailbreakUrlSchemes keeps the schemes of the app and adds none twice', async () => {
  const props = { enableJailbreakUrlSchemes: true };
  const once = await applyToInfoPlist(props, {
    LSApplicationQueriesSchemes: ['myapp', 'sileo'],
  });
  const twice = await applyToInfoPlist(props, once);
  expect(twice).toEqual(once);
  expect(once).toEqual({
    LSApplicationQueriesSchemes: [
      'myapp',
      'sileo',
      ...schemesInCode.filter((scheme) => scheme !== 'sileo'),
    ],
  });
});

test('enableJailbreakUrlSchemes rejects a value that is not an array', async () => {
  await expect(
    applyToInfoPlist(
      { enableJailbreakUrlSchemes: true },
      { LSApplicationQueriesSchemes: 'myapp' }
    )
  ).rejects.toThrow('LSApplicationQueriesSchemes');
});
