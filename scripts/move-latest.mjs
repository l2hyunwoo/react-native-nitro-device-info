// Points `latest` at the prerelease that was just published with the `next` tag.
// Usage: node scripts/move-latest.mjs <package directory>...
//
// `latest` moves only from an older prerelease. A stable version keeps it.
// The npm trusted publisher of each package must have "Allow npm dist-tag". A failure prints
// a warning and does not fail the job, because the release itself is already complete.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const registry = 'https://registry.npmjs.org';
// Trusted publishing for dist-tag needs npm 11.21.0 or later. Publishing keeps its own npm version.
const npm = 'npm@11.21.3';

function parse(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)-next\.(\d+)$/.exec(version ?? '');
  return match && match.slice(1).map(Number);
}

export function shouldMove(latest, version) {
  const from = parse(latest);
  const to = parse(version);
  if (!from || !to) return false;
  const index = to.findIndex((part, i) => part !== from[i]);
  return index !== -1 && to[index] > from[index];
}

async function readTags(name) {
  const response = await fetch(
    `${registry}/-/package/${encodeURIComponent(name)}/dist-tags`,
    {
      headers: { 'Cache-Control': 'no-cache' },
      signal: AbortSignal.timeout(30_000),
    }
  );
  if (!response.ok)
    throw new Error(`Cannot read the tags of ${name}: HTTP ${response.status}`);
  return response.json();
}

function setLatest(spec) {
  execFileSync(
    'npm',
    [
      'exec',
      '--yes',
      `--package=${npm}`,
      '--',
      'npm',
      'dist-tag',
      'add',
      spec,
      'latest',
      '--registry',
      registry,
    ],
    { stdio: 'inherit' }
  );
}

export async function moveLatest(
  { name, version },
  {
    dryRun = false,
    tags = readTags,
    set = setLatest,
    wait = delay,
    log = console.log,
  } = {}
) {
  const spec = `${name}@${version}`;
  try {
    let current = await tags(name);
    if (!shouldMove(current.latest, version)) {
      log(
        `Keeping latest of ${name} at ${current.latest} (this version: ${version})`
      );
      return false;
    }
    if (dryRun) {
      log(
        `DRY RUN: would move latest of ${name} from ${current.latest} to ${version}`
      );
      return false;
    }
    // npm can take minutes to show a new version after publish succeeds.
    for (let attempt = 0; current.next !== version && attempt < 20; attempt++) {
      await wait(15_000);
      current = await tags(name);
    }
    if (current.next !== version)
      throw new Error(`next is ${current.next}, not ${version}`);
    set(spec);
    log(`Moved latest of ${name} from ${current.latest} to ${version}`);
    return true;
  } catch (error) {
    const reason = String(error.message).split('\n')[0];
    log(
      `::warning title=npm latest tag::${reason}. A maintainer can run: npm dist-tag add ${spec} latest`
    );
    return false;
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  for (const directory of process.argv.slice(2)) {
    const manifest = JSON.parse(
      readFileSync(join(directory, 'package.json'), 'utf8')
    );
    await moveLatest(manifest, { dryRun: process.env.DRY_RUN === 'true' });
  }
}
