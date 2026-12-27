'use strict';

/** Finds, parses, and walks the app's source files. Never writes. */

const fs = require('fs');
const path = require('path');

const EXTENSIONS = new Set([
  '.js',
  '.jsx',
  '.ts',
  '.tsx',
  '.mjs',
  '.cjs',
  '.mts',
  '.cts',
]);
const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.expo',
  'Pods',
  'build',
  'dist',
  'coverage',
]);

/** Files under `entry` that `accept` keeps, without following symbolic links. */
function listFiles(entry, accept) {
  if (!fs.statSync(entry).isDirectory()) return accept(entry) ? [entry] : [];
  return fs.readdirSync(entry, { withFileTypes: true }).flatMap((child) => {
    const file = path.join(entry, child.name);
    if (child.isDirectory()) {
      return IGNORED_DIRS.has(child.name) ? [] : listFiles(file, accept);
    }
    return child.isFile() && accept(file) ? [file] : [];
  });
}

const isSource = (file) =>
  EXTENSIONS.has(path.extname(file)) && !/\.d\.[cm]?ts$/.test(file);

// React Native depends on @react-native/codegen, which depends on @babel/parser.
// Using the app's copy keeps this package free of dependencies.
function loadParser(from) {
  const resolve = (id, base) => require.resolve(id, { paths: [base] });
  const chains = [
    ['@babel/parser'],
    ['@babel/core/package.json', '@babel/parser'],
    [
      'react-native/package.json',
      '@react-native/codegen/package.json',
      '@babel/parser',
    ],
  ];
  for (const start of [from, __dirname]) {
    for (const chain of chains) {
      try {
        let file = start;
        for (const id of chain) {
          file = resolve(id, file === start ? start : path.dirname(file));
        }
        return require(file);
      } catch {
        // Try the next place.
      }
    }
  }
  throw new Error(
    'Cannot find @babel/parser. Install the app dependencies and run this command in the app folder.'
  );
}

function parse(parser, file, code) {
  const typescript = /\.[cm]?tsx?$/.test(file);
  return parser.parse(code, {
    sourceType: 'unambiguous',
    allowReturnOutsideFunction: true,
    plugins: typescript
      ? [
          'typescript',
          'decorators-legacy',
          ...(file.endsWith('x') ? ['jsx'] : []),
        ]
      : ['flow', 'jsx', 'decorators-legacy'],
  });
}

/** Parses each source file whose text passes `accept` and calls `visit(file, ast, code)`. */
function readSources(root, accept, visit) {
  const files = listFiles(root, isSource);
  const errors = [];
  let parser;
  for (const file of files) {
    let code;
    try {
      code = fs.readFileSync(file, 'utf8');
    } catch (error) {
      errors.push({ file, message: error.message });
      continue;
    }
    if (!accept(code)) continue;
    parser ??= loadParser(
      fs.statSync(root).isDirectory() ? root : path.dirname(root)
    );
    let ast;
    try {
      ast = parse(parser, file, code);
    } catch (error) {
      errors.push({ file, message: error.message });
      continue;
    }
    visit(file, ast, code);
  }
  return { filesScanned: files.length, errors };
}

/** Calls `visit(node, ancestors)` for every node, parents first. */
function walk(node, visit, ancestors = []) {
  visit(node, ancestors);
  const inside = [...ancestors, node];
  for (const [key, value] of Object.entries(node)) {
    if (key === 'loc' || key.endsWith('Comments') || key === 'tokens') continue;
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child && typeof child.type === 'string') walk(child, visit, inside);
    }
  }
}

/** The module name in `import`, `export from`, `require()`, `import()`, and `jest.mock()`. */
function moduleSpecifier(node) {
  if (/^(Import|ExportNamed|ExportAll)Declaration$/.test(node.type)) {
    return node.source;
  }
  if (node.type === 'ImportExpression') return node.source;
  if (node.type === 'TSImportEqualsDeclaration') {
    return node.moduleReference.expression ?? null;
  }
  if (node.type !== 'CallExpression') return null;
  const { callee } = node;
  const loads =
    callee.type === 'Import' ||
    (callee.type === 'Identifier' && callee.name === 'require') ||
    (callee.type === 'MemberExpression' && callee.object.name === 'jest');
  const [first] = node.arguments;
  return loads && first?.type === 'StringLiteral' ? first : null;
}

const ALL = '*';
const isScope = ({ type }) =>
  /^(Program|BlockStatement|SwitchStatement|CatchClause|StaticBlock|For\w*Statement)$/.test(
    type
  ) || isFunction({ type });
const isFunction = ({ type }) =>
  /^(Function(Declaration|Expression)|ArrowFunctionExpression|(Object|Class|ClassPrivate)Method)$/.test(
    type
  );
