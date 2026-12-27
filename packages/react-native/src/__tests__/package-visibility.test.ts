import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const packages = join(__dirname, '../../..');
const kotlinDir = join(
  packages,
  'core/android/src/main/java/com/margelo/nitro/nitrodeviceinfo'
);
const kotlin = readdirSync(kotlinDir)
  .filter((name) => name.endsWith('.kt'))
  .map((name) => readFileSync(join(kotlinDir, name), 'utf8'))
  .join('\n');

/** The packages that the Kotlin code looks up: the `*_PACKAGES` lists and the literal names. */
function packagesInCode(): string[] {
  const lists = [...kotlin.matchAll(/val \w+_PACKAGES =\s*listOf\(([^)]*)\)/g)];
  const inLists = lists.flatMap(([, body]) =>
    [...body!.matchAll(/"([^"]+)"/g)].map(([, name]) => name!)
  );
  const literals = [...kotlin.matchAll(/getPackageInfo\("([^"]+)"/g)].map(
    ([, name]) => name!
  );
  return [...inLists, ...literals].sort();
}

test.each(['react-native', 'nitro-ui'])(
  'the %s manifest declares the packages that the code looks up',
  (host) => {
    const manifest = readFileSync(
      join(packages, host, 'android/src/main/AndroidManifest.xml'),
      'utf8'
    );
    const declared = [...manifest.matchAll(/<package android:name="([^"]+)"/g)];
    expect(declared.map(([, name]) => name).sort()).toEqual(packagesInCode());
    expect(manifest).not.toContain('QUERY_ALL_PACKAGES');
  }
);

test('every package lookup is one that the check above can read', () => {
  const lookups = [...kotlin.matchAll(/getPackageInfo\(([^,]+),/g)].map(
    ([, argument]) => argument!
  );
  const unknown = lookups.filter(
    (argument) => !/^("[^"]+"|context\.packageName|pkg)$/.test(argument)
  );
  expect(lookups.length).toBeGreaterThan(0);
  expect(unknown).toEqual([]);
});
