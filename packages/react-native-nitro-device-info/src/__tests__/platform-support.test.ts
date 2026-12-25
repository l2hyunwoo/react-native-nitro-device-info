import { readFileSync } from 'fs';
import { join } from 'path';

import support from '../../platform-support.json';

type Entry = { supported: string[]; fallback?: unknown };

const spec = readFileSync(join(__dirname, '../DeviceInfo.nitro.ts'), 'utf8')
  .split('export interface DeviceInfo\n')[1]!
  .replace(/\/\*[\s\S]*?\*\//g, '');
const declared = [...spec.matchAll(/^ {2}(?:readonly )?(\w+)[(:]/gm)].map(
  (match) => match[1]!
);
const members = Object.entries(support.members as Record<string, Entry>);

describe('platform-support.json', () => {
  it('lists every DeviceInfo member exactly once', () => {
    expect(members.map(([name]) => name).sort()).toEqual(declared.sort());
  });

  it.each(members)('%s names known platforms and a fallback', (name, entry) => {
    expect(support.platforms).toEqual(expect.arrayContaining(entry.supported));
    const partial = entry.supported.length < support.platforms.length;
    const isListener = /^add\w+Listener$/.test(name);
    expect('fallback' in entry).toBe(partial && !isListener);
  });
});
