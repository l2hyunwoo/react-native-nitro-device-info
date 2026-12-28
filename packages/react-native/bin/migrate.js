#!/usr/bin/env node
'use strict';

/**
 * CLI: `npx -p @nitro-device-info/react-native nitro-device-info migrate [path]`
 *
 * Rewrites `react-native-device-info` module specifiers to
 * `@nitro-device-info/react-native/compat` across the target path. `--expo` also
 * rewrites `expo-device` and `expo-application`. `--from-1x` rewrites
 * `react-native-nitro-device-info` imports instead, and lists the lines that 2.x
 * may change. Call sites are left untouched.
 * `check [path] [--json]` lists the calls whose value changes. It only reads files.
 * Uses only Node.js built-ins and the app's own parser, so it runs from the published package.
 */

const path = require('path');
const fs = require('fs');
const { check } = require('./check');
const from1x = require('./from-1x');

const TARGETS = {
  'react-native-device-info': '@nitro-device-info/react-native/compat',
};
const EXPO_TARGETS = {
  'expo-device': '@nitro-device-info/react-native/compat/expo',
  'expo-application': '@nitro-device-info/react-native/compat/expo',
};
// shortcut: text match, so import statements quoted in comments and strings are rewritten too;
// parse the source if that becomes a problem.
const SPECIFIER =
  /(\bfrom\s*|\bimport\s*|\brequire\s*\(\s*)(['"])(react-native-device-info|expo-device|expo-application)\2/g;
const IGNORED_DIRS = new Set(['node_modules', '.git', 'lib', 'build', 'dist']);

function printUsage() {
  console.log(
    [
      'Usage: npx -p @nitro-device-info/react-native nitro-device-info migrate [path] [--expo | --from-1x] [--dry] [--extensions=js,jsx,ts,tsx]',
      '       npx -p @nitro-device-info/react-native nitro-device-info check [path] [--json]',
      '',
      '`check` lists the calls whose value changes after a move from',
      '`react-native-device-info`. It only reads files.',
      'Exit codes: 0 no errors, 1 errors found, 2 the check did not finish.',
      '',
      '`migrate` rewrites `react-native-device-info` imports to',
      '`@nitro-device-info/react-native/compat`. Call sites are not modified.',
      '',
      'Arguments:',
      '  path                 File or directory to migrate (default: current directory).',
      '',
      'Options:',
      '  --expo               Also rewrite `expo-device` and `expo-application` imports to',
      '                       `@nitro-device-info/react-native/compat/expo`.',
      '  --from-1x            Rewrite `react-native-nitro-device-info` (1.x) imports to',
      '                       `@nitro-device-info/react-native` instead, and list lines to check.',
      '                       A comparison through a variable is not found.',
      '  --dry                Preview changes without writing files.',
      '  --extensions=LIST    Comma-separated file extensions (default: js,jsx,ts,tsx).',
      '  -h, --help           Show this help.',
    ].join('\n')
  );
}

/** Source files under `entry`, without following symbolic links. */
function sourceFiles(entry, extensions) {
  if (!fs.statSync(entry).isDirectory()) {
    return extensions.has(path.extname(entry)) ? [entry] : [];
  }
  return fs.readdirSync(entry, { withFileTypes: true }).flatMap(child => {
    const file = path.join(entry, child.name);
    if (child.isDirectory()) {
      return IGNORED_DIRS.has(child.name) ? [] : sourceFiles(file, extensions);
    }
    return child.isFile() && extensions.has(path.extname(child.name))
      ? [file]
      : [];
  });
}

function main() {
  const argv = process.argv.slice(2);

  if (argv[0] === 'check' && !argv.includes('-h') && !argv.includes('--help')) {
    process.exitCode = check(argv.slice(1));
    return;
  }

  // Drop the leading `migrate` subcommand if present.
  const args = argv[0] === 'migrate' ? argv.slice(1) : argv;

  if (args.includes('-h') || args.includes('--help')) {
    printUsage();
    return;
  }

  const dry = args.includes('--dry');
  const isFrom1x = args.includes('--from-1x');
  if (isFrom1x && args.includes('--expo')) {
    console.error('Error: use --expo and --from-1x in separate runs.');
    process.exitCode = 1;
    return;
  }
  const targets = isFrom1x
    ? from1x.TARGETS
    : args.includes('--expo')
      ? { ...TARGETS, ...EXPO_TARGETS }
      : TARGETS;
  const specifier = isFrom1x ? from1x.SPECIFIER : SPECIFIER;
  const sources = Object.keys(targets);
  // The 1.x sources are import paths of one package.
  const oldPackages = isFrom1x ? ['react-native-nitro-device-info'] : sources;
  const extensionsArg = args.find(arg => arg.startsWith('--extensions='));
  const extensions = new Set(
    (extensionsArg ? extensionsArg.split('=')[1] : 'js,jsx,ts,tsx')
      .split(',')
      .map(ext => '.' + ext.replace(/^\./, ''))
  );

  const positional = args.filter(arg => !arg.startsWith('-'));
  const target = path.resolve(positional[0] || process.cwd());

  if (!fs.existsSync(target)) {
    console.error(`Error: path does not exist: ${target}`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Rewriting ${sources.join(', ')} imports under: ${target}${dry ? ' (dry run)' : ''}`
  );

  let changed = 0;
  let unchanged = 0;
  let specifiers = 0;
  let errors = 0;
  const toCheck = [];
  for (const file of sourceFiles(target, extensions)) {
    try {
      let count = 0;
      const input = fs.readFileSync(file, 'utf8');
      if (isFrom1x) {
        for (const { line, reason } of from1x.findChanges(input)) {
          toCheck.push(`${path.relative(process.cwd(), file)}:${line} — ${reason}`);
        }
      }
      const output = input.replace(specifier, (match, prefix, quote, source) => {
        if (!targets[source]) return match;
        count += 1;
        return `${prefix}${quote}${targets[source]}${quote}`;
      });
      if (count === 0) {
        unchanged += 1;
        continue;
      }
      if (!dry) {
        fs.writeFileSync(file, output);
      }
      changed += 1;
      specifiers += count;
    } catch (error) {
      console.error(`Error: ${file}: ${error.message}`);
      errors += 1;
    }
  }

  console.log('');
  console.log('Migration summary');
  console.log('-----------------');
  console.log(`  Files changed:        ${changed}`);
  console.log(`  Specifiers rewritten: ${specifiers}`);
  console.log(`  Files unchanged:      ${unchanged}`);
  if (errors) {
    console.log(`  Files with errors:    ${errors}`);
  }
  if (isFrom1x) {
    console.log('');
    console.log(`Lines to check (not changed): ${toCheck.length}`);
    toCheck.forEach(entry => console.log(`  ${entry}`));
  }
  console.log('');
  console.log('Next steps:');
  console.log(
    `  1. Remove the old dependencies you no longer use:  npm uninstall ${oldPackages.join(' ')}`
  );
  if (isFrom1x) {
    console.log(
      '  2. Rename the package in app.json plugins and in jest.mock() calls.'
    );
    console.log(
      '  3. Run TypeScript: it finds the values that can now be undefined.'
    );
  } else {
    console.log(
      '  2. Handle the calls below. Their values change: getUniqueId on iOS,'
    );
    console.log(
      '     getInstanceId, getAppSetId, getUserAgentSync, getInstallReferrerSync.'
    );
    console.log('');
    // Findings are for the next step, so they do not make the migration itself fail.
    if (check([target]) === 2) {
      console.log(
        'Run `npx -p @nitro-device-info/react-native nitro-device-info check` to list them.'
      );
    }
  }

  if (errors) {
    process.exitCode = 1;
  }
}

main();
