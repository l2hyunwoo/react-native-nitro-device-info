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
});
