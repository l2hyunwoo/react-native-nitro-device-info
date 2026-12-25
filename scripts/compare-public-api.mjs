// Extracts the public API of the React Native package from its emitted .d.ts
// files (packages/react-native on v2, packages/react-native-nitro-device-info on
// 1.x). Prints JSON, or with `--base <git-ref>` compares against the API at that
// ref and exits 1 on any difference that public-api-changes.json does not list, and on
// any listed difference that does not exist. When packages/nitro-ui exists, its API must
// also equal the RN package's API minus the RN-only entry points (both modes).
//
// Usage: node scripts/compare-public-api.mjs [--base <git-ref>]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const repoRoot = path.resolve(import.meta.dirname, '..');
const rnPackage = (root) =>
  ['packages/react-native', 'packages/react-native-nitro-device-info'].find(
    (rel) => fs.existsSync(path.join(root, rel))
  );
const ts = createRequire(path.join(repoRoot, 'package.json'))('typescript');

const ENTRIES = {
  '.': 'src/index.ts',
  './compat': 'src/compat/index.ts',
  './compat/expo': 'src/compat/expo.ts',
  'web (browser condition / .web.ts)': 'src/index.web.ts',
};

const typeFlags =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType;

// Keeps the entries the package publishes, so one that only one side has shows as a difference.
// An export this script does not know is an error: it would otherwise never be compared.
function publishedEntries(pkgDir, knownEntries) {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8')
  );
  const published = Object.keys(manifest.exports).filter(
    (entry) => entry !== './package.json'
  );
  const unknown = published.filter((entry) => !(entry in knownEntries));
  if (unknown.length) {
    throw new Error(
      `${manifest.name}: ${unknown.join(', ')} is exported but not compared; add it to ENTRIES`
    );
  }
  return Object.fromEntries(
    Object.entries(knownEntries).filter(
      ([entry]) => !entry.startsWith('.') || published.includes(entry)
    )
  );
}

