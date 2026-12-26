import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), 'materialize.mjs');
const hosts = ['packages/react-native', 'packages/nitro-ui'];

// A git repository with the script, one shared file per platform, and one host file.
function setup(t) {
  const root = mkdtempSync(join(tmpdir(), 'materialize-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const path = (rel) => join(root, rel);
  const write = (rel, text) => {
    mkdirSync(dirname(path(rel)), { recursive: true });
    writeFileSync(path(rel), text);
  };
  mkdirSync(path('scripts'));
  copyFileSync(script, path('scripts/materialize.mjs'));
  write('packages/core/src/shared.ts', 'shared\n');
  write('packages/core/ios/Shared.swift', 'shared\n');
  write('packages/core/android/src/main/java/Shared.kt', 'shared\n');
  for (const host of hosts) {
    write(`${host}/src/host.ts`, 'host\n');
    write(`${host}/Package.swift`, 'let iosSources: [String] = [\n]\n');
  }
  const git = (...args) => execFileSync('git', args, { cwd: root });
  const run = (...args) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, ['scripts/materialize.mjs', ...args], {
      cwd: root,
      encoding: 'utf8',
    });
    return { status, output: stdout + stderr };
  };
  git('init', '-q');
  assert.equal(run().status, 0);
  git('add', '-A');
  return { path, write, git, run };
}

test('copies core files to every host and keeps host files', (t) => {
  const { path, run } = setup(t);
  for (const host of hosts) {
    for (const rel of ['src/shared.ts', 'ios/Shared.swift', 'android/src/main/java/Shared.kt']) {
      assert.equal(readFileSync(path(`${host}/${rel}`), 'utf8'), 'shared\n');
    }
    assert.equal(readFileSync(path(`${host}/src/host.ts`), 'utf8'), 'host\n');
  }
  assert.deepEqual(run('--check'), { status: 0, output: '' });
});

test('--check reports a missing or changed copy without writing', (t) => {
  const { path, write, run } = setup(t);
  write('packages/core/src/added.ts', 'added\n');
  write('packages/nitro-ui/ios/Shared.swift', 'edited\n');
  const { status, output } = run('--check');
  assert.equal(status, 1);
  assert.match(output, /packages\/react-native\/src\/added\.ts/);
  assert.match(output, /packages\/nitro-ui\/ios\/Shared\.swift/);
  assert.equal(existsSync(path('packages/react-native/src/added.ts')), false);
  assert.equal(run().status, 0);
  assert.equal(run('--check').status, 0);
});
