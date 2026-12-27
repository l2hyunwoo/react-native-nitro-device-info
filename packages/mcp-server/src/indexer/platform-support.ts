import * as fs from 'fs';
import type { ApiDefinition, ApplePlatformSupport } from '../types/index.js';
import { resolveCoreFile } from './api-parser.js';

interface SupportTable {
  platforms: Record<string, { name: string; released: boolean }>;
  members: Record<
    string,
    { supported: string[]; fallback?: unknown; notes?: Record<string, string> }
  >;
}

export function getPlatformSupportPath(packageRoot: string): string {
  return resolveCoreFile(packageRoot, 'platform-support.json');
}

/** Adds the support of every released Apple platform to each API in the table. */
export function addApplePlatforms(
  apis: ApiDefinition[],
  filePath: string
): void {
  const table: SupportTable = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  const released = Object.entries(table.platforms).filter(
    ([, platform]) => platform.released
  );

  for (const api of apis) {
    const member = table.members[api.name];
    if (!member) continue;
    api.applePlatforms = released.map(
      ([id, { name }]): ApplePlatformSupport => {
        const supported = member.supported.includes(id);
        return {
          id,
          name,
          supported,
          ...(!supported && 'fallback' in member
            ? { fallback: member.fallback }
            : {}),
          ...(member.notes?.[id] ? { note: member.notes[id] } : {}),
        };
      }
    );
  }
}
