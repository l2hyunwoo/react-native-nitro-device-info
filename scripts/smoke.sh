#!/usr/bin/env bash
# Smoke-tests every DeviceInfo member and hook on a simulator/emulator.
#
# Usage: bash scripts/smoke.sh <rn|nitro-ui> <ios|tvos|android>
#
# rn: builds the showcase Debug app and serves the smoke runner (example/showcase/src/smoke)
# from Metro started with NITRO_SMOKE=1.
# rn tvos: runs the same smoke runner in the app of .github/fixtures/tvos. NitroUI has no tvOS support.
# nitro-ui: builds example-nitro-ui in Release with the NitroUI CLI (Bun on PATH, after
# `bun install` in packages/nitro-ui and example-nitro-ui).
# Then launches the app, reads `SMOKE ...` lines from the device log and exits 0 only
# when fail=0, pass equals the expected item count, and the values the simulator/emulator
# knows (model, OS version, app ID) are the same.
#
# Environment:
#   SMOKE_METRO_PORT   Metro port for rn (default 8082)
#   SMOKE_CONFIG       debug (default) or release for rn ios|tvos; release embeds the smoke runner instead of using Metro
#   SMOKE_IOS_UDID     simulator UDID (default: first booted iPhone simulator)
#   SMOKE_TVOS_UDID    simulator UDID (default: first booted Apple TV simulator)
#   SMOKE_ANDROID_AVD  AVD to use (default nitro_release_verify); booted if not running
#   SMOKE_LOG_DIR      where logs go (default $TMPDIR/nitro-device-info-smoke)
set -euo pipefail

[[ "${1:-} ${2:-}" =~ ^(rn\ (ios|tvos|android)|nitro-ui\ (ios|android))$ ]] || {
  echo "Usage: bash scripts/smoke.sh <rn|nitro-ui> <ios|tvos|android> (tvos: rn only)" >&2
  exit 2
}
host=$1
platform=$2
root=$(cd "$(dirname "$0")/.." && pwd)
app=$root/example/showcase
project=NitroDeviceInfoExample
simulator_sdk=iphonesimulator
simulator_name=iPhone
simulator_udid=${SMOKE_IOS_UDID:-}
if [[ $platform == tvos ]]; then
  app=$root/.github/fixtures/tvos
  project=NitroDeviceInfoTv
  simulator_sdk=appletvsimulator
  simulator_name="Apple TV"
  simulator_udid=${SMOKE_TVOS_UDID:-}
fi
bundle_id=nitrodeviceinfo.example
config=${SMOKE_CONFIG:-debug}
case "$config $host $platform" in
  debug\ *) configuration=Debug ;;
  release\ rn\ ios | release\ rn\ tvos) configuration=Release ;;
  *) echo "SMOKE_CONFIG must be debug, or release for rn ios|tvos" >&2; exit 2 ;;
esac
export NITRO_SMOKE=1
port=${SMOKE_METRO_PORT:-8082}
log_dir=${SMOKE_LOG_DIR:-${TMPDIR:-/tmp}/nitro-device-info-smoke}
mkdir -p "$log_dir"
raw_log=$log_dir/device-$host-$platform.log
result_log=$log_dir/smoke-$host-$platform.log
nitro_ui_app=$root/example-nitro-ui
nitro_ui_id=com.example.nitrodeviceinfoexample
# The example installs packages/nitro-ui as a copy (file:), like a registry install; recopy it.
refresh_nitro_ui_package() {
  rm -rf node_modules/@nitro-device-info/nitro-ui && bun install
}
pids=()
restore_js_location=
cleanup() {
  for p in ${pids[@]+"${pids[@]}"}; do kill "$p" 2>/dev/null || true; done
  if [[ -n $restore_js_location ]]; then $restore_js_location >/dev/null 2>&1 || true; fi
}
trap cleanup EXIT
die() { echo "smoke: $*" >&2; exit 1; }

