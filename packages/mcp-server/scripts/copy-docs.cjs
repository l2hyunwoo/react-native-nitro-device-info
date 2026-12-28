const { cpSync, mkdirSync, rmSync, statSync } = require('node:fs');
const path = require('node:path');

const repo = path.resolve(__dirname, '../../..');
const data = path.resolve(__dirname, '../data');

rmSync(data, { recursive: true, force: true });
mkdirSync(data, { recursive: true });
for (const [source, destination] of [
  ['packages/core/src/DeviceInfo.nitro.ts', 'DeviceInfo.nitro.ts'],
  ['packages/core/platform-support.json', 'platform-support.json'],
  ['docs/docs', 'docs'],
  // The server documents the React Native package, so it uses that README.
  ['packages/react-native/README.md', 'README.md'],
]) {
  cpSync(path.join(repo, source), path.join(data, destination), {
    recursive: true,
    filter: file => statSync(file).isDirectory() || /\.(mdx?|ts|json)$/.test(file),
  });
}
