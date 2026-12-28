// Checks the built site: translations, links, anchors, images, and the AI exports.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { output, siteUrl } from '../.vitepress/site.mts';

const out = resolve(import.meta.dirname, '..', output);
const files = (await readdir(out, { recursive: true })).map((file) =>
  file.replaceAll('\\', '/')
);
const pages = files.filter(
  (file) => file.endsWith('.html') && file !== '404.html'
);
const english = pages.filter((file) => !file.startsWith('ko/')).sort();
const korean = pages
  .filter((file) => file.startsWith('ko/'))
  .map((file) => file.slice(3))
  .sort();
assert.ok(english.length > 0, 'No pages were built');
assert.deepEqual(korean, english, 'Every English page needs a Korean page');

const html = new Map();
const ids = new Map();
for (const page of pages) {
  const text = await readFile(join(out, page), 'utf8');
  html.set(page, text);
  ids.set(
    page,
    new Set([...text.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id))
  );
}

const problems = [];
const root = new URL(siteUrl);
function check(from, href) {
  let target;
  try {
    target = new URL(href.replaceAll('&amp;', '&'), siteUrl + from);
  } catch {
    problems.push(`${from}: invalid link ${href}`);
    return;
  }
  // Other sites on the same host are external links.
  if (target.origin !== root.origin) return;
  if (!target.pathname.startsWith(root.pathname)) return;
  // The deploy workflow builds the prerelease docs separately.
  if (target.pathname.startsWith(`${root.pathname}next/`)) return;
  let file = decodeURIComponent(target.pathname.slice(root.pathname.length));
  if (!file || file.endsWith('/')) file += 'index.html';
  else if (!/\.\w+$/.test(file)) file += '.html';
  if (!existsSync(join(out, file))) {
    problems.push(`${from}: missing ${href}`);
    return;
  }
  const page = file.replace(/\.md$/, '.html');
  const id = decodeURIComponent(target.hash.slice(1));
  if (id && ids.has(page) && !ids.get(page).has(id)) {
    problems.push(`${from}: missing anchor ${href}`);
  }
}

const described = new Map();
for (const [page, text] of html) {
  const summary = text.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const key = `${page.startsWith('ko/')} ${summary}`;
  assert.ok(summary, `${page}: missing description`);
  assert.ok(
    !described.has(key),
    `${page}: same description as ${described.get(key)}. Set one in its frontmatter`
  );
  described.set(key, page);
  assert.ok(
    text.includes(`lang="${page.startsWith('ko/') ? 'ko' : 'en'}"`),
    `${page}: wrong language`
  );
  for (const [, href] of text.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g))
    check(page, href);
  for (const [tag] of text.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt(=|\s|>)/.test(tag)) problems.push(`${page}: image without alt`);
    check(page, tag.match(/\bsrc="([^"]+)"/)[1]);
  }
}
for (const file of files.filter((name) => /\.(md|txt)$/.test(name))) {
  const text = (await readFile(join(out, file), 'utf8')).replace(
    /^```[\s\S]*?^```$|`[^`\n]+`/gm,
    ''
  );
  for (const [, href] of text.matchAll(/\]\((https?:[^)\s]+)\)/g))
    check(file, href);
  if (/rp-badge|^:::/m.test(text)) problems.push(`${file}: site-only markup`);
}
assert.deepEqual(problems, []);
console.log(`Checked ${english.length} pages in each language.`);