// configDir supplies tsconfig.build.json; the NitroUI package has none and uses the RN one.
function extract(root, pkgRel, knownEntries = ENTRIES, configDir = pkgRel) {
  const pkgDir = path.join(root, pkgRel);
  const entries = publishedEntries(pkgDir, knownEntries);
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'public-api-dts-'));
  try {
    const config = ts.getParsedCommandLineOfConfigFile(
      path.join(root, configDir, 'tsconfig.build.json'),
      {
        noEmit: false,
        declaration: true,
        emitDeclarationOnly: true,
        outDir,
        rootDir: path.join(pkgDir, 'src'),
      },
      { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} }
    );
    const fileNames =
      configDir === pkgRel
        ? config.fileNames
        : Object.values(entries).map((src) => path.join(pkgDir, src));
    const emitResult = ts
      .createProgram(fileNames, config.options)
      .emit();
    const emitErrors = emitResult.diagnostics.filter(
      (d) => d.category === ts.DiagnosticCategory.Error
    );
    if (emitErrors.length) {
      throw new Error(
        ts.formatDiagnostics(emitErrors, {
          getCanonicalFileName: (f) => f,
          getCurrentDirectory: () => pkgDir,
          getNewLine: () => '\n',
        })
      );
    }

    // Emitted .d.ts files live outside the package, so resolve bare imports
    // (react-native-nitro-modules, react, ...) from the package's node_modules.
    const dtsOf = (src) =>
      path.join(outDir, src.replace(/^src\//, '').replace(/\.ts$/, '.d.ts'));
    const nm = [
      path.join(pkgDir, 'node_modules'),
      path.join(root, 'node_modules'),
    ];
    const program = ts.createProgram(Object.values(entries).map(dtsOf), {
      ...config.options,
      noEmit: true,
      paths: {
        '*': nm.flatMap((d) => [`${d}/*`, `${d}/@types/*`]),
      },
    });
    const checker = program.getTypeChecker();

    const api = {};
    for (const [entry, src] of Object.entries(entries)) {
      const file = program.getSourceFile(dtsOf(src));
      const moduleSymbol = checker.getSymbolAtLocation(file);
      const exports = {};
      for (const sym of checker.getExportsOfModule(moduleSymbol)) {
        exports[sym.getName()] = describe(checker, sym, file);
      }
      api[entry] = sortKeys(exports);
    }
    return api;
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
}

function describe(checker, exported, file) {
  const sym =
    exported.flags & ts.SymbolFlags.Alias
      ? checker.getAliasedSymbol(exported)
      : exported;
  // `export type { x }` removes the value for callers although the alias resolves to the same symbol.
  const typeOnly = exported.declarations?.some(
    (d) =>
      ts.isExportSpecifier(d) && (d.isTypeOnly || d.parent.parent.isTypeOnly)
  );
  // Nitro v1 specs are `declare class`es. Exported type-only, callers see only the instance
  // type, so it is described like the 1.x interface it replaces.
  const specClass =
    typeOnly && sym.flags & ts.SymbolFlags.Class
      ? sym.declarations.find(ts.isClassDeclaration)
      : undefined;
  if (!specClass && sym.flags & ts.SymbolFlags.Class) {
    // shortcut: classes are not serialized structurally; add it when the package exports one.
    throw new Error(`${exported.getName()}: exported class is not supported`);
  }
  const out = {};
  if (typeOnly) out.typeOnly = true;
  if (sym.flags & ts.SymbolFlags.Enum) {
    out.enum = Object.fromEntries(
      [...sym.exports.values()].map((m) => [
        m.getName(),
        checker.getConstantValue(m.valueDeclaration),
      ])
    );
    return out;
  }
  if (!specClass && sym.flags & ts.SymbolFlags.Value) {
    out.value = checker.typeToString(
      checker.getTypeOfSymbolAtLocation(sym, file),
      undefined,
      typeFlags
    );
  }
  const typeParameters = (decl) =>
    (decl.typeParameters ?? []).map((p) => normalize(p.getText()));
  if (specClass || sym.flags & ts.SymbolFlags.Interface) {
    // Merged interfaces have one declaration per block.
    const decls = specClass
      ? [specClass]
      : sym.declarations.filter(ts.isInterfaceDeclaration);
    out.interface = {
      typeParameters: typeParameters(decls[0]),
      extends: decls.flatMap((d) =>
        (d.heritageClauses ?? []).flatMap((h) =>
          h.types.map((t) => normalizeBase(t.getText()))
        )
      ),
      members: sortKeys(
        Object.fromEntries(
          decls
            .flatMap((d) => d.members)
            .filter((m) => !ts.isConstructorDeclaration(m))
            .map((m) =>
              m.name
                ? [m.name.getText(), memberSignature(checker, m)]
                : [normalize(m.getText()), ts.SyntaxKind[m.kind]]
            )
        )
      ),
    };
  } else if (sym.flags & ts.SymbolFlags.TypeAlias) {
    const decl = sym.declarations.find(ts.isTypeAliasDeclaration);
    out.type = checker.typeToString(
      checker.getDeclaredTypeOfSymbol(sym),
      undefined,
      typeFlags | ts.TypeFormatFlags.InTypeAlias
    );
    if (decl?.typeParameters) out.typeParameters = typeParameters(decl);
  }
  return out;
}

function memberSignature(checker, member) {
  const symbol = checker.getSymbolAtLocation(member.name);
  const type = checker.getTypeOfSymbolAtLocation(symbol, member);
  const optional = member.questionToken ? '?' : '';
  if (ts.isMethodSignature(member) || ts.isMethodDeclaration(member)) {
    // The symbol's type carries every overload; strip `| undefined` from optional methods.
    const signatures = checker
      .getNonNullableType(type)
      .getCallSignatures()
      .map((sig) => checker.signatureToString(sig, undefined, typeFlags));
    return `method${optional} ${signatures.join(' & ')}`;
  }
  const readonly = member.modifiers?.some(
    (m) => m.kind === ts.SyntaxKind.ReadonlyKeyword
  );
  return `${readonly ? 'readonly ' : ''}property${optional}: ${checker.typeToString(type, undefined, typeFlags)}`;
}

const normalize = (s) => s.replace(/\s+/g, ' ').trim();
// Nitro 0.x HybridObject takes the platform languages as a type argument; Nitro v1 moves them
// to the spec's decorators. The base type itself is Nitro's, so only its name is compared.
const normalizeBase = (s) => normalize(s).replace(/^HybridObject<.*>$/, 'HybridObject');

function sortKeys(obj) {
  return Object.fromEntries(
    Object.keys(obj)
      .sort()
      .map((k) => [k, obj[k]])
  );
}

// Returns { [path]: { base?, head? } } for every path whose value differs.
function diff(base, head, prefix = '') {
  const changes = {};
  for (const key of [
    ...new Set([...Object.keys(base), ...Object.keys(head)]),
  ].sort()) {
    const p = prefix ? `${prefix} > ${key}` : key;
    const a = base[key];
    const b = head[key];
    if (
      a !== undefined &&
      b !== undefined &&
      typeof a === 'object' &&
      typeof b === 'object' &&
      !Array.isArray(a)
    ) {
      Object.assign(changes, diff(a, b, p));
    } else if (JSON.stringify(a) !== JSON.stringify(b)) {
      changes[p] = { base: a, head: b };
    }
  }
  return changes;
}

const print = (p, { base, head }) =>
  [
    base === undefined ? '' : `- ${p}: ${JSON.stringify(base)}`,
    head === undefined ? '' : `+ ${p}: ${JSON.stringify(head)}`,
  ]
    .filter(Boolean)
    .join('\n');

function extractAtRef(ref) {
  const git = (...args) =>
    execFileSync('git', ['-C', repoRoot, ...args], { encoding: 'utf8' }).trim();
  const sha = git('rev-parse', '--verify', `${ref}^{commit}`);
  const wt = fs.mkdtempSync(path.join(os.tmpdir(), 'public-api-base-'));
  git('worktree', 'add', '--detach', wt, sha);
  try {
    // A fresh worktree has no installed dependencies; borrow this checkout's.
    const pkgRel = rnPackage(wt);
    for (const [from, to] of [
      ['', ''],
      [rnPackage(repoRoot), pkgRel],
    ]) {
      const src = path.join(repoRoot, from, 'node_modules');
      if (fs.existsSync(src))
        fs.symlinkSync(src, path.join(wt, to, 'node_modules'));
    }
    return extract(wt, pkgRel);
  } finally {
    git('worktree', 'remove', '--force', wt);
  }
}

function report(changes, label, allowed = {}) {
  const same = (p) =>
    p in changes &&
    p in allowed &&
    JSON.stringify(sortKeys(changes[p])) === JSON.stringify(sortKeys(allowed[p]));
  const unexpected = Object.keys(changes).filter((p) => !same(p));
  const missing = Object.keys(allowed).filter((p) => !same(p));
  if (unexpected.length) {
    console.error(
      `Public API differs from ${label}:\n${unexpected.map((p) => print(p, changes[p])).join('\n')}`
    );
  }
  if (missing.length) {
    console.error(
      `public-api-changes.json lists changes that do not exist:\n${missing.map((p) => print(p, allowed[p])).join('\n')}`
    );
  }
  if (unexpected.length || missing.length) return false;
  const count = Object.keys(allowed).length;
  console.error(
    `Public API matches ${label}${count ? `, with ${count} listed changes` : ''}.`
  );
  return true;
}

const args = process.argv.slice(2);
const baseIdx = args.indexOf('--base');
if (args.length && (baseIdx !== 0 || args.length !== 2)) {
  console.error(
    'Usage: node scripts/compare-public-api.mjs [--base <git-ref>]'
  );
  process.exit(2);
}

const head = extract(repoRoot, rnPackage(repoRoot));
// The NitroUI package has only the main entry point: /compat and web are RN-only.
const hostsMatch =
  !fs.existsSync(path.join(repoRoot, 'packages/nitro-ui')) ||
  report(
    diff(
      { '.': head['.'] },
      extract(
        repoRoot,
        'packages/nitro-ui',
        { '.': 'src/index.ts' },
        rnPackage(repoRoot)
      )
    ),
    'the RN package (NitroUI package)'
  );
if (baseIdx === -1) {
  console.log(JSON.stringify(head, null, 2));
  process.exit(hostsMatch ? 0 : 1);
}
const ref = args[1];
const baseMatch = report(
  diff(extractAtRef(ref), head),
  ref,
  JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'scripts/public-api-changes.json'), 'utf8')
  )
);
process.exit(baseMatch && hostsMatch ? 0 : 1);
