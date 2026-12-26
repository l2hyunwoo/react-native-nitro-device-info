import { readFileSync } from 'node:fs';
import { slug } from 'github-slugger';

const pages = [
  'device',
  'system',
  'connectivity',
  'application',
  'events',
  'platform-specific',
];

declare const data: Record<string, string>;
export { data };

/** Maps each heading that was on /api/device-info to its page. Both languages use the same IDs. */
export default {
  load() {
    const moved: Record<string, string> = {};
    for (const locale of ['', 'ko/']) {
      for (const page of pages) {
        const file = new URL(
          `../../docs/${locale}api/${page}.md`,
          import.meta.url
        );
        const text = readFileSync(file, 'utf8').replace(
          /^```[\s\S]*?^```$/gm,
          ''
        );
        for (const [, title] of text.matchAll(/^#{2,4} (.+)$/gm)) {
          const id = title.match(/\{#([^}]+)\}$/)?.[1];
          moved[id ?? slug(title.replaceAll('`', ''))] = page;
        }
      }
    }
    return moved;
  },
};
