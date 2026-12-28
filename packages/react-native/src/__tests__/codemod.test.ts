import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const CLI = path.join(__dirname, '../../bin/migrate.js');
const FIXTURES_DIR = path.join(__dirname, '__testfixtures__');
const fixtures = fs
  .readdirSync(FIXTURES_DIR)
  .filter(file => /\.input\.[jt]sx?$/.test(file));

let project: string;
const read = (file: string) =>
  fs.readFileSync(path.join(project, file), 'utf8');
const migrate = (...args: string[]) =>
  execFileSync(process.execPath, [CLI, 'migrate', project, ...args], {
    encoding: 'utf8',
  });

beforeEach(() => {
  project = fs.mkdtempSync(path.join(os.tmpdir(), 'nitro-migrate-'));
  for (const file of fixtures) {
    fs.copyFileSync(path.join(FIXTURES_DIR, file), path.join(project, file));
  }
});
afterEach(() => fs.rmSync(project, { recursive: true, force: true }));

describe('migrate CLI', () => {
  it('rewrites every fixture to match its output', () => {
    const summary = migrate();
    for (const file of fixtures) {
      const expected = path.join(
        FIXTURES_DIR,
        file.replace('.input.', '.output.')
      );
      expect(read(file)).toBe(fs.readFileSync(expected, 'utf8'));
    }
    expect(summary).toMatch(/Files changed: +5\n/);
    expect(summary).toMatch(/Specifiers rewritten: +6\n/);
    expect(summary).toMatch(/Files unchanged: +1\n/);
  });

  it('keeps quotes and leaves other references alone', () => {
    fs.writeFileSync(
      path.join(project, 'mixed.ts'),
      [
        'import {',
        '  getModel,',
        '} from "react-native-device-info";',
        "import type { PowerState } from 'react-native-device-info';",
        "import x from 'react-native-device-info-extra';",
        "const name = 'react-native-device-info';",
      ].join('\n')
    );
    migrate();
    expect(read('mixed.ts')).toBe(
      [
        'import {',
        '  getModel,',
        '} from "@nitro-device-info/react-native/compat";',
        "import type { PowerState } from '@nitro-device-info/react-native/compat';",
        "import x from 'react-native-device-info-extra';",
        "const name = 'react-native-device-info';",
      ].join('\n')
    );
  });

  it('rewrites Expo imports only with --expo', () => {
    const source = [
      "import * as Device from 'expo-device';",
      'export { applicationId } from "expo-application";',
      "const { osName } = require('expo-device');",
      "import { getModel } from 'react-native-device-info';",
      "import Constants from 'expo-constants';",
    ].join('\n');
    const compat = source.replace(
      'react-native-device-info',
      '@nitro-device-info/react-native/compat'
    );
    fs.writeFileSync(path.join(project, 'expo.ts'), source);

    migrate();
    expect(read('expo.ts')).toBe(compat);

    expect(migrate('--expo')).toMatch(/Specifiers rewritten: +3\n/);
    expect(read('expo.ts')).toBe(
      compat.replace(
        /expo-(device|application)/g,
        '@nitro-device-info/react-native/compat/expo'
      )
    );
  });

  it.each([
    [[], 'react-native-device-info'],
    [['--expo'], 'react-native-device-info expo-device expo-application'],
    [['--from-1x'], 'react-native-nitro-device-info'],
  ])('prints package names in the uninstall command with %j', (args, names) => {
    const output = migrate('--dry', ...args);
    expect(output.match(/npm uninstall .*/g)).toEqual([
      `npm uninstall ${names}`,
    ]);
  });

  it('skips dependencies, broken links, and all files on a dry run', () => {
    const source = "import 'react-native-device-info';\n";
    fs.mkdirSync(path.join(project, 'node_modules'));
    fs.writeFileSync(path.join(project, 'node_modules/dep.js'), source);
    fs.writeFileSync(path.join(project, 'app.js'), source);
    fs.symlinkSync('missing', path.join(project, 'broken.js'));

    expect(migrate('--dry')).toMatch(/Files changed: +6\n/);
    expect(read('app.js')).toBe(source);

    migrate();
    expect(read('node_modules/dep.js')).toBe(source);
    expect(read('app.js')).toBe(
      "import '@nitro-device-info/react-native/compat';\n"
    );
  });

  describe('--from-1x', () => {
    const source = [
      "import { DeviceInfoModule } from 'react-native-nitro-device-info';",
      "import type { PowerState } from 'react-native-nitro-device-info';",
      'export { getModel } from "react-native-nitro-device-info/compat";',
      "const Expo = require('react-native-nitro-device-info/compat/expo');",
      "const lazy = import('react-native-nitro-device-info');",
      "import 'react-native-nitro-device-info-extra';",
      "const id = DeviceInfoModule.androidId === 'unknown' ? null : 1;",
      'if (DeviceInfoModule.getBatteryLevel() < 0) hide();',
      'if (-1 !== DeviceInfoModule.maxMemory) show();',
      'const mouse = DeviceInfoModule.isMouseConnected;',
      'const { model } = DeviceInfoModule;',
      'track(DeviceInfoModule.deviceId);',
      'const board = DeviceInfoModule.board;',
      'const model2 = { model: 1 };',
    ].join('\n');
    const migrated = source.replace(
      /react-native-nitro-device-info(?!-extra)/g,
      '@nitro-device-info/react-native'
    );
    const lines = (output: string) =>
      [...output.matchAll(/app\.ts:(\d+) — `(\w+)`/g)].map((match) => [
        Number(match[1]),
        match[2],
      ]);
    const toCheck = [
      [7, 'androidId'],
      [8, 'getBatteryLevel'],
      [9, 'maxMemory'],
      [10, 'isMouseConnected'],
      [11, 'model'],
      [12, 'deviceId'],
    ];

    it('rewrites only import paths and lists the lines to check', () => {
      fs.writeFileSync(path.join(project, 'app.ts'), source);

      const first = migrate('--from-1x');
      expect(read('app.ts')).toBe(migrated);
      expect(first).toMatch(/Files changed: +1\n/);
      expect(first).toMatch(/Specifiers rewritten: +5\n/);
      expect(lines(first)).toEqual(toCheck);

      const second = migrate('--from-1x');
      expect(read('app.ts')).toBe(migrated);
      expect(second).toMatch(/Files changed: +0\n/);
      expect(lines(second)).toEqual(toCheck);
    });

    it('reports nothing in files that use only compat', () => {
      fs.writeFileSync(
        path.join(project, 'app.ts'),
        "import { getBatteryLevelSync } from 'react-native-nitro-device-info/compat';\nif (getBatteryLevelSync() === -1 || androidId === 'unknown') {}\n"
      );
      expect(migrate('--from-1x')).toMatch(/Lines to check \(not changed\): 0\n/);
    });
  });
});

