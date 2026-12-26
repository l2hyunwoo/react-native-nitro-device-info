const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const registryUrl = 'https://registry.npmjs.org';
const releaseBranch = 'refs/heads/v2';
// The RN and NitroUI packages share one version. Changesets versions the RN package; `sync`
// copies its version to the NitroUI package, which is a Bun project outside the Yarn workspace.
// The MCP server has its own version line.
const packages = [
  {
    name: '@nitro-device-info/react-native',
    directory: 'packages/react-native',
    build: [['yarn', ['prepare']]],
    changelog: 'packages/react-native/CHANGELOG.md',
    shared: true,
  },
  {
    name: '@nitro-device-info/nitro-ui',
    directory: 'packages/nitro-ui',
    build: [
      ['bun', ['install', '--frozen-lockfile']],
      ['bun', ['run', 'specs']],
    ],
    changelog: 'packages/react-native/CHANGELOG.md',
    shared: true,
  },
  {
    name: '@nitro-device-info/mcp-server',
    directory: 'packages/mcp-server',
    build: [['yarn', ['build']]],
    changelog: 'packages/mcp-server/CHANGELOG.md',
    shared: false,
  },
];
const sharedPackages = packages.filter((entry) => entry.shared);

const prerelease = (version) => version.includes('-');
const distTag = (version) => (prerelease(version) ? 'next' : 'latest');

const docsPackage = '@nitro-device-info/react-native';

function run(command, args, options = {}) {
  return execFileSync(command, args, {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    ...options,
  });
}

async function readRegistry(name) {
  const response = await fetch(`${registryUrl}/${encodeURIComponent(name)}`, {
    headers: {
      'Accept': 'application/vnd.npm.install-v1+json',
      'Cache-Control': 'no-cache',
    },
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 404) return null;
  assert.ok(
    response.ok,
    `Registry lookup failed for ${name}: HTTP ${response.status}`
  );
  const result = await response.json();
  assert.equal(result.name, name, `Unexpected registry response for ${name}`);
  assert.ok(
    result.versions &&
      typeof result.versions === 'object' &&
      !Array.isArray(result.versions),
    `Missing registry versions for ${name}`
  );
  return result;
}

function publicPackages(root) {
  const selected = packages.flatMap((entry) => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(root, entry.directory, 'package.json'), 'utf8')
    );
    if (manifest.private === true) return [];
    assert.equal(manifest.name, entry.name, 'Unexpected public package name');
    assert.match(
      manifest.version,
      /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-next\.(0|[1-9]\d*))?$/,
      `Expected a release or next prerelease version for ${manifest.name}`
    );
    return [{ ...entry, name: manifest.name, version: manifest.version }];
  });
  assert.ok(
    new Set(selected.filter((pkg) => pkg.shared).map((pkg) => pkg.version))
      .size <= 1,
    'The RN and NitroUI packages must have the same version (run `node scripts/release.cjs sync`)'
  );
  return selected;
}

function sync(root) {
  const [source, ...targets] = sharedPackages.map((entry) =>
    path.join(root, entry.directory, 'package.json')
  );
  const { version } = JSON.parse(fs.readFileSync(source, 'utf8'));
  for (const file of targets) {
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
    manifest.version = version;
    fs.writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);
  }
  return version;
}

function publishArgs(output, pkg) {
  return [
    'publish',
    path.join(output, pkg.filename),
    '--ignore-scripts',
    '--provenance',
    '--access',
    'public',
    '--tag',
    distTag(pkg.version),
    '--registry',
    registryUrl,
  ];
}

function releaseArgs(root, pkg) {
  const tag = `${pkg.name}@${pkg.version}`;
  return [
    'release',
    'create',
    tag,
    '--verify-tag',
    '--title',
    tag,
    ...(prerelease(pkg.version) ? ['--prerelease'] : []),
    '--notes',
    releaseNotes(root, pkg),
  ];
}

