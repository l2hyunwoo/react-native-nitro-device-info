// Compares the platform tables in the docs with platform-support.json; `--write` updates the docs.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const { platforms, members } = JSON.parse(
  fs.readFileSync(
    path.join(root, 'packages/core/platform-support.json'),
    'utf8'
  )
);
const released = Object.keys(platforms).filter((id) => platforms[id].released);

const pages = {
  'docs/docs/api/platform-support.md': { note: 'Notes', never: 'never called' },
  'docs/docs/ko/api/platform-support.md': {
    note: '참고',
    never: '호출되지 않음',
  },
};

function table({ note, never }) {
  const row = (cells) => `| ${cells.join(' | ')} |`;
  const lines = [
    row(['API', ...released.map((id) => platforms[id].name), note]),
    row(Array(released.length + 2).fill('---')),
  ];
  for (const [name, { supported, fallback, notes = {} }] of Object.entries(
    members
  )) {
    // Members without a value on any Apple platform are listed on the API pages.
    if (!released.some((id) => supported.includes(id))) continue;
    // null stands for undefined in platform-support.json.
    const value =
      fallback === undefined
        ? never
        : `\`${JSON.stringify(fallback).replaceAll('null', 'undefined')}\``;
    lines.push(
      row([
        `\`${name}\``,
        ...released.map((id) => (supported.includes(id) ? '✅' : value)),
        released
          .filter((id) => notes[id])
          .map((id) => `${platforms[id].name}: ${notes[id]}`)
          .join(' '),
      ])
    );
  }
  return lines.join('\n');
}

const write = process.argv.includes('--write');
const block =
  /(<!-- platform-support:start -->\n\n)[\s\S]*?(\n\n<!-- platform-support:end -->)/;
const problems = [];
for (const [page, labels] of Object.entries(pages)) {
  const file = path.join(root, page);
  const source = fs.readFileSync(file, 'utf8');
  if (!block.test(source)) {
    problems.push(`${page}: no platform-support markers`);
    continue;
  }
  const output = source.replace(
    block,
    (_match, start, end) => start + table(labels) + end
  );
  if (output === source) continue;
  if (write) {
    fs.writeFileSync(file, output);
    console.log(`Updated ${page}`);
  } else {
    problems.push(`${page}: the table differs from platform-support.json`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  console.error('Run `yarn docs:platforms --write` to update the tables.');
  process.exitCode = 1;
} else {
  console.log('Platform tables match platform-support.json');
}
