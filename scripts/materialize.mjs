#!/usr/bin/env node
// Copies the shared sources in packages/core into each host package and lists the Swift files in Package.swift.
// Usage: node scripts/materialize.mjs [--check]
// Removes tracked copies of files that are no longer in core. Untracked ones are only reported.
// --check exits 1 when a copy or a list is out of date, or a copy has no source, without writing.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const core = join(root, 'packages/core');
const shared = ['src', 'ios', 'android/src/main/java'];
// Files in the shared directories that belong to the host, not to core. A trailing slash covers a directory.
const hostOwned = {
  'react-native': [
    'src/__tests__/',
    'src/compat/',
    'src/AGENTS.md',
    'src/DeviceInfo.web.ts',
    'src/hooks/AGENTS.md',
    'src/host.ts',
    'src/index.web.ts',
    'src/platform.ts',
    'ios/AGENTS.md',
    'android/src/main/java/com/margelo/nitro/nitrodeviceinfo/HostContext.kt',
    'android/src/main/java/com/margelo/nitro/nitrodeviceinfo/NitroDeviceInfoPackage.kt',
  ],
  'nitro-ui': [
    'src/host.ts',
    'src/platform.ts',
    'android/src/main/java/com/margelo/nitro/nitrodeviceinfo/HostContext.kt',
  ],
};
const hosts = Object.keys(hostOwned);

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

// The only transform: shared docs name the RN package; each host gets its own name.
const transform = (rel, bytes, host) =>
  rel.startsWith('src/')
    ? Buffer.from(bytes.toString('utf8').replaceAll('@nitro-device-info/react-native', `@nitro-device-info/${host}`))
    : bytes;

const sources = shared.flatMap((d) => files(join(core, d)));
const coreFiles = new Set(sources.map((source) => relative(core, source)));

// Files in the shared directories of a host that are neither in core nor in hostOwned.
// Files that git ignores are not listed.
function orphans(host, ...flags) {
  const dir = join(root, 'packages', host);
  const owned = (rel) => hostOwned[host].some((p) => (p.endsWith('/') ? rel.startsWith(p) : rel === p));
  return execFileSync('git', ['ls-files', '-z', ...flags, '--', ...shared], { cwd: dir, encoding: 'utf8' })
    .split('\0')
    .filter((rel) => rel && !coreFiles.has(rel) && !owned(rel) && existsSync(join(dir, rel)))
    .map((rel) => relative(root, join(dir, rel)));
}

const check = process.argv.includes('--check');
const stale = [];
// Remove before copying: after a case-only rename, both names are the same file on macOS.
const tracked = hosts.flatMap((host) => orphans(host));
const untracked = hosts.flatMap((host) => orphans(host, '--others', '--exclude-standard'));
if (!check) for (const file of tracked) rmSync(join(root, file));
for (const source of sources) {
  const rel = relative(core, source);
  for (const host of hosts) {
    const target = join(root, 'packages', host, rel);
    const expected = transform(rel, readFileSync(source), host);
    if (existsSync(target) && readFileSync(target).equals(expected)) continue;
    if (check) stale.push(relative(root, target));
    else {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, expected);
    }
  }
}
for (const host of hosts) {
  const dir = join(root, 'packages', host);
  const manifest = join(dir, 'Package.swift');
  const current = readFileSync(manifest, 'utf8');
  const sources = files(join(dir, 'ios')).filter((f) => f.endsWith('.swift')).map((f) => relative(dir, f)).sort();
  const list = `let iosSources: [String] = [\n${sources.map((f) => `  "${f}",\n`).join('')}]\n`;
  const pattern = /^let iosSources: \[String\] = \[[^\]]*\]\n/m;
  if (!pattern.test(current)) throw new Error(`${relative(root, manifest)} has no iosSources list`);
  const expected = current.replace(pattern, list);
  if (current === expected) continue;
  if (check) stale.push(relative(root, manifest));
  else writeFileSync(manifest, expected);
}
const hint = 'List a host-only file in hostOwned in scripts/materialize.mjs.';
if (tracked.length) {
  const title = check ? 'Not in packages/core (run node scripts/materialize.mjs to remove)' : 'Removed, not in packages/core';
  console.error(`${title}:\n${tracked.join('\n')}\n${hint}`);
}
if (untracked.length) {
  console.error(`Not in packages/core and not tracked by git, remove by hand:\n${untracked.join('\n')}\n${hint}`);
}
if (stale.length) {
  console.error(
    `Out of sync with packages/core (run node scripts/materialize.mjs):\n${stale.join('\n')}`
  );
}
if (check && (stale.length || tracked.length || untracked.length)) process.exit(1);
