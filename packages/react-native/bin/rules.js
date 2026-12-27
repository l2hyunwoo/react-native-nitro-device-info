'use strict';

const source = require('./source');
const { name } = require('../package.json');

const DOCS =
  'https://l2hyunwoo.github.io/react-native-nitro-device-info/next/api/migration';
const MODULES = new Set([
  'react-native-device-info',
  `${name}/compat`,
  // 1.x
  'react-native-nitro-device-info/compat',
]);

const INSTANCE_ID = {
  severity: 'error',
  message:
    "always returns 'unknown'. react-native-device-info returned the Firebase instance ID on Android when the app had Firebase.",
  fix: 'Get the ID from the Firebase Installations SDK, or create and store your own ID.',
};
const UNIQUE_ID = {
  severity: 'warning',
  message:
    'can return a different ID on iOS after the move. react-native-device-info saved the first ID in the Keychain; this package reads identifierForVendor and does not read the saved ID.',
  fix: 'If the server or stored data uses this ID, save the old ID while react-native-device-info is still installed, or let the server link the two IDs.',
};
/** Functions whose value changes when an app moves from react-native-device-info. */
const CHANGED = {
  getUniqueId: UNIQUE_ID,
  getUniqueIdSync: UNIQUE_ID,
  getInstanceId: INSTANCE_ID,
  getInstanceIdSync: INSTANCE_ID,
  getAppSetId: {
    severity: 'error',
    message:
      "always returns { id: 'unknown', scope: -1 }. react-native-device-info returned the real value on Android when the app had the App Set dependency.",
    fix: 'Call the Play services App Set SDK from your own native code, or stop using this value.',
  },
  getUserAgentSync: {
    severity: 'error',
    message:
      "always returns ''. react-native-device-info returned the real value on Android.",
    fix: 'Use `await getUserAgent()`.',
  },
  getInstallReferrerSync: {
    severity: 'error',
    message:
      "always returns 'unknown'. react-native-device-info returned the real value on Android.",
    fix: 'Use `await getInstallReferrer()`.',
  },
};

const NOT_VISIBLE = {
  severity: 'info',
  message:
    'Other code gets the whole module here, so the check cannot see which functions it calls.',
  fix: `Search the code that uses this for ${Object.keys(CHANGED).join(', ')}.`,
};

function findProblems(root) {
  const findings = [];
  const usesPackage = (code) =>
    [...MODULES].some((module) => code.includes(module));
  const { filesScanned, errors } = source.readSources(
    root,
    usesPackage,
    (file, ast) => {
      const { valueOf } = source.createResolver(ast, MODULES);
      const add = (node, rule, { severity, message, fix }) =>
        findings.push({
          rule,
          severity,
          file,
          line: node.loc.start.line,
          column: node.loc.start.column + 1,
          message,
          fix,
          docs: DOCS,
        });
      const report = (node, api) => {
        if (api === source.ALL) add(node, 'calls-not-visible', NOT_VISIBLE);
        else if (Object.hasOwn(CHANGED, api)) {
          const change = CHANGED[api];
          add(node, `changed-value/${api}`, {
            ...change,
            message: `${api}() ${change.message}`,
          });
        }
      };
      source.walk(ast.program, (node, ancestors) => {
        const isType =
          node.exportKind === 'type' || ancestors.at(-1)?.exportKind === 'type';
        if (isType) return;
        const from = node.source ?? ancestors.at(-1)?.source;
        const isOurs = MODULES.has(from?.value);
        if (node.type === 'ExportAllDeclaration' && isOurs) {
          report(node, source.ALL);
        } else if (node.type === 'ExportSpecifier') {
          const local = node.local.name;
          if (!from) report(node, valueOf(node.local, ancestors));
          else if (isOurs)
            report(node, local === 'default' ? source.ALL : local);
        } else if (node.type === 'ExportNamespaceSpecifier' && isOurs) {
          report(node, source.ALL);
        } else if (source.isMember(node)) {
          const api = valueOf(node, ancestors);
          if (api !== source.ALL) report(node.property, api);
          else if (source.isPassedOn(node, ancestors)) report(node, api);
        } else if (
          source.isPromisedModule(node) &&
          MODULES.has(source.moduleSpecifier(node)?.value)
        ) {
          const isAwaited = ancestors.at(-1).type === 'AwaitExpression';
          if (!isAwaited || source.isPassedOn(node, ancestors)) {
            report(node, source.ALL);
          }
        } else if (
          node.type === 'CallExpression' ||
          source.isReference(node, ancestors)
        ) {
          const api = valueOf(node, ancestors);
          if (api !== source.ALL || source.isPassedOn(node, ancestors)) {
            report(node, api);
          }
        }
      });
    }
  );
  return { filesScanned, findings, errors };
}

module.exports = { findProblems };