const isCast = ({ type }) =>
  /^(TS(As|Satisfies|NonNull|Instantiation)Expression|TSTypeAssertion|TypeCastExpression|ParenthesizedExpression)$/.test(
    type
  );
const isMember = ({ type }) => /^((Optional|JSX)?MemberExpression)$/.test(type);
const isPromisedModule = (node) =>
  node.type === 'ImportExpression' || node.callee?.type === 'Import';

const isUnknownKey = (computed, key) =>
  Boolean(computed) && key.type !== 'StringLiteral';

const keyName = ({ computed, property, key = property }) =>
  computed ? key.value : (key.name ?? key.value);

/**
 * Follows names through the scopes of a file. `wholeNames` are exports that stand for
 * the module. The value of a name is unknown after it is assigned again,
 * and in other functions, which can run later. The target of that assignment still has
 * the old value, so a rule can report that the check stops following the name there.
 *
 * - `valueOf(node, ancestors)`: the exported name that an expression refers to, `ALL` for
 *   the module itself, or null.
 * - `bindingOf(node, ancestors)`: the object that stands for an identifier's declaration.
 * - `definitionOf(node, ancestors)`: the function, class, or initial value that an
 *   identifier names in this file, as `{ node, ancestors }`, or null.
 */
function createResolver(ast, modules, wholeNames = ['default']) {
  const scopes = new Map();
  const exported = (key) => (wholeNames.includes(key) ? ALL : (key ?? null));
  const declare = (scope, name, binding = {}) => {
    if (!scopes.has(scope)) scopes.set(scope, new Map());
    scopes.get(scope).set(name, binding);
  };
  const bindingOf = ({ type, name }, ancestors) => {
    if (!/^(JSX)?Identifier$/.test(type)) return null;
    const scope = ancestors.findLast((item) => scopes.get(item)?.has(name));
    return scope ? scopes.get(scope).get(name) : null;
  };
  const knownBindingOf = (node, ancestors) => {
    const binding = bindingOf(node, ancestors);
    if (!binding) return null;
    const { set, change } = binding;
    if (node === set?.target) return null;
    if (node === change?.target) return binding;
    const home = ancestors.findLast(isFunction);
    if (set && set.home === home && node.start < set.start) return null;
    const isKnown =
      !change ||
      (change.home === home &&
        (node.start < change.start ||
          (node.start >= change.right.start && node.end <= change.right.end)));
    return isKnown ? binding : null;
  };
  const definitionOf = (node, ancestors) =>
    knownBindingOf(node, ancestors)?.definition ?? null;

  /** `from` is the expression that is taken apart; `keys` are the keys that lead to `target`. */
  const bind = (scope, target, from = null, keys = []) => {
    switch (target?.type) {
      case 'Identifier':
        declare(scope, target.name, {
          from,
          keys,
          definition: keys.length === 0 ? from : null,
        });
        break;
      case 'AssignmentPattern':
        bind(scope, target.left, from, keys);
        break;
      case 'RestElement':
        bind(scope, target.argument, from, keys);
        break;
      case 'TSParameterProperty':
        bind(scope, target.parameter);
        break;
      case 'ArrayPattern':
        for (const element of target.elements) bind(scope, element);
        break;
      case 'ObjectPattern':
        for (const property of target.properties) {
          if (property.type === 'RestElement') {
            bind(scope, property, from, keys);
          } else {
            bind(scope, property.value, from, [...keys, keyName(property)]);
          }
        }
        break;
      default:
    }
  };

  const active = new Set();
  const valueOfBinding = (binding) => {
    if (!binding) return null;
    if (binding.value) return binding.value;
    if (!binding.from || active.has(binding)) return null;
    active.add(binding);
    const start = valueOf(binding.from.node, binding.from.ancestors);
    active.delete(binding);
    return binding.keys.reduce(
      (value, key) => (value === ALL ? exported(key) : null),
      start
    );
  };
  const valueOf = (node, ancestors) => {
    if (!node) return null;
    if (isCast(node)) return valueOf(node.expression, ancestors);
    if (node.type === 'AwaitExpression') {
      const loaded = node.argument;
      return isPromisedModule(loaded) &&
        modules.has(moduleSpecifier(loaded)?.value)
        ? ALL
        : null;
    }
    if (/^(JSX)?Identifier$/.test(node.type)) {
      return valueOfBinding(knownBindingOf(node, ancestors));
    }
    if (isMember(node)) {
      return valueOf(node.object, ancestors) === ALL
        ? exported(keyName(node))
        : null;
    }
    const isRequired =
      node.type === 'CallExpression' && node.callee.name === 'require';
    return isRequired && modules.has(moduleSpecifier(node)?.value) ? ALL : null;
  };

  const writes = [];
  walk(ast.program, (node, ancestors) => {
    const scope = ancestors.findLast(isScope) ?? ast.program;
    if (node.type === 'ImportDeclaration') {
      const isOurs = modules.has(node.source.value);
      for (const { type, local, imported } of node.specifiers) {
        const value =
          type === 'ImportSpecifier'
            ? exported(imported.name ?? imported.value)
            : ALL;
        declare(ast.program, local.name, { value: isOurs ? value : null });
      }
    } else if (node.type === 'TSImportEqualsDeclaration') {
      const isOurs = modules.has(moduleSpecifier(node)?.value);
      declare(scope, node.id.name, { value: isOurs ? ALL : null });
    } else if (node.type === 'VariableDeclarator') {
      const isVar = ancestors.at(-1).kind === 'var';
      const home = isVar
        ? (ancestors.findLast(isFunction) ?? ast.program)
        : scope;
      const isAgain = isVar && scopes.get(home)?.has(node.id.name);
      if (node.init && isAgain) {
        const { start, id, init } = node;
        writes.push({ start, target: id, right: init, ancestors });
      } else if (node.init) bind(home, node.id, { node: node.init, ancestors });
      else if (!scopes.get(home)?.has(node.id.name)) {
        bind(home, node.id);
        const binding = scopes.get(home)?.get(node.id.name);
        if (binding) binding.isUnset = true;
      }
    } else if (/^(Function|Class)Declaration$/.test(node.type) && node.id) {
      declare(scope, node.id.name, { definition: { node, ancestors } });
    } else if (/^(Function|Class)Expression$/.test(node.type) && node.id) {
      declare(node, node.id.name, { definition: { node, ancestors } });
    } else if (
      node.type === 'AssignmentExpression' &&
      node.left.type === 'Identifier'
    ) {
      const { start, left, right } = node;
      writes.push({ start, target: left, right, ancestors });
    }
    if (isFunction(node)) {
      for (const param of node.params) bind(node, param);
    }
    if (node.type === 'CatchClause') bind(node, node.param);
  });
  for (const { start, target, right, ancestors } of writes) {
    const binding = bindingOf(target, ancestors);
    if (!binding) continue;
    const home = ancestors.findLast(isFunction);
    const write = { start, target, right, home };
    if (binding.isUnset) {
      const from = { node: right, ancestors };
      Object.assign(binding, { from, definition: from, isUnset: false });
      binding.set = write;
    } else {
      binding.change ??= write;
    }
  }
  return { valueOf, bindingOf, definitionOf };
}