function pendingChangesets(root) {
  const directory = path.join(root, '.changeset');
  return fs.existsSync(directory)
    ? fs
        .readdirSync(directory)
        .filter((file) => file.endsWith('.md') && file !== 'README.md')
    : [];
}

// True when the Release workflow runs full validation for a push that moved the branch from `before`.
// The version must change in this push: a later push can still see it unpublished while an
// earlier release is waiting to publish, and Release would then not validate the later commit.
async function validatedByRelease(
  root,
  before,
  { registry = readRegistry, runner = run } = {}
) {
  assert.match(before, /^[a-f0-9]{40}$/);
  if (pendingChangesets(root).length) return false;
  for (const pkg of publicPackages(root)) {
    const previous = JSON.parse(
      runner('git', ['show', `${before}:${pkg.directory}/package.json`], {
        cwd: root,
      })
    );
    if (previous.version === pkg.version) continue;
    if (!(await registry(pkg.name))?.versions[pkg.version]) return true;
  }
  return false;
}

function filename(pkg) {
  return `${pkg.name.replace('@', '').replace('/', '-')}-${pkg.version}.tgz`;
}

function integrity(file) {
  return `sha512-${createHash('sha512').update(fs.readFileSync(file)).digest('base64')}`;
}

function sourceSha(root, runner, env) {
  const sha = runner('git', ['rev-parse', 'HEAD'], { cwd: root }).trim();
  assert.match(sha, /^[a-f0-9]{40}$/);
  if (env.GITHUB_SHA && env.RELEASE_DRY_RUN !== 'true')
    assert.equal(
      sha,
      env.GITHUB_SHA,
      'Checkout must match the workflow commit'
    );
  return sha;
}

async function prepare(
  root,
  output,
  { registry = readRegistry, runner = run, env = process.env } = {}
) {
  const sha = sourceSha(root, runner, env);
  const dirty = !!runner('git', ['status', '--porcelain'], {
    cwd: root,
  }).trim();
  // A pull request dry run applies its pending changesets first, so its checkout is dirty.
  if (env.GITHUB_ACTIONS === 'true' && env.RELEASE_DRY_RUN !== 'true')
    assert.equal(dirty, false, 'Release source checkout must be clean');
  if (dirty)
    console.warn(
      'Local draft: uncommitted changes are included; the manifest SHA identifies the base commit only.'
    );
  const selected = [];
  for (const pkg of publicPackages(root)) {
    const published = await registry(pkg.name);
    // A dry run packs every package so pull requests always exercise packaging.
    if (published?.versions[pkg.version] && env.RELEASE_DRY_RUN !== 'true') {
      console.log(`Already published: ${pkg.name}@${pkg.version}`);
    } else {
      selected.push(pkg);
    }
  }
  fs.mkdirSync(output, { recursive: true });
  const plan = { sha, dirty, packages: [] };
  for (const pkg of selected) {
    for (const [command, args] of pkg.build)
      runner(command, args, {
        cwd: path.join(root, pkg.directory),
        stdio: 'inherit',
      });
    const packed = JSON.parse(
      runner(
        'npm',
        ['pack', '--ignore-scripts', '--json', '--pack-destination', output],
        { cwd: path.join(root, pkg.directory) }
      )
    );
    assert.equal(packed.length, 1);
    assert.equal(packed[0].filename, filename(pkg));
    const archive = path.join(output, packed[0].filename);
    plan.packages.push({
      name: pkg.name,
      version: pkg.version,
      directory: pkg.directory,
      filename: packed[0].filename,
      integrity: integrity(archive),
    });
  }
  fs.writeFileSync(
    path.join(output, 'manifest.json'),
    `${JSON.stringify(plan, null, 2)}\n`
  );
  verify(root, output, { runner, env });
  console.log(JSON.stringify(plan, null, 2));
  for (const pkg of plan.packages) {
    console.log(`Planned: npm ${publishArgs(output, pkg).join(' ')}`);
    console.log(
      `Planned: gh ${releaseArgs(root, pkg).slice(0, -2).join(' ')} --notes <CHANGELOG ${pkg.version}>`
    );
  }
  return plan;
}

