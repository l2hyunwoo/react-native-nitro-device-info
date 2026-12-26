import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

/** Removes frontmatter and site-only markup, and makes site links absolute. Code stays unchanged. */
export function markdownForAi(source, siteUrl, page) {
  const text = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  return text
    .split(/(^```[\s\S]*?^```$)/m)
    .map((part, index) =>
      index % 2
        ? part
        : part
            .replace(/<\/span> (?=<span class="rp-badge)/g, ' · ')
            .replace(/<span class="rp-badge[^>]*>|<\/span>/g, '')
            .replace(/^::: *\w+ *(.*)$/gm, (_match, title) =>
              title ? `**${title}**` : ''
            )
            .replace(/^::: *$/gm, '')
            .replace(/ \{#[\w-]+\}$/gm, '')
            .replace(
              /\]\((?![a-z]+:)([^)#\s]*)(#[^)\s]*)?\)/g,
              (_match, path, hash = '') => {
                const root = new URL(siteUrl);
                const url = path.startsWith('/')
                  ? new URL(path.slice(1), root)
                  : new URL(path || page, new URL(path ? page : '', root));
                if (url.pathname.endsWith('/')) url.pathname += 'index';
                if (!/\.\w+$/.test(url.pathname)) url.pathname += '.md';
                return `](${url.href}${hash})`;
              }
            )
    )
    .join('')
    .trim();
}

export async function generateLlmDocs(
  config,
  { name, description, groups, siteUrl }
) {
  const listed = [];
  for (const korean of [false, true]) {
    const prefix = korean ? 'ko/' : '';
    const header = `# ${name}\n\n> ${korean ? description.ko : description.en}`;
    const index = [header];
    const full = [header];
    for (const [english, translated, pages] of groups) {
      const links = [];
      for (const [enTitle, koTitle, path] of pages) {
        const file = `${prefix}${path}${path.endsWith('/') ? 'index' : ''}.md`;
        listed.push(file);
        const body = markdownForAi(
          await readFile(join(config.srcDir, file), 'utf8'),
          siteUrl,
          file
        );
        const destination = join(config.outDir, file);
        await mkdir(dirname(destination), { recursive: true });
        // The BOM keeps Korean readable when a static host omits the charset.
        await writeFile(destination, `\uFEFF${body}\n`);
        links.push(`- [${korean ? koTitle : enTitle}](${siteUrl}${file})`);
        full.push(`---\n\nSource: ${siteUrl}${file}\n\n${body}`);
      }
      index.push(`## ${korean ? translated : english}`, links.join('\n'));
    }
    const other = korean ? '' : 'ko/';
    index.push(
      '## Optional',
      [
        `- [${korean ? '전체 본문' : 'Full text'}](${siteUrl}${prefix}llms-full.txt)`,
        `- [${korean ? 'English' : '한국어'}](${siteUrl}${other}llms.txt)`,
      ].join('\n')
    );
    for (const [file, parts] of [
      ['llms.txt', index],
      ['llms-full.txt', full],
    ]) {
      await writeFile(
        join(config.outDir, prefix, file),
        `\uFEFF${parts.join('\n\n')}\n`
      );
    }
  }
  assert.deepEqual(
    listed.sort(),
    config.pages.filter((page) => !/^(ko\/)?index\.md$/.test(page)).sort(),
    'Every page must be in the sidebar (.vitepress/site.mts), in both languages'
  );
}
