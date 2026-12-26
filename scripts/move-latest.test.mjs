import assert from 'node:assert/strict';
import { test } from 'node:test';

import { moveLatest, shouldMove } from './move-latest.mjs';

const pkg = { name: '@scope/name', version: '2.0.0-next.10' };

async function run(states, options = {}) {
  const calls = [];
  const lines = [];
  let reads = 0;
  const moved = await moveLatest(pkg, {
    tags: async () => states[Math.min(reads++, states.length - 1)],
    set: (spec) => calls.push(spec),
    wait: async () => {},
    log: (line) => lines.push(line),
    ...options,
  });
  return { calls, lines, moved };
}

test('latest moves only from an older prerelease', () => {
  assert.equal(shouldMove('2.0.0-next.9', '2.0.0-next.10'), true);
  assert.equal(shouldMove('2.0.0-next.9', '2.1.0-next.0'), true);
  assert.equal(shouldMove('2.0.0-next.10', '2.0.0-next.10'), false);
  assert.equal(shouldMove('2.0.0-next.11', '2.0.0-next.10'), false);
  assert.equal(shouldMove('2.1.0-next.0', '2.0.0-next.10'), false);
  assert.equal(shouldMove('2.0.0', '2.1.0-next.0'), false);
  assert.equal(shouldMove('1.12.0', '2.0.0-next.10'), false);
  assert.equal(shouldMove(undefined, '2.0.0-next.10'), false);
  assert.equal(shouldMove('2.0.0-next.9', '2.0.0'), false);
});

test('waits until npm shows the new version', async () => {
  const old = { latest: '2.0.0-next.9', next: '2.0.0-next.9' };
  const { calls, moved } = await run([old, old, { ...old, next: pkg.version }]);
  assert.equal(moved, true);
  assert.deepEqual(calls, ['@scope/name@2.0.0-next.10']);
});

test('does not set the tag when npm never shows the new version', async () => {
  const { calls, lines } = await run([
    { latest: '2.0.0-next.9', next: '2.0.0-next.9' },
  ]);
  assert.deepEqual(calls, []);
  assert.match(lines.at(-1), /^::warning /);
});

test('keeps a stable latest and changes nothing in a dry run', async () => {
  assert.deepEqual(
    (await run([{ latest: '2.0.0', next: pkg.version }])).calls,
    []
  );
  const dry = await run([{ latest: '2.0.0-next.9', next: '2.0.0-next.9' }], {
    dryRun: true,
  });
  assert.deepEqual(dry.calls, []);
  assert.match(dry.lines[0], /^DRY RUN: would move latest/);
});

test('a refused tag change warns with the manual command and does not throw', async () => {
  const { lines, moved } = await run(
    [{ latest: '2.0.0-next.9', next: pkg.version }],
    {
      set: () => {
        throw new Error('Command failed\nnpm error code E403');
      },
    }
  );
  assert.equal(moved, false);
  assert.match(
    lines[0],
    /^::warning .*npm dist-tag add @scope\/name@2\.0\.0-next\.10 latest$/
  );
});