function verify(root, output, { runner = run, env = process.env } = {}) {
  const plan = JSON.parse(
    fs.readFileSync(path.join(output, 'manifest.json'), 'utf8')
  );
  assert.equal(
    plan.sha,
    sourceSha(root, runner, env),
    'Release artifact belongs to another commit'
  );
  assert.ok(Array.isArray(plan.packages));
  if (env.GITHUB_ACTIONS === 'true' && env.RELEASE_DRY_RUN !== 'true')
    assert.equal(
      plan.dirty,
      false,
      'Release artifact must come from a clean source checkout'
    );
  const allowed = publicPackages(root);
  const names = new Set();
  const archives = [];
  for (const pkg of plan.packages) {
    const expected = allowed.find((entry) => entry.name === pkg.name);
    assert.ok(
      expected && !names.has(pkg.name),
      `Unexpected or duplicate package: ${pkg.name}`
    );
    names.add(pkg.name);
    assert.equal(pkg.directory, expected.directory);
    assert.equal(pkg.version, expected.version);
    assert.equal(pkg.filename, filename(expected));
    const archive = path.join(output, pkg.filename);
    assert.ok(
      fs.lstatSync(archive).isFile(),
      `Expected a regular archive: ${pkg.filename}`
    );
    assert.equal(
      integrity(archive),
      pkg.integrity,
      `Archive integrity mismatch: ${pkg.filename}`
    );
    const packed = JSON.parse(
      runner('tar', ['-xOzf', archive, 'package/package.json'])
    );
    assert.equal(packed.name, pkg.name, 'Archive package name mismatch');
    assert.equal(
      packed.version,
      pkg.version,
      'Archive package version mismatch'
    );
    assert.notEqual(packed.private, true);
    archives.push(archive);
  }
  if (archives.length)
    runner(
      process.execPath,
      [path.join(root, 'scripts/check-package.cjs'), ...archives],
      { cwd: root, stdio: 'inherit' }
    );
  return plan;
}

function releaseNotes(root, pkg) {
  const file = path.join(
    root,
    packages.find((entry) => entry.name === pkg.name).changelog
  );
  if (fs.existsSync(file)) {
    const changelog = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    const heading = `## ${pkg.version}\n`;
    const start = changelog.indexOf(heading);
    if (start !== -1) {
      const next = changelog.indexOf('\n## ', start + heading.length);
      return changelog
        .slice(start + heading.length, next === -1 ? undefined : next)
        .trim();
    }
  }
  return `Published ${pkg.name}@${pkg.version}.`;
}

