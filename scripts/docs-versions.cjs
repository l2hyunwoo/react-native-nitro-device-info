// Compares the versions and peer ranges in the docs with package.json; `--write` updates the docs.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const manifest = (directory) =>
  JSON.parse(fs.readFileSync(path.join(root, directory, 'package.json'), 'utf8'));
const library = manifest('packages/react-native-nitro-device-info');
const mcpServer = manifest('packages/mcp-server');
const showcase = manifest('example/showcase');
const peers = library.peerDependencies;

const markdownIn = (directory) =>
  fs
    .readdirSync(path.join(root, directory), { recursive: true })
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => path.join(directory, file));
const files = [
  'AGENTS.md',
  'README.md',
  'README-ko.md',
  'packages/AGENTS.md',
  ...['mcp-server', 'react-native-nitro-device-info'].flatMap((name) =>
    ['AGENTS.md', 'README.md', 'README-ko.md'].map((file) =>
      path.join('packages', name, file)
    )
  ),
  ...markdownIn('docs/docs'),
];

const guides = ['docs/docs/guide', 'docs/docs/ko/guide'].map((directory) =>
  path.join(directory, 'getting-started.md')
);
const tableRow = (name) => new RegExp(`(^\\| \`${name}\`[^|]*\\| \`)([^\`]+)`, 'gm');
// Each pattern captures the text before the version, then the version itself. Mentions of
// earlier releases ("since v1.8.0") use other wording and are not checked.
const rules = [
  [tableRow(library.name), library.version, guides],
  ...['react-native-nitro-modules', 'react-native', 'react'].map((name) => [
    tableRow(name),
    peers[name],
    guides,
  ]),
  [
    /(react-native-nitro-modules`? )([>^~][\w.=-]*(?: <[\d.]+)?)/g,
    peers['react-native-nitro-modules'],
    ['README.md', 'README-ko.md'],
  ],
  [
    /((?:repository examples use|레포지터리 예제는) React Native )(\d+\.\d+\.\d+)/g,
    showcase.dependencies['react-native'],
    guides,
  ],
  [
    /((?<![\w/-])react-native-nitro-device-info@)(\d+\.\d+\.\d+)/g,
    library.version,
    [],
  ],
  [
    /(@react-native-nitro-device-info\/mcp-server@)(\d+\.\d+\.\d+)/g,
    mcpServer.version,
    [],
  ],
];

const write = process.argv.includes('--write');
const problems = [];
for (const file of files) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  let output = source;
  for (const [pattern, expected, required] of rules) {
    let found = false;
    output = output.replace(pattern, (_match, before, version) => {
      found = true;
      if (version !== expected && !write)
        problems.push(
          `${file}: "${before}${version}" should be "${before}${expected}"`
        );
      return `${before}${expected}`;
    });
    if (!found && required.includes(file))
      problems.push(`${file}: no text matches ${pattern}`);
  }
  if (write && output !== source) {
    fs.writeFileSync(path.join(root, file), output);
    console.log(`Updated ${file}`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  console.error('Run `node scripts/docs-versions.cjs --write` to update versions.');
  process.exitCode = 1;
} else {
  console.log('Documentation versions match package.json');
}
