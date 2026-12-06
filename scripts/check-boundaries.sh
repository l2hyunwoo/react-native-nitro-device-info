#!/usr/bin/env bash
# Checks two host boundaries. Exit 0 only when both hold.
# 1. The published NitroUI package imports nothing from react-native or react-native-nitro-modules.
# 2. Shared native code never blocks a thread waiting for another one.
# Prerequisite: nitrogen has run in packages/nitro-ui (the pack includes nitrogen/generated).
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
status=0

cd "$root/packages/nitro-ui"
files=$(npm pack --dry-run --json 2>/dev/null |
  node -e 'const [p] = JSON.parse(require("fs").readFileSync(0, "utf8"));
for (const f of p.files) if (/\.(m?[jt]sx?|c[jt]s)$/.test(f.path)) console.log(f.path);')
[[ -n $files ]] || { echo "no JS or TS files in the NitroUI pack" >&2; exit 1; }
# Import, side-effect import, re-export and require(), including subpaths. Comments do not match.
if grep -nE "^\s*(import|export)\b[^;]*['\"]react-native(-nitro-modules)?(/[^'\"]*)?['\"]|require\(['\"]react-native" $files; then
  echo "The NitroUI package imports React Native." >&2
  status=1
fi

cd "$root/packages/core"
if grep -rnE "main\.sync|DispatchSemaphore|DispatchGroup.*wait|CountDownLatch|runBlocking|Thread\.sleep|\.join\(\)|Future<" ios android; then
  echo "Shared native code has a blocking wait." >&2
  status=1
fi

exit $status