async function publish(
  root,
  output,
  {
    registry = readRegistry,
    runner = run,
    env = process.env,
    wait = delay,
  } = {}
) {
  assert.equal(
    env.GITHUB_ACTIONS,
    'true',
    'Publish only runs in GitHub Actions'
  );
  assert.equal(env.GITHUB_EVENT_NAME, 'push', 'Publish requires a push');
  assert.equal(env.GITHUB_REF, releaseBranch, 'Publish only runs from v2');
  assert.notEqual(env.RELEASE_DRY_RUN, 'true', 'Dry runs never publish');
  assert.ok(env.RELEASE_TAG_TOKEN, 'Publish requires RELEASE_TAG_TOKEN to create tags');
  assert.equal(
    env.RELEASE_PUBLISH,
    'true',
    'Publish requires explicit RELEASE_PUBLISH=true'
  );
  assert.match(env.GITHUB_REPOSITORY || '', /^[\w.-]+\/[\w.-]+$/);
  assert.equal(
    pendingChangesets(root).length,
    0,
    'Merge the Changesets version PR before publishing'
  );
  const plan = verify(root, output, { runner, env });
  const repo = `repos/${env.GITHUB_REPOSITORY}`;
  const releases = new Set(
    runner(
      'gh',
      ['api', '--paginate', `${repo}/releases`, '--jq', '.[].tag_name'],
      { cwd: root }
    )
      .trim()
      .split('\n')
  );
  for (const pkg of plan.packages) {
    let published = (await registry(pkg.name))?.versions[pkg.version];
    if (!published) {
      runner('npm', publishArgs(output, pkg), { cwd: root, stdio: 'inherit' });
      // npm can take minutes to expose a new version after publish succeeds. Wait up to about 10.
      for (let attempt = 0; attempt < 26; attempt++) {
        if (attempt > 0)
          await wait(Math.min(1_000 * 2 ** (attempt - 1), 30_000));
        published = (await registry(pkg.name))?.versions[pkg.version];
        if (published) break;
      }
    }
    assert.equal(
      published?.dist?.integrity,
      pkg.integrity,
      `Registry archive differs or publication is not visible: ${pkg.name}@${pkg.version}`
    );
    const tag = `${pkg.name}@${pkg.version}`;
    const refs = JSON.parse(
      runner(
        'gh',
        ['api', `${repo}/git/matching-refs/tags/${encodeURIComponent(tag)}`],
        { cwd: root }
      )
    );
    const existing = refs.find((ref) => ref.ref === `refs/tags/${tag}`);
    if (existing) {
      assert.equal(
        existing.object.sha,
        plan.sha,
        `Tag points to another commit: ${tag}`
      );
    } else {
      runner(
        'gh',
        [
          'api',
          '--method',
          'POST',
          `${repo}/git/refs`,
          '-f',
          `ref=refs/tags/${tag}`,
          '-f',
          `sha=${plan.sha}`,
        ],
        // GITHUB_TOKEN cannot create a tag on v2: its workflow files differ from the default branch.
        { cwd: root, env: { ...env, GH_TOKEN: env.RELEASE_TAG_TOKEN } }
      );
    }
    // npm and the tag are enough to publish the docs, even if a later step fails.
    if (pkg.name === docsPackage && env.GITHUB_OUTPUT)
      fs.appendFileSync(env.GITHUB_OUTPUT, `docs_version=${pkg.version}\n`);
    if (!releases.has(tag)) {
      runner('gh', releaseArgs(root, pkg), { cwd: root, stdio: 'inherit' });
    }
    console.log(`Released: ${tag}`);
  }
  return plan;
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const [command, directory = '.release', ...extra] = process.argv.slice(2);
  assert.ok(
    [
      'prepare',
      'verify',
      'publish',
      'sync',
      'validated-by-release',
    ].includes(command) && !extra.length,
    'Usage: node scripts/release.cjs <prepare|verify|publish|sync> [artifact-directory], or validated-by-release <previous-sha>'
  );
  const output = path.resolve(root, directory);
  assert.ok(
    Number(process.versions.node.split('.')[0]) > 22 ||
      (Number(process.versions.node.split('.')[0]) === 22 &&
        Number(process.versions.node.split('.')[1]) >= 14),
    'Node.js 22.14.0+ is required'
  );
  if (command === 'sync') return console.log(`Synced version ${sync(root)}`);
  if (command === 'validated-by-release')
    return console.log(await validatedByRelease(root, directory));
  const npm = run('npm', ['--version']).trim().split('.').map(Number);
  assert.ok(
    npm[0] > 11 ||
      (npm[0] === 11 && (npm[1] > 5 || (npm[1] === 5 && npm[2] >= 1))),
    'npm 11.5.1+ is required'
  );
  await { prepare, verify, publish }[command](root, output);
}

module.exports = {
  prepare,
  verify,
  publish,
  readRegistry,
  sync,
  validatedByRelease,
};
if (require.main === module)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
