/**
 * jscodeshift transform: rewrite `react-native-device-info` import specifiers to
 * `react-native-nitro-device-info/compat`.
 *
 * With the `expo` option, `expo-device` and `expo-application` specifiers are also
 * rewritten, to `react-native-nitro-device-info/compat/expo`.
 *
 * Stage 1 — import-rewrite only. ES imports (default, named, namespace),
 * re-exports, and CommonJS `require(...)` are retargeted. Call sites
 * (e.g. `DeviceInfo.getModel()`) are intentionally left untouched.
 */

import type {
  API,
  FileInfo,
  Options,
  Transform,
} from 'jscodeshift';

const SOURCE_MODULE = 'react-native-device-info';
const TARGET_MODULE = 'react-native-nitro-device-info/compat';
const EXPO_SOURCE_MODULES = ['expo-device', 'expo-application'];
const EXPO_TARGET_MODULE = 'react-native-nitro-device-info/compat/expo';

const transform: Transform = (
  file: FileInfo,
  api: API,
  options: Options
): string | undefined => {
  const j = api.jscodeshift;
  const root = j(file.source);

  const targets = new Map([[SOURCE_MODULE, TARGET_MODULE]]);
  if (options.expo) {
    for (const source of EXPO_SOURCE_MODULES) {
      targets.set(source, EXPO_TARGET_MODULE);
    }
  }

  let rewritten = 0;

  const retarget = (path: {
    node: { source?: { value?: unknown } | null };
  }): void => {
    const target = targets.get(path.node.source?.value as string);
    if (target) {
      path.node.source = j.literal(target);
      rewritten += 1;
    }
  };

  // ES: import ... from, export { ... } from, export * from
  root.find(j.ImportDeclaration).forEach(retarget);
  root.find(j.ExportNamedDeclaration).forEach(retarget);
  root.find(j.ExportAllDeclaration).forEach(retarget);

  // CJS: require('...')
  root
    .find(j.CallExpression, {
      callee: { type: 'Identifier', name: 'require' },
    })
    .forEach(path => {
      const [arg] = path.node.arguments;
      if (arg?.type !== 'Literal' && arg?.type !== 'StringLiteral') return;
      const target = targets.get(arg.value as string);
      if (target) {
        arg.value = target;
        rewritten += 1;
      }
    });

  if (rewritten === 0) {
    return undefined;
  }

  // Surface the count to the CLI via stats() when available.
  if (typeof api.stats === 'function') {
    api.stats('specifiers', rewritten);
  }

  return root.toSource({ quote: 'single' });
};

export default transform;
export { SOURCE_MODULE, TARGET_MODULE, EXPO_TARGET_MODULE };
