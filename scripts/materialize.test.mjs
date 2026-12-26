import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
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

test('removes the copies of a file deleted from core', (t) => {
  const { path, run } = setup(t);
  rmSync(path('packages/core/ios/Shared.swift'));
  const check = run('--check');
  assert.equal(check.status, 1);
  for (const host of hosts) {
    assert.ok(check.output.includes(`${host}/ios/Shared.swift`));
    assert.equal(existsSync(path(`${host}/ios/Shared.swift`)), true);
  }
  const { status, output } = run();
  assert.equal(status, 0);
  for (const host of hosts) {
    assert.ok(output.includes(`${host}/ios/Shared.swift`));
    assert.equal(existsSync(path(`${host}/ios/Shared.swift`)), false);
  }
  assert.deepEqual(run('--check'), { status: 0, output: '' });
});

test('replaces the copies of a file renamed in core', (t) => {
  const { path, git, run } = setup(t);
  // Only the case changes, so on macOS the old and new names are the same file.
  renameSync(path('packages/core/src/shared.ts'), path('packages/core/src/Shared.ts'));
  renameSync(path('packages/core/ios/Shared.swift'), path('packages/core/ios/Renamed.swift'));
  assert.equal(run('--check').status, 1);
  assert.equal(run().status, 0);
  for (const host of hosts) {
    assert.equal(readFileSync(path(`${host}/src/Shared.ts`), 'utf8'), 'shared\n');
    assert.equal(readFileSync(path(`${host}/ios/Renamed.swift`), 'utf8'), 'shared\n');
    assert.equal(existsSync(path(`${host}/ios/Shared.swift`)), false);
  }
  git('read-tree', '--empty');
  git('add', '-A');
  assert.deepEqual(run('--check'), { status: 0, output: '' });
});

test('keeps an unlisted host file that git does not track', (t) => {
  const { path, write, run } = setup(t);
  const file = 'packages/react-native/src/new.ts';
  write(file, 'new\n');
  const check = run('--check');
  assert.equal(check.status, 1);
  assert.ok(check.output.includes(file));
  const { status, output } = run();
  assert.equal(status, 0);
  assert.ok(output.includes(file));
  assert.equal(readFileSync(path(file), 'utf8'), 'new\n');
});