/** False for an identifier that is a name (key, type, declaration, export) and not a value. */
function isReference(node, ancestors) {
  const parent = ancestors.at(-1);
  if (node.type !== 'Identifier') return false;
  if (parent.type.startsWith('TS') && !isCast(parent)) {
    return parent.type === 'TSExportAssignment';
  }
  if (
    /^(Import|Export\w*Specifier|GenericType|QualifiedType|ObjectType|FunctionType|Declare|TypeofType|ArrayPattern|RestElement|Meta)/.test(
      parent.type
    )
  ) {
    return false;
  }
  if (parent.type === 'AssignmentPattern') return parent.right === node;
  if (
    parent.type === 'ObjectProperty' &&
    ancestors.at(-2).type === 'ObjectPattern'
  ) {
    return false;
  }
  const isName =
    parent.id === node ||
    parent.label === node ||
    parent.param === node ||
    parent.params?.includes(node) ||
    (!parent.computed && (parent.key === node || parent.property === node));
  return !isName;
}

/**
 * True when other code gets the value of `node`, so later uses are not visible here.
 * Reading a property of it or giving it a local name is not passing it on.
 */
function isPassedOn(node, ancestors) {
  let index = ancestors.length - 1;
  let child = node;
  while (
    isCast(ancestors[index]) ||
    ancestors[index].type === 'AwaitExpression'
  ) {
    child = ancestors[index];
    index -= 1;
  }
  const parent = ancestors[index];
  if (isMember(parent) && parent.object === child) {
    return isUnknownKey(parent.computed, parent.property);
  }
  if (parent.type === 'VariableDeclarator') {
    return (
      ancestors[index - 2].type === 'ExportNamedDeclaration' ||
      parent.id.properties?.some((property) =>
        isUnknownKey(property.computed, property.key)
      )
    );
  }
  return parent.type !== 'ExpressionStatement';
}

module.exports = {
  ALL,
  createResolver,
  isCast,
  isFunction,
  isMember,
  isPassedOn,
  isPromisedModule,
  isReference,
  keyName,
  listFiles,
  moduleSpecifier,
  readSources,
  walk,
};