describe('the list of APIs that 2.x changes', () => {
  const root = path.join(__dirname, '../../../..');
  const { UNDEFINED_APIS, REMOVED_APIS, MODEL_APIS } = require('../../bin/from-1x');
  const sorted = (names: Iterable<string>) => [...new Set(names)].sort();
  const all = [...UNDEFINED_APIS, ...REMOVED_APIS, ...Object.keys(MODEL_APIS)];

  it.each(['docs/docs/guide/v2.md', 'docs/docs/ko/guide/v2.md'])(
    'matches the table in %s',
    (file) => {
      const guide = fs.readFileSync(path.join(root, file), 'utf8');
      const table = guide
        .slice(
          guide.indexOf('{#values-that-changed}'),
          guide.indexOf('{#android-model-values}')
        )
        .split('\n')
        .filter((line) => line.startsWith('|'));
      const names = table.flatMap((row) =>
        [...row.split('|')[2]!.matchAll(/`(\w+)`/g)].map((match) => match[1]!)
      );
      expect(sorted(names)).toEqual(
        sorted(all.filter((name) => name !== 'batteryLevel'))
      );
    }
  );

  it('matches the public API changes', () => {
    const changes = JSON.parse(
      fs.readFileSync(path.join(root, 'scripts/public-api-changes.json'), 'utf8')
    );
    // An entry without a base is new in 2.x, so 1.x code cannot use it.
    const changed = Object.keys(changes).filter((key) => 'base' in changes[key]);
    const members = changed.flatMap(
      (key) => key.match(/^\. > (?:DeviceInfo|PowerState) > .* > (\w+)$/)?.[1] ?? []
    );
    // getPowerState changes through its return type, the model values only at run time.
    expect(sorted(members)).toEqual(
      sorted([...UNDEFINED_APIS, ...REMOVED_APIS].filter((name) => name !== 'getPowerState'))
    );
  });
});
