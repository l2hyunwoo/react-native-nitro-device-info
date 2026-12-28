import { spawnSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

const cli = path.resolve(__dirname, '../../dist/index.js');
const FILES = ['.mcp.json', path.join('.cursor', 'mcp.json')];
const other = { command: 'other', args: ['--flag'] };

let project: string;

beforeEach(() => {
  project = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-init-'));
  fs.mkdirSync(path.join(project, '.cursor'));
});
afterEach(() => fs.rmSync(project, { recursive: true, force: true }));

const read = (file: string) =>
  fs.readFileSync(path.join(project, file), 'utf-8');
const write = (content: string, files = FILES) =>
  files.forEach((file) => fs.writeFileSync(path.join(project, file), content));
const init = () =>
  spawnSync(process.execPath, [cli, 'init'], {
    cwd: project,
    encoding: 'utf-8',
  });

const servers = (file: string) => JSON.parse(read(file)).mcpServers;

test.each([
  ['a comment', `{\n// mine\n"mcpServers": {"other": {"command": "x"}}\n}`],
  ['a trailing comma', '{"mcpServers": {"other": {"command": "x"},}}'],
  ['an array', '[1]'],
  ['null', 'null'],
  ['a string', '"other"'],
  ['mcpServers as an array', '{"mcpServers": [{"other": 1}]}'],
  ['mcpServers as a string', '{"mcpServers": "other"}'],
  ['mcpServers as null', '{"mcpServers": null}'],
])('does not change a file with %s', (_, content) => {
  write(content);
  const { status, stdout, stderr } = init();

  expect(status).toBe(1);
  for (const file of FILES) {
    expect(read(file)).toBe(content);
    expect(stderr).toContain(`Could not update ${file}`);
  }
  expect(stderr).toContain('"nitro-device-info": {');
  expect(stdout).not.toContain('complete');
});

test('sets up the other file when one cannot be read', () => {
  write('{,}', ['.mcp.json']);
  expect(init().status).toBe(1);
  expect(read('.mcp.json')).toBe('{,}');
  expect(servers(FILES[1]!)).toHaveProperty('nitro-device-info');
});

test('shows the entry when a file cannot be read or written', () => {
  FILES.forEach((file) => fs.mkdirSync(path.join(project, file)));
  const { status, stderr } = init();
  expect(status).toBe(1);
  FILES.forEach((file) => expect(stderr).toContain(`Could not update ${file}`));
  expect(stderr).toContain('"nitro-device-info": {');
});

test.each([
  ['a valid file', JSON.stringify({ mcpServers: { other }, kept: 1 })],
  [
    'a file with a byte order mark',
    '\uFEFF' + JSON.stringify({ mcpServers: { other }, kept: 1 }),
  ],
])('keeps the other settings of %s', (_, content) => {
  write(content);
  expect(init().status).toBe(0);
  for (const file of FILES) {
    expect(servers(file).other).toEqual(other);
    expect(servers(file)).toHaveProperty('nitro-device-info');
    expect(JSON.parse(read(file)).kept).toBe(1);
  }
});

test('creates missing files, fills empty ones, and changes nothing the second time', () => {
  write(' \n', ['.mcp.json']);
  expect(init().status).toBe(0);
  const before = FILES.map(read);
  FILES.forEach((file) => expect(Object.keys(servers(file))).toHaveLength(1));

  const again = init();
  expect(again.status).toBe(0);
  expect(again.stdout).toContain('already configured');
  expect(FILES.map(read)).toEqual(before);
});
