import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import jscodeshift from 'jscodeshift';
import type { API, FileInfo } from 'jscodeshift';
import transform, {
  SOURCE_MODULE,
  TARGET_MODULE,
  EXPO_TARGET_MODULE,
} from '../codemod/rewrite-imports';

const FIXTURES_DIR = path.join(__dirname, '__testfixtures__');

function parserForFile(file: string): 'tsx' | 'babel' {
  return file.endsWith('.ts') || file.endsWith('.tsx') ? 'tsx' : 'babel';
}

function buildApi(parser: 'tsx' | 'babel'): API {
  const j = jscodeshift.withParser(parser);
  return {
    j,
    jscodeshift: j,
    stats: () => {},
    report: () => {},
  };
}

function applyToFixture(inputFile: string): string {
  const parser = parserForFile(inputFile);
  const source = fs.readFileSync(
    path.join(FIXTURES_DIR, inputFile),
    'utf8'
  );
  const fileInfo: FileInfo = { path: inputFile, source };
  const result = transform(fileInfo, buildApi(parser), {});
  // Transform returns `undefined` when nothing changed.
  return typeof result === 'string' ? result : source;
}

function readOutput(outputFile: string): string {
  return fs.readFileSync(path.join(FIXTURES_DIR, outputFile), 'utf8');
}

const cases: Array<{ name: string; input: string; output: string }> = [
  {
    name: 'default import',
    input: 'default-import.input.tsx',
    output: 'default-import.output.tsx',
  },
  {
    name: 'named import',
    input: 'named-import.input.tsx',
    output: 'named-import.output.tsx',
  },
  {
    name: 'namespace import',
    input: 'namespace-import.input.tsx',
    output: 'namespace-import.output.tsx',
  },
  {
    name: 'CommonJS require',
    input: 'require-cjs.input.js',
    output: 'require-cjs.output.js',
  },
  {
    name: 're-export',
    input: 'reexport.input.ts',
    output: 'reexport.output.ts',
  },
];

describe('codemod: rewrite-imports', () => {
  it('exposes the source/target module constants', () => {
    expect(SOURCE_MODULE).toBe('react-native-device-info');
    expect(TARGET_MODULE).toBe('react-native-nitro-device-info/compat');
  });

  describe.each(cases)('$name', ({ input, output }) => {
    it('rewrites the specifier to match the output fixture', () => {
      const transformed = applyToFixture(input).trim();
      const expected = readOutput(output).trim();
      expect(transformed).toBe(expected);
    });

    it('no longer references the old module', () => {
      const transformed = applyToFixture(input);
      expect(transformed).not.toContain("'react-native-device-info'");
      expect(transformed).toContain(TARGET_MODULE);
    });
  });

  it('leaves unrelated imports and requires untouched', () => {
    const transformed = applyToFixture('unrelated.input.ts');
    expect(transformed).toBe(readOutput('unrelated.output.ts'));
    expect(transformed).toContain("'another-package'");
    expect(transformed).toContain("require('react-native')");
  });

  it('does not modify call sites', () => {
    const transformed = applyToFixture('default-import.input.tsx');
    // The call expression `DeviceInfo.getDeviceName()` must be preserved.
    expect(transformed).toContain('DeviceInfo.getDeviceName()');
    expect(transformed).not.toContain('.deviceName');
  });

  it('rewrites Expo imports only with the expo option', () => {
    const source = [
      "import * as Device from 'expo-device';",
      "export { applicationId } from 'expo-application';",
      "const { osName } = require('expo-device');",
      "import { getModel } from 'react-native-device-info';",
      "import Constants from 'expo-constants';",
    ].join('\n');
    const run = (options: object) =>
      transform({ path: 'a.ts', source }, buildApi('tsx'), options) as string;

    expect(run({})).toBe(source.replace(SOURCE_MODULE, TARGET_MODULE));
    expect(run({ expo: true })).toBe(
      source
        .replace(SOURCE_MODULE, TARGET_MODULE)
        .replace(/expo-(device|application)/g, EXPO_TARGET_MODULE)
    );
  });

  it('passes --expo through the migrate CLI', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nitro-migrate-'));
    const file = path.join(dir, 'a.ts');
    const migrate = (...flags: string[]) =>
      execFileSync(
        process.execPath,
        [path.join(__dirname, '../../bin/migrate.js'), 'migrate', dir, ...flags],
        { encoding: 'utf8' }
      );
    try {
      fs.writeFileSync(file, "import * as Device from 'expo-device';\n");
      expect(migrate()).toMatch(/Specifiers rewritten: 0/);
      expect(fs.readFileSync(file, 'utf8')).toContain("'expo-device'");
      expect(migrate('--expo')).toMatch(/Specifiers rewritten: 1/);
      expect(fs.readFileSync(file, 'utf8')).toContain(
        `'${EXPO_TARGET_MODULE}'`
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
