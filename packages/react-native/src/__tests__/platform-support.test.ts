import { readFileSync } from 'fs';
import { join } from 'path';

import support from '../../../core/platform-support.json';

type Entry = {
  supported: string[];
  fallback?: unknown;
  notes?: Record<string, string>;
};

const spec = readFileSync(
  join(__dirname, '../../../core/src/DeviceInfo.nitro.ts'),
  'utf8'
)
  .split('export declare class DeviceInfo ')[1]!
  .replace(/\/\*[\s\S]*?\*\//g, '');
const declared = [...spec.matchAll(/^ {2}(?:readonly )?(\w+)[(:]/gm)].map(
  (match) => match[1]!
);
const platforms = Object.keys(support.platforms);
const members = Object.entries(support.members as Record<string, Entry>);

describe('platform-support.json', () => {
  it('lists every DeviceInfo member exactly once', () => {
    expect(members.map(([name]) => name).sort()).toEqual(declared.sort());
  });

  it.each(members)('%s names known platforms and a fallback', (name, entry) => {
    expect(platforms).toEqual(expect.arrayContaining(entry.supported));
    expect(platforms).toEqual(
      expect.arrayContaining(Object.keys(entry.notes ?? {}))
    );
    const partial = entry.supported.length < platforms.length;
    const isListener = /^add\w+Listener$/.test(name);
    expect('fallback' in entry).toBe(partial && !isListener);
  });
});
