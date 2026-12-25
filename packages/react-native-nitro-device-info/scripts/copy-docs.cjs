// Copies the English website docs into the package. The website sources stay the only originals.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = path.resolve(__dirname, '../../../docs/docs');
const destination = path.resolve(__dirname, '../docs');

const pages = ['guide', 'api', 'examples'].flatMap((directory) =>
  fs
    .readdirSync(path.join(source, directory), { recursive: true })
    .filter((file) => file.endsWith('.md'))
    .map((file) => path.posix.join(directory, file))
);

/** Turns a website route such as `/api/device-info#anchor` into a relative Markdown link. */
function relativeLink(page, link) {
  const [route, anchor] = link.split('#');
  const directory = path.posix.dirname(page);
  let target = route.startsWith('/')
    ? route.slice(1)
    : path.posix.join(directory, route);
  if (target.endsWith('/')) target += 'index.md';
  if (!target.endsWith('.md')) target += '.md';
  assert.ok(pages.includes(target), `${page}: no packaged page for ${link}`);
  return `${path.posix.relative(directory, target)}${anchor ? `#${anchor}` : ''}`;
}

fs.rmSync(destination, { recursive: true, force: true });
for (const page of pages) {
  const text = fs
    .readFileSync(path.join(source, page), 'utf8')
    .replace(/<\/span> (?=<span class="rp-badge)/g, ' · ')
    .replace(/<span class="rp-badge[^>]*>|<\/span>/g, '')
    .replace(
      /\]\((\/[^)\s]*|\.[^)\s]*)\)/g,
      (_match, link) => `](${relativeLink(page, link)})`
    );
  const file = path.join(destination, page);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
