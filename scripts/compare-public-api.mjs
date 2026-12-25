// Extracts the public API of react-native-nitro-device-info from its emitted
// .d.ts files. Prints JSON, or with `--base <git-ref>` compares against the API
// at that ref and exits 1 on any difference.
//
// Usage: node scripts/compare-public-api.mjs [--base <git-ref>]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const repoRoot = path.resolve(import.meta.dirname, '..');
const pkgRel = 'packages/react-native-nitro-device-info';
const ts = createRequire(path.join(repoRoot, pkgRel, 'package.json'))(
  'typescript'
);

const ENTRIES = {
  '.': 'src/index.ts',
  './compat': 'src/compat/index.ts',
  './compat/expo': 'src/compat/expo.ts',
  'web (browser condition / .web.ts)': 'src/index.web.ts',
};

const typeFlags =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType;

function extract(root) {
  const pkgDir = path.join(root, pkgRel);
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'public-api-dts-'));
  try {
    const config = ts.getParsedCommandLineOfConfigFile(
      path.join(pkgDir, 'tsconfig.build.json'),
      {
        noEmit: false,
        declaration: true,
        emitDeclarationOnly: true,
        outDir,
        rootDir: path.join(pkgDir, 'src'),
      },
      { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} }
    );
    const emitResult = ts
      .createProgram(config.fileNames, config.options)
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
    // An older ref may not have every entry; its exports then all show as added.
    const entries = Object.entries(ENTRIES).filter(([, src]) =>
      fs.existsSync(path.join(pkgDir, src))
    );
    const program = ts.createProgram(entries.map(([, src]) => dtsOf(src)), {
      ...config.options,
      noEmit: true,
      paths: {
        '*': nm.flatMap((d) => [`${d}/*`, `${d}/@types/*`]),
      },
    });
    const checker = program.getTypeChecker();

    const api = {};
    for (const [entry, src] of entries) {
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
  if (sym.flags & ts.SymbolFlags.Class) {
    // shortcut: classes are not serialized structurally; add it when the package exports one.
    throw new Error(`${exported.getName()}: exported class is not supported`);
  }
  if (sym.flags & ts.SymbolFlags.Enum) {
    return {
      enum: Object.fromEntries(
        [...sym.exports.values()].map((m) => [
          m.getName(),
          checker.getConstantValue(m.valueDeclaration),
        ])
      ),
    };
  }
  const out = {};
  // `export type { x }` removes the value for callers although the alias resolves to the same symbol.
  if (
    exported.declarations?.some(
      (d) =>
        ts.isExportSpecifier(d) && (d.isTypeOnly || d.parent.parent.isTypeOnly)
    )
  ) {
    out.typeOnly = true;
  }
  if (sym.flags & ts.SymbolFlags.Value) {
    out.value = checker.typeToString(
      checker.getTypeOfSymbolAtLocation(sym, file),
      undefined,
      typeFlags
    );
  }
  const typeParameters = (decl) =>
    (decl.typeParameters ?? []).map((p) => normalize(p.getText()));
  if (sym.flags & ts.SymbolFlags.Interface) {
    // Merged interfaces have one declaration per block.
    const decls = sym.declarations.filter(ts.isInterfaceDeclaration);
    out.interface = {
      typeParameters: typeParameters(decls[0]),
      extends: decls.flatMap((d) =>
        (d.heritageClauses ?? []).flatMap((h) =>
          h.types.map((t) => normalize(t.getText()))
        )
      ),
      members: sortKeys(
        Object.fromEntries(
          decls
            .flatMap((d) => d.members)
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
  if (ts.isMethodSignature(member)) {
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

function sortKeys(obj) {
  return Object.fromEntries(
    Object.keys(obj)
      .sort()
      .map((k) => [k, obj[k]])
  );
}

function diff(base, head, prefix = '') {
  const lines = [];
  for (const key of [
    ...new Set([...Object.keys(base), ...Object.keys(head)]),
  ].sort()) {
    const p = prefix ? `${prefix} > ${key}` : key;
    const a = base[key];
    const b = head[key];
    if (a === undefined) lines.push(`+ ${p}: ${JSON.stringify(b)}`);
    else if (b === undefined) lines.push(`- ${p}: ${JSON.stringify(a)}`);
    else if (
      typeof a === 'object' &&
      typeof b === 'object' &&
      !Array.isArray(a)
    ) {
      lines.push(...diff(a, b, p));
    } else if (JSON.stringify(a) !== JSON.stringify(b)) {
      lines.push(
        `- ${p}: ${JSON.stringify(a)}`,
        `+ ${p}: ${JSON.stringify(b)}`
      );
    }
  }
  return lines;
}

function extractAtRef(ref) {
  const git = (...args) =>
    execFileSync('git', ['-C', repoRoot, ...args], { encoding: 'utf8' }).trim();
  const sha = git('rev-parse', '--verify', `${ref}^{commit}`);
  const wt = fs.mkdtempSync(path.join(os.tmpdir(), 'public-api-base-'));
  git('worktree', 'add', '--detach', wt, sha);
  try {
    // A fresh worktree has no installed dependencies; borrow this checkout's.
    for (const dir of ['', pkgRel]) {
      const src = path.join(repoRoot, dir, 'node_modules');
      if (fs.existsSync(src))
        fs.symlinkSync(src, path.join(wt, dir, 'node_modules'));
    }
    return extract(wt);
  } finally {
    git('worktree', 'remove', '--force', wt);
  }
}

const args = process.argv.slice(2);
const baseIdx = args.indexOf('--base');
if (args.length && (baseIdx !== 0 || args.length !== 2)) {
  console.error(
    'Usage: node scripts/compare-public-api.mjs [--base <git-ref>]'
  );
  process.exit(2);
}

const head = extract(repoRoot);
if (baseIdx === -1) {
  console.log(JSON.stringify(head, null, 2));
} else {
  const ref = args[1];
  const changes = diff(extractAtRef(ref), head);
  if (changes.length) {
    console.log(`Public API differs from ${ref}:\n${changes.join('\n')}`);
    process.exit(1);
  }
  console.log(`Public API matches ${ref}.`);
}
