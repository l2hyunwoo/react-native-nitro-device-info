#!/usr/bin/env node
// Copies the shared sources in packages/core into each host package.
// Usage: node scripts/materialize.mjs [--check]
// --check exits 1 when a copy is missing or differs from its source, without writing.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const core = join(root, 'packages/core');
const hosts = ['react-native', 'nitro-ui'];
// Shared directories. Host-owned files (src/host.ts, src/platform.ts, HostContext.kt, RN-only entry points) live next to the copies.
// shortcut: files deleted from core are not deleted from hosts; remove them by hand.
const shared = ['src', 'ios', 'android/src/main/java'];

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

const check = process.argv.includes('--check');
const stale = [];
for (const source of shared.flatMap((d) => files(join(core, d)))) {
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
if (stale.length) {
  console.error(
    `Out of sync with packages/core (run node scripts/materialize.mjs):\n${stale.join('\n')}`
  );
  process.exit(1);
}