expected=$(node "$root/scripts/compare-public-api.mjs" | node -e '
  const entries = JSON.parse(require("fs").readFileSync(0, "utf8"));
  const api = entries["."];
  const members = Object.keys(api.DeviceInfo.interface.members).length;
  const hooks = Object.keys(api).filter((n) => /^use[A-Z]/.test(n)).length;
  // The compat entries are RN-only. Types and enums have no value to read; `DeviceInfo` is the
  // default export object. Two /compat hooks differ from the core hooks and are probed too.
  const values = (entry) => Object.entries(entries[entry]).filter(([, e]) => e.value !== undefined);
  const compat = process.argv[1] !== "rn" ? 0
    : values("./compat").filter(([n]) => !/^(use[A-Z]|default$|DeviceInfo$)/.test(n)).length +
      2 + values("./compat/expo").length;
  console.log(members + hooks + compat);' "$host")
echo "smoke: expecting $expected items"

if [[ $platform == tvos ]]; then
  if ! cmp -s "$app/package-lock.json" "$app/node_modules/.smoke-lock.json"; then
    echo "smoke: npm ci"
    (cd "$app" && npm ci --no-audit --no-fund) >"$log_dir/npm-ci.log" 2>&1 || die "npm ci failed"
    cp "$app/package-lock.json" "$app/node_modules/.smoke-lock.json"
  fi
  echo "smoke: setting up Swift packages (log: $log_dir/spm-tvos.log)"
  (bash "$app/spm-artifacts.sh" && cd "$app" && npx react-native spm --yes) >"$log_dir/spm-tvos.log" 2>&1 ||
    die "Swift package setup failed"
fi

if [[ $host == rn && $config == debug ]]; then
  if curl -sf "http://localhost:$port/status" >/dev/null; then
    die "port $port is already in use; stop that server or set SMOKE_METRO_PORT"
  fi
  (cd "$app" && exec npx react-native start --port "$port" --reset-cache) \
    >"$log_dir/metro-$platform.log" 2>&1 &
  pids+=($!)
fi

if [[ $platform != android ]]; then
  udid=${simulator_udid:-$(xcrun simctl list devices booted -j | node -e '
    const d = Object.values(JSON.parse(require("fs").readFileSync(0, "utf8")).devices).flat();
    console.log(d.find((x) => x.deviceTypeIdentifier.includes(process.argv[1].replace(" ", "-")))?.udid ?? "")' "$simulator_name")}
  [[ -n $udid ]] || die "no booted $simulator_name simulator; boot one or set its UDID"
  xcrun simctl boot "$udid" 2>/dev/null || true
  xcrun simctl bootstatus "$udid" -b >/dev/null
  if [[ $host == nitro-ui ]]; then
    echo "smoke: building NitroUI iOS (log: $log_dir/build-nitro-ui-ios.log)"
    (cd "$nitro_ui_app" && refresh_nitro_ui_package && bun run nitro-ui prepare && bun run ios --device "$udid" --release) \
      >"$log_dir/build-nitro-ui-ios.log" 2>&1 || die "NitroUI iOS build failed"
    bundle_id=$nitro_ui_id
    xcrun simctl terminate "$udid" "$bundle_id" 2>/dev/null || true
    # NitroUI logs console output to the unified log under the app's bundle ID.
    xcrun simctl spawn "$udid" log stream --style compact --level info \
      --predicate "subsystem == \"$bundle_id\"" >"$raw_log" 2>&1 &
    pids+=($!)
  else
  echo "smoke: building $platform (log: $log_dir/build-$platform.log)"
  xcodebuild -project "$app/ios/$project.xcodeproj" \
    -scheme "$project" -configuration "$configuration" -sdk "$simulator_sdk" \
    -destination "id=$udid" -derivedDataPath "$app/ios/build" \
    RCT_METRO_PORT="$port" build >"$log_dir/build-$platform.log" 2>&1 ||
    die "$platform build failed"
  xcrun simctl install "$udid" \
    "$app/ios/build/Build/Products/$configuration-$simulator_sdk/$project.app"
  xcrun simctl terminate "$udid" "$bundle_id" 2>/dev/null || true
  # The prebuilt React core ignores RCT_METRO_PORT; this user default selects the server.
  # Restore the previous value on exit so normal debug launches use their usual server.
  if prev_js_location=$(xcrun simctl spawn "$udid" defaults read "$bundle_id" RCT_jsLocation 2>/dev/null); then
    restore_js_location="xcrun simctl spawn $udid defaults write $bundle_id RCT_jsLocation $prev_js_location"
  else
    restore_js_location="xcrun simctl spawn $udid defaults delete $bundle_id RCT_jsLocation"
  fi
  xcrun simctl spawn "$udid" defaults write "$bundle_id" RCT_jsLocation "localhost:$port"
  xcrun simctl spawn "$udid" log stream --style compact --level info \
    --predicate 'subsystem == "com.facebook.react.log"' >"$raw_log" 2>&1 &
  pids+=($!)
  fi
  launch() { xcrun simctl launch --terminate-running-process "$udid" "$bundle_id" >/dev/null; }
  alive() { xcrun simctl spawn "$udid" launchctl list | grep "$bundle_id" >/dev/null; }
else
  avd=${SMOKE_ANDROID_AVD:-nitro_release_verify}
  find_serial() {
    for s in $(adb devices | awk '/^emulator-[0-9]+\tdevice$/ {print $1}'); do
      [[ $(adb -s "$s" emu avd name 2>/dev/null | head -1 | tr -d '\r') == "$avd" ]] && echo "$s" && return
    done
    return 0
  }
  serial=$(find_serial)
  if [[ -z $serial ]]; then
    "${ANDROID_HOME:-$HOME/Library/Android/sdk}/emulator/emulator" -avd "$avd" -no-snapshot-save \
      >"$log_dir/emulator.log" 2>&1 &
    for _ in $(seq 120); do serial=$(find_serial); [[ -n $serial ]] && break; sleep 2; done
    [[ -n $serial ]] || die "emulator $avd did not start"
  fi
  for _ in $(seq 150); do
    [[ $(adb -s "$serial" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r') == 1 ]] && break
    sleep 2
  done
  [[ $(adb -s "$serial" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r') == 1 ]] ||
    die "emulator $serial did not finish booting within 300s"
  abi=$(adb -s "$serial" shell getprop ro.product.cpu.abi | tr -d '\r')
  if [[ $host == nitro-ui ]]; then
    echo "smoke: building NitroUI Android for $serial/$abi (log: $log_dir/build-nitro-ui-android.log)"
    (cd "$nitro_ui_app" && refresh_nitro_ui_package && bun run nitro-ui prepare && bun run android --device "$serial" --release) \
      >"$log_dir/build-nitro-ui-android.log" 2>&1 || die "NitroUI Android build failed"
    bundle_id=$nitro_ui_id
    log_tag=NitroUI
  else
  echo "smoke: building Android for $serial/$abi (log: $log_dir/build-android.log)"
  # assemble + `adb -s` install so no other connected device is touched.
  (cd "$app/android" && ./gradlew app:assembleDebug --console=plain \
    -PreactNativeArchitectures="$abi" -PreactNativeDevServerPort="$port") \
    >"$log_dir/build-android.log" 2>&1 || die "Android build failed"
  adb -s "$serial" install -r "$app/android/app/build/outputs/apk/debug/app-debug.apk" >/dev/null
  adb -s "$serial" reverse "tcp:$port" "tcp:$port" >/dev/null
  log_tag=ReactNativeJS
  fi
  adb -s "$serial" shell am force-stop "$bundle_id"
  adb -s "$serial" logcat -c
  adb -s "$serial" logcat -v raw -s "$log_tag:I" >"$raw_log" 2>&1 &
  pids+=($!)
  launch() { adb -s "$serial" shell am start -n "$bundle_id/.MainActivity" >/dev/null; }
  alive() { [[ -n $(adb -s "$serial" shell pidof "$bundle_id" | tr -d '\r') ]]; }
fi

if [[ $host == rn && $config == debug ]]; then
  for _ in $(seq 60); do curl -sf "http://localhost:$port/status" >/dev/null && break; sleep 1; done
  curl -sf "http://localhost:$port/status" >/dev/null || die "Metro did not start (see $log_dir/metro-$platform.log)"
fi

launch
echo "smoke: launched; waiting up to 180s for SMOKE DONE"
done_line=
for i in $(seq 180); do
  done_line=$(grep -o 'SMOKE DONE pass=[0-9]* fail=[0-9]*' "$raw_log" || true)
  [[ -n $done_line ]] && break
  # Give the process a few seconds to appear before treating its absence as a crash.
  if (( i > 15 )) && ! alive; then die "app is not running (crash?); see $raw_log"; fi
  sleep 1
done
[[ -n $done_line ]] || die "no SMOKE DONE within 180s; see $raw_log"

# Reassemble chunked results (SMOKE+ lines) into one line per item. The iOS
# compact log style prints a backslash as \134.
grep -o "SMOKE[+]\{0,1\} $host .*" "$raw_log" | sed -E -e 's/[[:space:]]+$//' -e 's/\\134/\\/g' | awk -v host="$host" '
  $1 == "SMOKE" && $2 == host { if (line) print line; line = $0; next }
  { sub("^SMOKE[+] " host " [^ ]+ ", ""); line = line $0 }
  END { if (line) print line }' >"$result_log"
echo "$done_line" >>"$result_log"

grep ' fail ' "$result_log" || true

mismatches=0
expect_value() {
  local line
  line=$(grep "^SMOKE $host $1 " "$result_log" || true)
  [[ $line == *" {\"value\":$2}" ]] && return
  echo "smoke: $1 should be $2, got: $line"
  mismatches=$((mismatches + 1))
}
expect_value bundleId "\"$bundle_id\""
if [[ $platform == android ]]; then
  prop() { adb -s "$serial" shell getprop "$1" | tr -d '\r'; }
  expect_value model "\"$(prop ro.product.model)\""
  expect_value systemVersion "\"$(prop ro.build.version.release)\""
  if [[ ,$(prop ro.build.characteristics), == *,tv,* ]]; then expect_value deviceType '"Tv"'; fi
else
  # Tab-separated: model identifier, model name, OS version.
  IFS=$'\t' read -r model_id model_name os_version < <(xcrun simctl list -j | node -e '
    const list = JSON.parse(require("fs").readFileSync(0, "utf8"));
    for (const [runtime, devices] of Object.entries(list.devices)) {
      const device = devices.find((d) => d.udid === process.argv[1]);
      if (!device) continue;
      const type = list.devicetypes.find((t) => t.identifier === device.deviceTypeIdentifier);
      const { version } = list.runtimes.find((r) => r.identifier === runtime);
      console.log([type.modelIdentifier, type.name.replace(" (at 1080p)", ""), version].join("\t"));
    }' "$udid")
  expect_value deviceId "\"$model_id\""
  expect_value systemVersion "\"$os_version\""
  if [[ $platform == tvos ]]; then
    expect_value model "\"$model_name\""
    expect_value systemName '"tvOS"'
    expect_value deviceType '"Tv"'
    # At the default text size.
    expect_value getFontScale 1
    expect_value getAvailableLocationProviders '["network"]'
  fi
fi
pass=$(sed -E 's/.*pass=([0-9]+).*/\1/' <<<"$done_line")
fail=$(sed -E 's/.*fail=([0-9]+).*/\1/' <<<"$done_line")
echo "smoke: $done_line expected=$expected mismatches=$mismatches (results: $result_log)"
[[ $fail == 0 && $pass == "$expected" && $mismatches == 0 ]] || die "FAILED"
echo "smoke: PASSED"
