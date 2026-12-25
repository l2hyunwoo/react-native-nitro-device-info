// Compares the /compat and /compat/expo values that the 1.x and 2.x smoke apps logged on the
// same device. Exits 1 if a key is missing on one side or a value differs. Values that change
// between two runs must have the same type and must both be a real value or both be a placeholder.
//
// Usage: node scripts/compare-compat-values.mjs <1.x smoke log> <2.x smoke log>
import fs from 'node:fs';

const VOLATILE =
  /Time|Memory|Storage|Uptime|BatteryLevel|PowerState|UniqueId|AndroidId|VendorId|IdForVendor|IpAddress|UserAgent|DeviceToken|Brightness/i;
const PLACEHOLDERS = ['unknown', '', -1, 0, null, '02:00:00:00:00:00'];

function read(file) {
  const values = {};
  for (const [, key, json] of fs
    .readFileSync(file, 'utf8')
    .matchAll(/SMOKE \S+ (compat(?:\/expo)?:\S+) \w+ ok \S+ (\{.*\})/g)) {
    // Hooks have no 1.x counterpart in the log.
    if (!/:use[A-Z]/.test(key)) values[key] = JSON.parse(json).value;
  }
  if (!Object.keys(values).length) throw new Error(`no compat values in ${file}`);
  return values;
}

// Replaces real values by their type, so only the shape and the placeholders are compared.
const shape = (value) => {
  if (PLACEHOLDERS.includes(value)) return value;
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape(value[key])]));
  }
  return typeof value;
};

const [before, after] = process.argv.slice(2);
if (!after) {
  console.error('Usage: node scripts/compare-compat-values.mjs <1.x smoke log> <2.x smoke log>');
  process.exit(2);
}
const old = read(before);
const now = read(after);
const keys = [...new Set([...Object.keys(old), ...Object.keys(now)])].sort();
const comparable = (key, value) =>
  JSON.stringify(VOLATILE.test(key) ? shape(value) : value);
const different = keys.filter(
  (key) => !(key in old) || !(key in now) || comparable(key, old[key]) !== comparable(key, now[key])
);
for (const key of different) {
  console.error(`${key}: 1.x ${JSON.stringify(old[key])}, 2.x ${JSON.stringify(now[key])}`);
}
console.log(
  `${keys.length} values, ${keys.filter((key) => VOLATILE.test(key)).length} compared by type, ${different.length} different`
);
process.exit(different.length ? 1 : 0);
