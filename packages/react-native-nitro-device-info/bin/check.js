'use strict';

/** Runs the rules and prints the result. See `rules.js` for what is checked. */

const fs = require('fs');
const path = require('path');
const { findProblems } = require('./rules');
const pkg = require('../package.json');

const SEVERITIES = ['error', 'warning', 'info'];

function report(result) {
  for (const {
    file,
    line,
    column,
    severity,
    rule,
    message,
    fix,
    docs,
  } of result.findings) {
    const place = line === null ? file : `${file}:${line}:${column}`;
    console.log(`${place}  ${severity}  ${rule}`);
    console.log(`  ${message}`);
    console.log(`  Fix: ${fix}`);
    console.log(`  Docs: ${docs}\n`);
  }
  for (const { file, message } of result.errors) {
    console.log(`${file}  not checked: ${message}\n`);
  }
  const counts = SEVERITIES.map(
    (severity) =>
      `${severity}: ${result.findings.filter((f) => f.severity === severity).length}`
  );
  console.log(
    `${counts.join(', ')}, not checked: ${result.errors.length} (${result.filesScanned} files)`
  );
}

/** Returns the exit code: 0 no errors, 1 errors found, 2 the check did not finish. */
function check(args) {
  const json = args.includes('--json');
  const fail = (message) => {
    console.error(`Error: ${message}`);
    return 2;
  };
  const unknown = args.find((arg) => arg.startsWith('-') && arg !== '--json');
  if (unknown) return fail(`unknown option: ${unknown}`);
  const paths = args.filter((arg) => !arg.startsWith('-'));
  if (paths.length > 1) return fail('give one path');
  if (paths[0] === '') return fail('the path is empty');
  const root = path.resolve(paths[0] ?? '.');
  if (!fs.existsSync(root)) return fail(`path does not exist: ${root}`);

  let found;
  try {
    found = findProblems(root);
  } catch (error) {
    return fail(error.message);
  }
  const relative = (entry) => ({
    ...entry,
    file: path.relative(process.cwd(), entry.file).split(path.sep).join('/'),
  });
  const result = {
    schemaVersion: 1,
    package: pkg.name,
    version: pkg.version,
    filesScanned: found.filesScanned,
    findings: found.findings
      .map(relative)
      .sort(
        (a, b) =>
          SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity) ||
          a.file.localeCompare(b.file) ||
          (a.line ?? 0) - (b.line ?? 0)
      ),
    errors: found.errors.map(relative),
  };
  if (json) console.log(JSON.stringify(result, null, 2));
  else report(result);
  if (result.errors.length > 0) return 2;
  return result.findings.some((f) => f.severity === 'error') ? 1 : 0;
}

module.exports = { check };
