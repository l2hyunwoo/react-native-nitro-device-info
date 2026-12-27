import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const CLI = path.join(__dirname, '../../bin/migrate.js');

let app: string;
beforeEach(() => {
  app = fs.mkdtempSync(path.join(os.tmpdir(), 'nitro-check-'));
});
afterEach(() => fs.rmSync(app, { recursive: true, force: true }));

const run = (args: string[], files: Record<string, string>) => {
  for (const [file, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(app, file), content);
  }
  return spawnSync(process.execPath, [CLI, ...args], {
    cwd: app,
    encoding: 'utf8',
  });
};

const check = (files: Record<string, string>) => {
  const { status, stdout } = run(['check', '--json'], files);
  const result = JSON.parse(stdout);
  const found = result.findings.map(
    (finding: { file: string; line: number; rule: string }) =>
      `${finding.file}:${finding.line} ${finding.rule}`
  );
  return { status, found, errors: result.errors };
};

describe('check CLI', () => {
  it('finds changed values through every import style', () => {
    const { status, found } = check({
      'a.tsx': [
        "import DeviceInfo, { getUniqueId as readId } from 'react-native-device-info';",
        'const { getInstanceId } = DeviceInfo;',
        'export const load = () => [readId(), getInstanceId(), DeviceInfo?.getUserAgentSync()];',
      ].join('\n'),
      'b.js':
        "const info = require('@nitro-device-info/react-native/compat');\ninfo.default;\ninfo.getAppSetId();",
      'c.ts':
        "export { getInstallReferrerSync } from 'react-native-device-info';",
    });
    expect(status).toBe(1);
    expect(found).toEqual([
      'a.tsx:3 changed-value/getInstanceId',
      'a.tsx:3 changed-value/getUserAgentSync',
      'b.js:3 changed-value/getAppSetId',
      'c.ts:1 changed-value/getInstallReferrerSync',
      'a.tsx:3 changed-value/getUniqueId',
    ]);
  });

  it('ignores unchanged calls and the same names in other code', () => {
    const { status, found } = check({
      'a.ts': [
        "import { getModel, getUserAgent } from 'react-native-device-info';",
        "import { getUniqueId } from './id';",
        'getModel(); getUserAgent(); getUniqueId(); storage.getAppSetId();',
      ].join('\n'),
      'b.ts':
        "import { DeviceInfoModule } from '@nitro-device-info/react-native';\nDeviceInfoModule.uniqueId;",
    });
    expect(status).toBe(0);
    expect(found).toEqual([]);
  });

  it('follows casts, aliases, and dynamic imports', () => {
    const { found } = check({
      'a.ts': [
        "import DeviceInfo from 'react-native-device-info';",
        '(DeviceInfo as any).getAppSetId();',
        'const info = DeviceInfo; info.getInstanceId();',
        "const f = async () => { const { getUserAgentSync } = await import('react-native-device-info'); getUserAgentSync(); };",
        "require('react-native-device-info').getInstallReferrerSync();",
      ].join('\n'),
    });
    expect(found).toEqual([
      'a.ts:2 changed-value/getAppSetId',
      'a.ts:3 changed-value/getInstanceId',
      'a.ts:4 changed-value/getUserAgentSync',
      'a.ts:5 changed-value/getInstallReferrerSync',
    ]);
  });

  it('says where the app passes the module on', () => {
    const { status, found } = check({
      'a.ts': "export * from 'react-native-device-info';",
      'b.ts':
        "import DeviceInfo from 'react-native-device-info';\nexport default DeviceInfo;",
    });
    expect(status).toBe(0);
    expect(found).toEqual([
      'a.ts:1 calls-not-visible',
      'b.ts:2 calls-not-visible',
    ]);
  });

  it('ignores keys, types, and other variables with the same name', () => {
    const { status, found, errors } = check({
      'a.ts': [
        "import { getUniqueId } from 'react-native-device-info';",
        'interface Ids { getUniqueId(): string }',
        'class Repo { getUniqueId() {} }',
        'export const f = (getUniqueId: () => string) => getUniqueId();',
      ].join('\n'),
    });
    expect(status).toBe(0);
    expect(errors).toEqual([]);
    expect(found).toEqual([]);
  });

  it('does not depend on the order of declarations', () => {
    const { found } = check({
      'a.ts': [
        'function load() { const { getAppSetId } = info; return getAppSetId(); }',
        'const info = DeviceInfo;',
        "import DeviceInfo from 'react-native-device-info';",
      ].join('\n'),
      'b.js':
        "var info = require('react-native-device-info');\nvar info;\ninfo.getAppSetId();",
    });
    expect(found).toEqual([
      'a.ts:1 changed-value/getAppSetId',
      'b.js:3 changed-value/getAppSetId',
    ]);
  });

  it('stops following a name that is assigned again, and says so', () => {
    const { status, found, errors } = check({
      'a.ts': [
        "import { getAppSetId } from 'react-native-device-info';",
        'const local = function getAppSetId(again) { return again && getAppSetId(false); };',
        "let info = require('react-native-device-info');",
        'info = other;',
        'info.getInstanceId();',
      ].join('\n'),
    });
    expect(status).toBe(0);
    expect(errors).toEqual([]);
    expect(found).toEqual(['a.ts:4 calls-not-visible']);
  });

  it('keeps the value that a name has before it is assigned again', () => {
    const { found } = check({
      'a.ts': [
        "import DeviceInfo from 'react-native-device-info';",
        'let info = DeviceInfo;',
        'const read = info.getAppSetId;',
        'info.getInstanceId();',
        'info = other;',
        'info.getUniqueId();',
        'read();',
      ].join('\n'),
    });
    expect(found).toEqual([
      'a.ts:3 changed-value/getAppSetId',
      'a.ts:4 changed-value/getInstanceId',
      'a.ts:7 changed-value/getAppSetId',
      'a.ts:5 calls-not-visible',
    ]);
  });

  it('knows when a name gets its value', () => {
    const load = "require('react-native-device-info')";
    const { found, errors } = check({
      'again.js': `var info = ${load};\ninfo.getAppSetId();\nvar info = other;\ninfo.getInstanceId();`,
      'early.js': `let info;\ninfo?.getAppSetId();\ninfo = ${load};\ninfo.getInstanceId();`,
      'later.js': `let info = ${load};\nfunction read() { return info.getAppSetId(); }\ninfo = other;`,
      'setup.js': `let info;\nit('a', () => info.getAppSetId());\nbefore(() => { info = ${load}; });`,
    });
    expect(errors).toEqual([]);
    expect(found).toEqual([
      'again.js:2 changed-value/getAppSetId',
      'early.js:4 changed-value/getInstanceId',
      'setup.js:2 changed-value/getAppSetId',
      'early.js:3 calls-not-visible',
      'later.js:3 calls-not-visible',
      'setup.js:3 calls-not-visible',
    ]);
  });

  it('only reads files', () => {
    const source =
      "import { getAppSetId } from 'react-native-device-info';\ngetAppSetId();\n";
    const { stdout } = run(['check'], { 'a.ts': source });
    expect(stdout).toMatch(
      /^a\.ts:2:1 {2}error {2}changed-value\/getAppSetId\n.+\n {2}Fix: /
    );
    expect(fs.readdirSync(app)).toEqual(['a.ts']);
    expect(fs.readFileSync(path.join(app, 'a.ts'), 'utf8')).toBe(source);
  });

  it('exits with 2 when it cannot finish', () => {
    expect(run(['check', 'missing'], {}).status).toBe(2);
    expect(run(['check', '--dry'], {}).status).toBe(2);
    const broken = check({
      'broken.js': "import 'react-native-device-info';\nconst = 1;",
    });
    expect(broken.status).toBe(2);
    expect(broken.errors[0].file).toBe('broken.js');
  });

  it('lists the calls after a migration without failing it', () => {
    const { status, stdout } = run(['migrate'], {
      'a.ts':
        "import { getAppSetId } from 'react-native-device-info';\ngetAppSetId();\n",
    });
    expect(status).toBe(0);
    expect(stdout).toContain('a.ts:2:1  error  changed-value/getAppSetId');
  });
});
