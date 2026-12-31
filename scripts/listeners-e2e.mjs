#!/usr/bin/env node
/**
 * Changes real system state on an emulator or simulator and checks the native listeners and hooks.
 *
 * Usage: node scripts/listeners-e2e.mjs <rn|nitro-ui> <android|ios> [--only thermal-memory|small-info|fold]
 *
 * `--only thermal-memory` leaves out the other events, whose triggers need a recent Android version.
 * `--only small-info` checks charging, the refresh rate, and the values that have no event. It restarts the
 * Android system on the emulator twice, to turn garbage collections off and on again.
 * `--only fold` opens and closes a foldable (a foldable AVD or an iPhone Duo). On any other device it
 * checks the fallback values. It restarts the Android system in the same way.
 *
 * Install the Debug app of the host first, then serve its listeners screen:
 *   rn (in example/showcase):
 *     NITRO_SMOKE=listeners react-native start --port <METRO_PORT>
 *   nitro-ui (in example-nitro-ui, after `nitro-ui prepare`):
 *     NITRO_DEV_SERVER_URL=http://localhost:<METRO_PORT> bun node_modules/nitro-ui-bundler/src/dev.ts \
 *       src/listeners.tsx --ios-project ios/NitroUI.xcodeproj --ios-scheme NitroUI --react-compiler true \
 *       --root . --plugins '[]'
 *
 * Environment:
 *   ANDROID_SERIAL  emulator serial (android only, required; needs a google_apis image for adb root)
 *   IOS_UDID        booted simulator UDID (ios only, required)
 *   METRO_PORT      Metro or NitroUI dev server port (default 8081)
 *
 * Registrations are counted with system tools, not with counters inside the library:
 * dumpsys and a heap dump on Android, lldb and heap on iOS.
 */
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const [HOST, PLATFORM] = process.argv.slice(2);
const APPS = { 'rn': 'nitrodeviceinfo.example', 'nitro-ui': 'com.example.nitrodeviceinfoexample' };
const APP = APPS[HOST];
const METRO_PORT = process.env.METRO_PORT ?? '8081';
const PORT = Number(METRO_PORT) + 54; // Also in example-shared/listeners.ts.
const DEV_SERVER = `http://localhost:${METRO_PORT}`;
const LIMIT_MS = 1000; // After the trigger command has returned: a busy computer can need seconds to run it.
const RELOADS = 10;
const only = process.argv.slice(4).join(' ');
const USAGE = 'Usage: node scripts/listeners-e2e.mjs <rn|nitro-ui> <android|ios> [--only thermal-memory|small-info|fold]';
if (!['', '--only thermal-memory', '--only small-info', '--only fold'].includes(only)) throw new Error(USAGE);
const ONLY_SMALL_INFO = only === '--only small-info';
const ONLY_FOLD = only === '--only fold';
const ALL_EVENTS = !only;

const run = (cmd, args) =>
  execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const required = (name) => {
  if (!process.env[name]) throw new Error(`${name} is required`);
  return process.env[name];
};

// Device channel: the app long-polls /command and posts to /event. `start()` opens it after stopping
// the apps of both hosts, because an app that still runs would take commands meant for the new one.
const events = [];
const commands = [];
let pendingCommand;
// A command stays first until the app reports it done. lldb stops the app, and on a busy computer long enough
// for the poll to time out. The answer to that poll is lost, so the next poll gets the same command.
const flush = () => {
  if (pendingCommand && commands.length) {
    pendingCommand.end(JSON.stringify(commands[0]));
    pendingCommand = undefined;
  }
};
const server = createServer((request, response) => {
  if (request.url === '/command') {
    pendingCommand = response;
    return flush();
  }
  const at = Date.now();
  let body = '';
  request.on('data', (chunk) => (body += chunk));
  request.on('end', () => {
    // A reload can end a request of the old runtime before its body is sent.
    if (body) {
      const event = JSON.parse(body);
      events.push({ at, ...event });
      if (event.type === 'done' && event.name === commands[0]?.id) commands.shift();
    }
    response.end();
  });
});

async function waitFor(match, since = 0, timeout = 15000) {
  for (const end = Date.now() + timeout; Date.now() < end; await sleep(5)) {
    const found = events.find((event) => event.at >= since && match(event));
    if (found) return found;
  }
  return undefined;
}

let nextId = 0;
async function command(name) {
  const id = `${++nextId}`;
  commands.push({ id, name });
  flush();
  const done = await waitFor((e) => (e.type === 'done' && e.name === id) || e.type === 'failed');
  if (done?.type !== 'done') throw new Error(`${name}: ${done?.name ?? 'timed out'}`);
  return done.value;
}

let failures = 0;
function check(label, ok, detail = '') {
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && `  ${detail}`}`);
}

function checkSilence(label, since) {
  const late = events.filter((e) => e.at >= since && e.type !== 'done');
  check(label, !late.length, late.length ? JSON.stringify(late) : '');
}

/** The objects of an Android heap dump: what they refer to, and the garbage collection roots. */
function readHprof(file) {
  const b = readFileSync(file);
  let p = b.indexOf(0) + 1;
  const idSize = b.readUInt32BE(p);
  p += 12;
  const id = (at) => (idSize === 4 ? b.readUInt32BE(at) : Number(b.readBigUInt64BE(at)));
  const strings = new Map();
  const names = new Map();
  const classes = new Map();
  const instances = new Map();
  const arrays = new Map();
  const roots = [];
  const sizes = { 2: idSize, 4: 1, 5: 2, 6: 4, 7: 8, 8: 1, 9: 2, 10: 4, 11: 8 };
  const rootSizes = {
    0x01: idSize, 0x02: 8, 0x03: 8, 0x04: 4, 0x05: 0, 0x06: 4, 0x07: 0, 0x08: 8, 0x89: 0,
    0x8a: 0, 0x8b: 0, 0x8c: 0, 0x8d: 0, 0x8e: 8, 0x90: 0, 0xff: 0,
  };
  while (p < b.length) {
    const tag = b[p];
    const length = b.readUInt32BE(p + 5);
    p += 9;
    const end = p + length;
    if (tag === 0x01) strings.set(id(p), b.toString('utf8', p + idSize, end));
    else if (tag === 0x02) names.set(id(p + 4), id(p + 8 + idSize));
    else if (tag === 0x0c || tag === 0x1c) {
      while (p < end) {
        const sub = b[p++];
        if (sub in rootSizes) {
          roots.push(id(p));
          p += idSize + rootSizes[sub];
        } else if (sub === 0xfe) p += 4 + idSize;
        else if (sub === 0x21) {
          instances.set(id(p), { type: id(p + idSize + 4), at: p + 2 * idSize + 8 });
          p += 2 * idSize + 8 + b.readUInt32BE(p + 2 * idSize + 4);
        } else if (sub === 0x22) {
          const count = b.readUInt32BE(p + idSize + 4);
          arrays.set(id(p), { count, at: p + 2 * idSize + 8 });
          p += 2 * idSize + 8 + idSize * count;
        } else if (sub === 0x23) p += idSize + 9 + sizes[b[p + idSize + 8]] * b.readUInt32BE(p + idSize + 4);
        else if (sub === 0xc3) p += idSize + 9;
        else if (sub === 0x20) {
          const type = { parent: id(p + idSize + 4), statics: [], fields: [] };
          classes.set(id(p), type);
          p += 7 * idSize + 8;
          for (let n = b.readUInt16BE(p), i = ((p += 2), 0); i < n; i++) p += 3 + sizes[b[p + 2]];
          for (let n = b.readUInt16BE(p), i = ((p += 2), 0); i < n; i++) {
            if (b[p + idSize] === 2) type.statics.push(id(p + idSize + 1));
            p += idSize + 1 + sizes[b[p + idSize]];
          }
          for (let n = b.readUInt16BE(p), i = ((p += 2), 0); i < n; i++, p += idSize + 1)
            type.fields.push({ name: id(p), type: b[p + idSize] });
        } else throw new Error(`Unknown heap dump record 0x${sub.toString(16)}`);
      }
    }
    p = end;
  }
  const className = (object) => strings.get(names.get(instances.get(object)?.type)) ?? '';
  // Weak, soft, phantom and finalizer references do not keep `referent` alive.
  function references(object) {
    if (classes.has(object)) return [...classes.get(object).statics, classes.get(object).parent];
    if (arrays.has(object)) {
      const { count, at } = arrays.get(object);
      return Array.from({ length: count }, (_, i) => id(at + i * idSize));
    }
    const found = [];
    const instance = instances.get(object);
    let at = instance?.at;
    for (let type = classes.get(instance?.type); type; type = classes.get(type.parent)) {
      for (const field of type.fields) {
        if (field.type === 2 && strings.get(field.name) !== 'referent') found.push(id(at));
        at += sizes[field.type];
      }
    }
    return instance ? [...found, instance.type] : [];
  }
  return { instances, roots, className, references };
}

/** Counts the instances of matching classes in an Android heap dump: all of them, or the ones that no collection would free. */
function countHprofInstances(file) {
  const { instances, roots, className, references } = readHprof(file);
  const held = new Set(roots);
  const queue = [...held];
  while (queue.length) {
    for (const next of references(queue.pop())) {
      if (next && !held.has(next)) {
        held.add(next);
        queue.push(next);
      }
    }
  }
  return (pattern, { onlyHeld = false } = {}) =>
    [...(onlyHeld ? held : instances.keys())].filter((object) => pattern.test(className(object))).length;
}

function android() {
  const serial = required('ANDROID_SERIAL');
  if (!serial.startsWith('emulator-')) throw new Error('Use an emulator: this script changes system settings');
  const adb = (...args) => run('adb', ['-s', serial, ...args]);
  const shell = (command) => adb('shell', command);
  const sdk = Number(shell('getprop ro.build.version.sdk'));
  const hasThermalStatus = sdk >= 29;
  // After HOME, the system treats the app as a foreground process for a few more seconds. Returns the accepted attempt.
  const trim = (level) => () => {
    for (const end = Date.now() + 20000; ; ) {
      const at = Date.now();
      try {
        shell(`am send-trim-memory ${APP} ${level}`);
        return at;
      } catch (error) {
        if (at > end || !error.message.includes('on a foreground process')) throw error;
      }
    }
  };
  const thermal = (status) => () => shell(`cmd thermalservice override-status ${status}`);
  /** Counts instances in a heap dump of the app, see `countHprofInstances`. */
  const heap = ({ collect }) => {
    const dir = mkdtempSync(join(tmpdir(), 'listeners-'));
    const remote = '/data/local/tmp/listeners.hprof';
    const dump = () => {
      if (sdk >= 28) return shell(`am dumpheap ${collect ? '-g' : ''} ${APP} ${remote}`);
      // Older versions have no -g, and the command returns before the file is complete.
      return shell(
        `${collect ? `kill -USR1 $(pidof ${APP}); sleep 1;` : ''} rm -f ${remote}; am dumpheap ${APP} ${remote}; ` +
          `old=-1; new=0; until [ $new -gt 0 ] && [ $new = $old ]; do sleep 1; old=$new; new=$(stat -c %s ${remote}); done`
      );
    };
    // The first pass runs finalizers and the second one collects what they released.
    if (collect) dump();
    dump();
    adb('pull', remote, join(dir, 'heap'));
    const count = countHprofInstances(join(dir, 'heap'));
    rmSync(dir, { recursive: true });
    shell(`rm ${remote}`);
    return count;
  };
  const thermalListeners = () =>
    hasThermalStatus ? Number(shell('dumpsys thermalservice').match(/ThermalStatusListeners:\s+callbacks: (\d+)/)[1]) : 0;
  let otherThermalListeners = 0;
  const screenShortSide = () => Number(shell('am get-config').match(/-sw(\d+)dp/)[1]);
  /** Returns when the system has committed the state and, for an open device, turned on the large screen. */
  const moveHinge = (command, state) => {
    adb('emu', ...command);
    const isDone = () =>
      shell('cmd device_state state').includes(`'${state}'`) && (state === 'CLOSED' || screenShortSide() >= 600);
    for (const end = Date.now() + 10000; !isDone(); )
      if (Date.now() > end) throw new Error(`The device state is not ${state}`);
    return Date.now();
  };
  const appTask = () => shell('am stack list').match(new RegExp(`taskId=(\\d+): ${APP}.* bounds=(\\S+) .* visible=(\\w+)`));
  const splitCommand = (action, position = '') =>
    `dumpsys activity service SystemUIService WMShell splitscreen ${action} ${appTask()[1]} ${position} > /dev/null`;
  const isSplit = () => {
    const [, , bounds, visible] = appTask();
    return visible === 'true' && !bounds.startsWith('[0,0]');
  };
  // The app goes to the right half. The split ends by itself if the other half stays empty for a moment.
  const enterSplitScreen = async () => {
    for (let attempt = 1; attempt <= 5; attempt++) {
      shell(`${splitCommand('moveToSideStage', '1')}; am start -n com.android.settings/.Settings`);
      const done = Date.now();
      await sleep(1000);
      if (isSplit()) return done;
      shell(`am start -n ${APP}/.MainActivity`);
      await sleep(1000);
    }
    throw new Error('The app did not enter split screen');
  };
  const exitSplitScreen = async () => {
    shell(splitCommand('exitSplitScreen'));
    for (const end = Date.now() + 5000; isSplit(); ) if (Date.now() > end) throw new Error('The app is still in split screen');
    return Date.now();
  };
  // Closing the device shows a lock screen over the app ("Swipe up to continue").
  const closeAndContinue = async () => {
    moveHinge(['fold'], 'CLOSED');
    const isLocked = () => shell('dumpsys window').includes('isKeyguardShowing=true');
    for (const end = Date.now() + 2000; !isLocked() && Date.now() < end; ) await sleep(100);
    await sleep(700);
    shell('wm dismiss-keyguard');
    const isOnScreen = () => shell('dumpsys window').match(/mCurrentFocus=.*/)[0].includes(APP);
    for (const end = Date.now() + 10000; !isOnScreen(); ) if (Date.now() > end) throw new Error('The app is not back on screen');
    return Date.now();
  };
  // A virtual input device with a headphone switch (EV_SW = 5, SW_HEADPHONE_INSERT = 2).
  let jack;
  const jackCommand = (command) => jack.stdin.write(`${JSON.stringify({ id: 1, ...command })}\n`);
  const plug = (value) => jackCommand({ command: 'inject', events: [5, 2, value, 0, 0, 0] });
  // The emulator's audio policy has no headphone output. Mount one that does until the next boot.
  const enableHeadphones = () => {
    const policy = '/vendor/etc/primary_audio_policy_configuration.xml';
    const xml = shell(`cat ${policy}`);
    if (!xml.includes('WIRED_HEADPHONE')) {
      const dir = mkdtempSync(join(tmpdir(), 'listeners-'));
      writeFileSync(
        join(dir, 'policy.xml'),
        xml
          .replace('</devicePorts>', '<devicePort tagName="Wired Headphones" type="AUDIO_DEVICE_OUT_WIRED_HEADPHONE" role="sink"/></devicePorts>')
          .replace('</routes>', '<route type="mix" sink="Wired Headphones" sources="primary output"/></routes>')
      );
      adb('push', join(dir, 'policy.xml'), '/data/local/tmp/policy.xml');
      rmSync(dir, { recursive: true });
      shell(
        `chmod 644 /data/local/tmp/policy.xml; chcon u:object_r:vendor_configs_file:s0 /data/local/tmp/policy.xml; ` +
          `mount -o bind /data/local/tmp/policy.xml ${policy}; setprop ctl.restart vendor.audio-hal; setprop ctl.restart audioserver; sleep 3`
      );
    }
    jack = spawn('adb', ['-s', serial, 'shell', 'uinput', '-'], { stdio: ['pipe', 'ignore', 'inherit'] });
    jackCommand({
      command: 'register', name: 'jack', vid: 1, pid: 1, bus: 'usb',
      configuration: [{ type: 100, data: [5] }, { type: 109, data: [2] }],
    });
  };
  const receivers = () =>
    shell('dumpsys activity broadcasts')
      .split(/^\s*\* ReceiverList/m)
      .filter((block) => block.split('\n')[0].includes(APP))
      .join()
      .match(/Action: "[^"]*(BATTERY_CHANGED|POWER_SAVE_MODE_CHANGED|location\.MODE_CHANGED)"/g)?.length ?? 0;
  /** All but the audio callback, which only `registrations` counts because that forces a garbage collection. */
  const observers = () =>
    receivers() +
    thermalListeners() -
    otherThermalListeners +
    heap({ collect: false })(/DeviceEventsKt\$observe(DefaultDisplay|MemoryPressure).*callback/, { onlyHeld: true });
  // A finalizer also removes registrations, and React Native collects garbage on every reload of a debug build.
  // Without collections, only the cleanup at the end of the JS runtime is left.
  const noCollections = { 'extra-opts': '-XX:+DisableExplicitGC', heapminfree: '64m', heapmaxfree: '128m' };
  // The values before `noCollections`, kept on the emulator for as long as `noCollections` can be: until it reboots.
  // A run that loses the device cannot restore them, and the next run would count garbage as registrations.
  const savedDefaults = 'debug.listeners.defaults';
  let defaults;
  const restartAndroid = async (options) => {
    const set = Object.entries(options).map(([name, value]) => `setprop dalvik.vm.${name} '${value}'`);
    shell(`stop; ${set.join('; ')}; setprop sys.boot_completed 0; start`);
    const deadline = Date.now() + 120000;
    while (shell('getprop sys.boot_completed').trim() !== '1') {
      if (Date.now() > deadline) throw new Error('Android did not restart');
      await sleep(1000);
    }
    await sleep(10000);
  };
  const restoreDefaults = async (values) => {
    await restartAndroid(values);
    shell(`setprop ${savedDefaults} ''`);
  };
  return {
    /** Apps of the system can register listeners until this app has started. */
    ignoreOtherListeners: () => (otherThermalListeners = thermalListeners()),
    async start() {
      adb('root');
      adb('wait-for-device');
      const saved = shell(`getprop ${savedDefaults}`).trim();
      if (ONLY_SMALL_INFO || ONLY_FOLD) {
        defaults = saved
          ? JSON.parse(saved)
          : Object.fromEntries(Object.keys(noCollections).map((name) => [name, shell(`getprop dalvik.vm.${name}`).trim()]));
        shell(`setprop ${savedDefaults} '${JSON.stringify(defaults)}'`);
        await restartAndroid(noCollections);
      } else if (saved) await restoreDefaults(JSON.parse(saved));
      if (ALL_EVENTS) enableHeadphones();
      for (const app of Object.values(APPS)) shell(`am force-stop ${app}`);
      server.listen(PORT);
      adb('reverse', `tcp:${METRO_PORT}`, `tcp:${METRO_PORT}`);
      // React Native would use 10.0.2.2:8081 on an emulator. NitroUI takes the server from the launch intent.
      const prefs = `<map><string name="debug_http_host">localhost:${METRO_PORT}</string></map>`;
      if (HOST === 'rn') shell(`run-as ${APP} sh -c 'mkdir -p shared_prefs; echo "${prefs.replaceAll('"', '\\"')}" > shared_prefs/${APP}_preferences.xml'`);
      adb('reverse', `tcp:${PORT}`, `tcp:${PORT}`);
      adb('emu', 'power', 'capacity', '80');
      adb('emu', 'power', 'ac', 'off');
      adb('emu', 'power', 'status', 'discharging');
      if (ALL_EVENTS) shell('cmd location set-location-enabled true; settings put global low_power 0');
      if (hasThermalStatus) thermal(0)();
      shell(`am start -n ${APP}/.MainActivity --es NitroUIDevServerURL ${DEV_SERVER}`);
    },
    async stop() {
      jack?.kill();
      // A running app would answer the commands of the next run.
      shell(`am force-stop ${APP}`);
      adb('emu', 'power', 'ac', 'on');
      adb('emu', 'power', 'status', 'charging');
      if (ALL_EVENTS) shell('settings put global low_power 0; cmd location set-location-enabled true');
      if (hasThermalStatus) shell('cmd thermalservice reset');
      if (defaults) await restoreDefaults(defaults);
    },
    // [label, trigger (may return when the signal is due), listener, the values it must receive, getThermalState() afterwards]
    // The system accepts only a trim level above the previous one, and the ones from HIDDEN up only in the background.
    signals: [
      ...(hasThermalStatus
        ? [
            ['thermal LIGHT', thermal(1), 'thermal', ['fair'], 'fair'],
            ['thermal MODERATE', thermal(2), 'thermal', [], 'fair'],
            ['thermal SEVERE', thermal(3), 'thermal', ['serious'], 'serious'],
            ['thermal CRITICAL', thermal(4), 'thermal', ['critical'], 'critical'],
            ['thermal EMERGENCY', thermal(5), 'thermal', [], 'critical'],
            ['thermal SHUTDOWN', thermal(6), 'thermal', [], 'critical'],
            ['thermal NONE', thermal(0), 'thermal', ['nominal'], 'nominal'],
          ]
        : []),
      ['trim RUNNING_MODERATE', trim('RUNNING_MODERATE'), 'memoryPressure', ['moderate']],
      ['trim RUNNING_LOW', trim('RUNNING_LOW'), 'memoryPressure', ['moderate']],
      ['trim RUNNING_CRITICAL', trim('RUNNING_CRITICAL'), 'memoryPressure', ['critical']],
      ['app to background', () => shell('input keyevent KEYCODE_HOME'), 'memoryPressure', []],
      ['trim HIDDEN', trim('HIDDEN'), 'memoryPressure', []],
      ['trim BACKGROUND', trim('BACKGROUND'), 'memoryPressure', ['moderate']],
      ['trim MODERATE', trim('MODERATE'), 'memoryPressure', ['moderate']],
      ['trim COMPLETE', trim('COMPLETE'), 'memoryPressure', ['critical']],
      ['app to foreground', () => shell(`am start -n ${APP}/.MainActivity`), 'memoryPressure', []],
    ],
    async checkResources(read) {
      const meminfo = shell('cat /proc/meminfo');
      const bytes = (key) => Number(meminfo.match(new RegExp(`${key}:\\s+(\\d+)`))[1]) * 1024;
      const value = await read();
      check('available memory matches /proc/meminfo',
        value.available > 0 && Math.abs(value.available - bytes('MemAvailable')) < 0.15 * bytes('MemTotal'),
        `${value.available} and ${bytes('MemAvailable')}`);
      const lowRam = shell('getprop ro.config.low_ram').trim() === 'true';
      check('isLowRamDevice matches ro.config.low_ram', value.lowRam === lowRam, `${value.lowRam}`);
      if (!hasThermalStatus) {
        check('no thermal API below API 29', value.thermal === 'unknown' && value.headroom === undefined, JSON.stringify(value));
        return;
      }
      // The shell command exists from API 36.
      const headroom = () => Number(shell('cmd thermalservice headroom 0').match(/: ([\d.]+|NaN)/)?.[1]);
      check('a second headroom call within 500 ms gives no value', value.headroomTooSoon === undefined);
      check('headroom matches thermalservice', Math.abs(value.headroom - headroom()) < 0.05, `${value.headroom} and ${headroom()}`);
    },
    lowPower: (on) => shell(`settings put global low_power ${on ? 1 : 0}`),
    changes: [
      ['battery level', () => adb('emu', 'power', 'capacity', '10'),
        { power: (v) => v.batteryLevel === 0.1, useBatteryLevel: (v) => v === 0.1, useBatteryLevelIsLow: (v) => v === 0.1, usePowerState: (v) => v.batteryLevel === 0.1 }],
      ['charging', () => (adb('emu', 'power', 'ac', 'on'), adb('emu', 'power', 'status', 'charging')),
        { charging: (v) => v.status === 'charging' && v.powerSource === 'ac', power: (v) => v.batteryState === 'charging', usePowerState: (v) => v.batteryState === 'charging' }],
      ['unplugged', () => (adb('emu', 'power', 'ac', 'off'), adb('emu', 'power', 'status', 'discharging')),
        { charging: (v) => v.status === 'discharging' && v.powerSource === 'battery', power: (v) => v.batteryState === 'unplugged', usePowerState: (v) => v.batteryState === 'unplugged' }],
      ['low power mode', () => shell('settings put global low_power 1'),
        { lowPower: (v) => v === true, power: (v) => v.lowPowerMode, usePowerState: (v) => v.lowPowerMode },
        // Android ignores Battery Saver until the whole system has seen that the device is unplugged.
        () => sleep(2000)],
      ['location off', () => shell('cmd location set-location-enabled false'), { location: (v) => v === false }],
      ['location on', () => shell('cmd location set-location-enabled true'), { location: (v) => v === true }],
      ['headphones in', () => plug(1),
        { headphones: (v) => v.wired, useIsHeadphonesConnected: (v) => v, useIsWiredHeadphonesConnected: (v) => v },
        // The low battery sound is still playing, and the audio server switches routes slowly during playback.
        () => sleep(4000)],
      ['headphones out', () => plug(0),
        { headphones: (v) => !v.wired, useIsHeadphonesConnected: (v) => !v, useIsWiredHeadphonesConnected: (v) => !v }],
    ],
    pid: () => shell(`pidof ${APP}`).trim(),
    observers,
    registrations() {
      // A removed thermal callback stays in the heap until system_server collects its binder proxy. SIGUSR1 forces that.
      shell('kill -USR1 $(pidof system_server); sleep 2');
      const count = heap({ collect: true });
      return {
        registered: receivers() + count(/DeviceEventsKt\$observe(AudioDevices|DefaultDisplay|ThermalStatus|MemoryPressure).*callback/),
        instances: count(/nitrodeviceinfo[./]DeviceInfo$/),
        thermalListeners: thermalListeners() - otherThermalListeners,
      };
    },
    fold: {
      foldable: shell('pm list features').includes('android.hardware.sensor.hinge_angle'),
      start: () => (adb('emu', 'unfold'), shell('input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard')),
      stop: () => shell('settings put system font_scale 1.0'),
      // [label, trigger, posture]. The trigger returns when the system has committed the state.
      steps: [
        ['half open', () => moveHinge(['posture', '2'], 'HALF_OPENED'), 'halfOpen'],
        ['closed', closeAndContinue, 'closed'],
        ['half open again', () => moveHinge(['posture', '2'], 'HALF_OPENED'), 'halfOpen'],
        ['open', () => moveHinge(['unfold'], 'OPENED'), 'open'],
      ],
      shortSide: screenShortSide,
      // Side by side with Settings, the fold is at the edge of the app window instead of inside it.
      split: [
        ['split screen', enterSplitScreen, 'unknown'],
        ['full screen again', exitSplitScreen, 'open'],
      ],
      recreate() {
        shell('settings put system font_scale 1.15');
      },
      // No collection before the dump, for the same reason as `noCollections`.
      // Leaves out the thermal callback. Its binder stays in the app until system_server collects the
      // proxy, also after it is removed. checkEvents() counts it with dumpsys.
      held() {
        const count = heap({ collect: false });
        const held = {
          FoldPostureObserver: count(/nitrodeviceinfo[./]FoldPostureObserver$/, { onlyHeld: true }),
          others: count(/DeviceEventsKt\$observe(?!Thermal).*(callback|receiver)/, { onlyHeld: true }),
        };
        return held.FoldPostureObserver || held.others ? held : {};
      },
    },
    smallInfo: {
      start: () => shell('dumpsys battery unplug; dumpsys battery set status 3; settings put global development_settings_enabled 0'),
      stop: () =>
        shell('dumpsys battery reset; settings delete system peak_refresh_rate; settings delete system min_refresh_rate; settings put global development_settings_enabled 0'),
      initial: { status: 'discharging', powerSource: 'battery' },
      // Each step changes one value, so the listener must be called exactly once, or not at all for a value it does not report.
      steps: [
        ['usb 1', { status: 'discharging', powerSource: 'usb' }],
        ['status 2', { status: 'charging', powerSource: 'usb' }],
        ['level 42'],
        ['status 4', { status: 'notCharging', powerSource: 'usb' }],
        ['status 5', { status: 'full', powerSource: 'usb' }],
        ['usb 0', { status: 'full', powerSource: 'battery' }],
        ['wireless 1', { status: 'full', powerSource: 'wireless' }],
        ['wireless 0', { status: 'full', powerSource: 'battery' }],
        ...(sdk >= 33
          ? [
              ['dock 1', { status: 'full', powerSource: 'dock' }],
              ['dock 0', { status: 'full', powerSource: 'battery' }],
            ]
          : []),
        ['ac 1', { status: 'full', powerSource: 'ac' }],
        ['status 1', { status: 'unknown', powerSource: 'ac' }],
      ].map(([setting, state]) => [`battery ${setting}`, () => shell(`dumpsys battery set ${setting}`), state]),
      // The system setting that limits the refresh rate has no effect on older versions.
      refreshRates: sdk >= 33 ? [30, 60] : [],
      setRefreshRate: (rate) => shell(`settings put system min_refresh_rate ${rate}; settings put system peak_refresh_rate ${rate}`),
      systemRefreshRate() {
        const display = shell('dumpsys display');
        // Older versions print only the rate of the physical display.
        return Number((display.match(/mActiveRenderFrameRate=([\d.]+)/) ?? display.match(/PhysicalDisplayInfo\{.*? ([\d.]+) fps/))[1]);
      },
      expectedValues() {
        const prop = (name) => shell(`getprop ${name}`).trim();
        const display = shell('dumpsys display').match(/DisplayDeviceInfo\{.*/)[0];
        const cycles = shell('dumpsys activity broadcasts').match(/CYCLE_COUNT=(\d+)/);
        return {
          cycleCount: sdk >= 34 ? Number(cycles[1]) : undefined,
          maxRefreshRate: Math.max(...[...display.matchAll(/fps=([\d.]+)/g)].map((m) => Math.round(m[1] * 100) / 100)),
          performanceClass: sdk >= 31 ? Number(prop('ro.odm.build.media_performance_class') || 0) : undefined,
          socManufacturer: (sdk >= 31 && prop('ro.soc.manufacturer')) || undefined,
          socModel: (sdk >= 31 && prop('ro.soc.model')) || undefined,
          developerOptions: false,
          webView: sdk >= 26 ? shell('dumpsys webviewupdate').match(/Current WebView package \(name, version\): \(\S+, (\S+)\)/)[1] : undefined,
        };
      },
      setDeveloperOptions: (on) => shell(`settings put global development_settings_enabled ${on ? 1 : 0}`),
      // No collection before the dump, for the same reason as `noCollections`.
      held() {
        const count = heap({ collect: false });
        return {
          Broadcasts: count(/DeviceEventsKt\$observeBroadcasts\$.*receiver/, { onlyHeld: true }),
          DefaultDisplay: count(/DeviceEventsKt\$observeDefaultDisplay\$.*callback/, { onlyHeld: true }),
        };
      },
      // Power, charging, low power mode, and location each have a receiver.
      expectedHeld: { Broadcasts: 4, DefaultDisplay: 1 },
    },
    expected: hasThermalStatus ? 9 : 8,
    expectedThermalListeners: hasThermalStatus ? 1 : 0,
  };
}

function ios() {
  const udid = required('IOS_UDID');
  const simctl = (...args) => run('xcrun', ['simctl', ...args]);
  const pid = (name = APP) =>
    simctl('spawn', udid, 'launchctl', 'list').split('\n').find((line) => line.includes(name)).split('\t')[0];
  // React Native leaves an observer for an `RCTAccessibilityManager` that a reload frees, and reading the
  // description of NSNotificationCenter then crashes. `finalize` does nothing, so the object stays valid.
  const keepAccessibilityManager =
    '(void *)class_replaceMethod(NSClassFromString(@"RCTAccessibilityManager"), NSSelectorFromString(@"dealloc"), [NSObject instanceMethodForSelector:NSSelectorFromString(@"finalize")], "v@:")';
  const lldb = (expression) =>
    run('xcrun', ['lldb', '--batch', '-p', pid(), '-o', 'expr -l objc -- @import UIKit', '-o', `expr -l objc -- ${keepAccessibilityManager}`, '-o', `expr -l objc -O -- ${expression}`, '-o', 'detach']);
  const setLocation = (on) => {
    for (const key of ['LocationServicesEnabled', 'LocationServicesEnabledIn8.0'])
      simctl('spawn', udid, 'defaults', 'write', 'com.apple.locationd', key, '-bool', `${on}`);
    simctl('spawn', udid, 'launchctl', 'kickstart', '-k', `user/${process.getuid()}/com.apple.locationd`);
  };
  // Like a user: leave for Settings, change the switch, come back. Coming back is the trigger.
  const location = (on) => [
    `location ${on ? 'on' : 'off'}, back from Settings`,
    () => simctl('launch', udid, APP),
    { location: (v) => v === on },
    async () => {
      simctl('launch', udid, 'com.apple.Preferences');
      await sleep(2000);
      setLocation(on);
      await sleep(2000);
    },
  ];
  // NitroUI itself observes low power mode.
  const hostObservers = HOST === 'nitro-ui' ? 1 : 0;
  const observers = () => {
    const names = /UIDeviceBattery(Level|State)DidChange|NSProcessInfoPowerStateDidChange|AVAudioSessionRouteChange|UIScreenBrightnessDidChange|UIApplicationDidBecomeActive|NSProcessInfoThermalStateDidChange|UIApplicationDidReceiveMemoryWarning/;
    return lldb('(id)[[NSNotificationCenter defaultCenter] debugDescription]')
      .split(/^\{$/m)
      .filter((observer) => names.test(observer) && observer.includes('<__NSObserver')).length - hostObservers;
  };
  const notify = (name, state) =>
    simctl('spawn', udid, 'notifyutil', ...(state === undefined ? [] : ['-s', name, `${state}`]), '-p', name);
  let hinge;
  let hingeOutput;
  const moveHinge = (degrees) =>
    new Promise((resolve) => {
      hingeOutput.once('line', () => resolve(Date.now()));
      hinge.stdin.write(`${degrees}\n`);
    });
  const lowPower = (on) => notify('com.apple.system.lowpowermode', on ? 1 : 0);
  const thermal = (level) => () => notify('com.apple.system.thermalpressurelevel', level);
  // What UIKit runs when the system reports low memory. simctl cannot trigger it, and attaching lldb takes
  // seconds, so the app runs it after a delay. Returns the time it is due.
  const memoryWarning = () => {
    const output = lldb('[[UIApplication sharedApplication] performSelector:NSSelectorFromString(@"_performMemoryWarning") withObject:nil afterDelay:5], [NSString stringWithFormat:@"due %f", [[NSDate date] timeIntervalSince1970] + 5]');
    return Math.floor(Number(output.match(/^due ([\d.]+)$/m)[1]) * 1000);
  };
  /** The short side of the lit screen, in points. */
  const litScreenShortSide = () => {
    const displays = run('xcrun', ['devicectl', 'device', 'info', 'displays', '-d', udid]).split('▿').slice(1);
    // Only a device with two screens tells which one is active.
    const active = displays.find((display) => display.includes('active: true')) ?? displays[0];
    const [, width, height] = active.match(/bounds: \([\d.]+, [\d.]+, ([\d.]+), ([\d.]+)\)/).map(Number);
    return Math.min(width, height) / Number(active.match(/pointScale: ([\d.]+)/)[1]);
  };
  return {
    start() {
      lowPower(false);
      thermal(0)();
      setLocation(true);
      simctl('spawn', udid, 'defaults', 'write', APP, 'RCT_jsLocation', `localhost:${METRO_PORT}`);
      // `terminate` fails when the app is not running.
      for (const app of Object.values(APPS)) spawnSync('xcrun', ['simctl', 'terminate', udid, app]);
      server.listen(PORT);
      simctl('launch', udid, APP, '-NitroUIDevServerURL', DEV_SERVER);
    },
    stop() {
      lowPower(false);
      thermal(0)();
      setLocation(true);
    },
    signals: [
      ['thermal level 10', thermal(10), 'thermal', ['fair'], 'fair'],
      ['thermal level 20', thermal(20), 'thermal', ['serious'], 'serious'],
      ['thermal level 30', thermal(30), 'thermal', ['critical'], 'critical'],
      ['thermal level 40', thermal(40), 'thermal', [], 'critical'],
      ['thermal level 0', thermal(0), 'thermal', ['nominal'], 'nominal'],
      ['memory warning', memoryWarning, 'memoryPressure', ['critical']],
      ['second memory warning', memoryWarning, 'memoryPressure', ['critical']],
    ],
    async checkResources(read) {
      const value = await read();
      check('simulator fallbacks', value.available === undefined && value.headroom === undefined && value.lowRam === false, JSON.stringify(value));
    },
    lowPower,
    changes: [
      ['low power mode', () => lowPower(true),
        { lowPower: (v) => v === true, power: (v) => v.lowPowerMode, usePowerState: (v) => v.lowPowerMode }],
      location(false),
      location(true),
    ],
    /** Stops the process that answers location calls, like a device where it is slow. Returns a function that continues it. */
    suspendLocationServices() {
      const locationd = Number(pid('com.apple.locationd'));
      process.kill(locationd, 'SIGSTOP');
      return () => process.kill(locationd, 'SIGCONT');
    },
    leaveAndReturn() {
      simctl('launch', udid, 'com.apple.Preferences');
      simctl('launch', udid, APP);
    },
    pid,
    observers,
    registrations() {
      const heap = run('heap', [pid()]);
      const count = (pattern) => Number(heap.match(pattern)?.[1] ?? 0);
      return {
        registered: observers(),
        instances: count(/^\s*(\d+)\s.*\bDeviceInfo\s+Swift/m),
      };
    },
    fold: {
      foldable: Object.values(JSON.parse(simctl('list', 'devices', '-j')).devices)
        .flat()
        .some((device) => device.udid === udid && device.deviceTypeIdentifier.endsWith('iPhone-Duo')),
      async start() {
        const dir = mkdtempSync(join(tmpdir(), 'listeners-'));
        const source = join(dirname(fileURLToPath(import.meta.url)), 'simulate-hinge.m');
        run('xcrun', ['-sdk', 'iphonesimulator', 'clang', '-target', `${process.arch === 'x64' ? 'x86_64' : 'arm64'}-apple-ios27.1-simulator`,
          '-fobjc-arc', '-framework', 'Foundation', source, '-o', join(dir, 'hinge')]);
        // On a busy machine, the simulator can miss a new sensor.
        for (let attempt = 1; ; attempt++) {
          hinge = spawn('xcrun', ['simctl', 'spawn', udid, join(dir, 'hinge')], { stdio: ['pipe', 'pipe', 'inherit'] });
          hingeOutput = createInterface({ input: hinge.stdout });
          await moveHinge(180);
          await sleep(1500);
          if (litScreenShortSide() >= 600) break;
          hinge.stdin.end();
          if (attempt === 5) throw new Error('The simulated hinge did not open the device');
        }
        rmSync(dir, { recursive: true });
      },
      stop: () => hinge?.stdin.end(),
      steps: [
        ['half open', () => moveHinge(90), 'halfOpen'],
        ['closed', () => moveHinge(0), 'closed'],
        ['half open again', () => moveHinge(90), 'halfOpen'],
        ['open', () => moveHinge(180), 'open'],
      ],
      shortSide: litScreenShortSide,
      held() {
        // All instances in memory, also the ones that are no longer in a window.
        const held = Number(run('heap', [pid()]).match(/^\s*(\d+)\s.*\bUIHingeInteraction\s/m)?.[1] ?? 0);
        return held ? { UIHingeInteraction: held } : {};
      },
    },
    smallInfo: {
      start() {},
      stop() {},
      initial: { status: 'unknown', powerSource: 'unknown' },
      steps: [],
      refreshRates: [],
      systemRefreshRate: () => undefined,
      expectedValues() {
        const { devices } = JSON.parse(simctl('list', 'devices', '-j'));
        const id = Object.keys(devices).find((runtime) => devices[runtime].some((device) => device.udid === udid));
        const { runtimeRoot } = JSON.parse(simctl('list', 'runtimes', '-j')).runtimes.find((runtime) => runtime.identifier === id);
        return {
          cycleCount: undefined,
          maxRefreshRate: 60,
          performanceClass: undefined,
          socManufacturer: undefined,
          socModel: undefined,
          developerOptions: undefined,
          webView: run('plutil', ['-extract', 'CFBundleVersion', 'raw', join(runtimeRoot, 'System/Library/Frameworks/WebKit.framework/Info.plist')]).trim(),
        };
      },
      held() {
        const observers = lldb('(id)[[NSNotificationCenter defaultCenter] debugDescription]')
          .split(/^\{$/m)
          .filter((observer) => observer.includes('UIDeviceBatteryStateDidChange') && observer.includes('<__NSObserver'));
        return { UIDeviceBatteryStateDidChange: observers.length };
      },
      // Power and charging.
      expectedHeld: { UIDeviceBatteryStateDidChange: 2 },
    },
    expected: 10,
  };
}

/** Location services can take seconds to answer. Expects low power mode to be on and everything to be subscribed. */
async function checkSuspendedLocationServices() {
  const isQuick = (done) => Promise.race([done.then(() => true), sleep(LIMIT_MS)]);
  await command('unsubscribe');
  const from = Date.now();
  const resume = platform.suspendLocationServices();
  let subscribed;
  let unsubscribed;
  try {
    subscribed = command('subscribe');
    check('subscribing does not wait for location services', await isQuick(subscribed));
    platform.leaveAndReturn();
    await sleep(500);
    platform.lowPower(false);
    check('other events do not wait for location services',
      await waitFor((e) => e.type === 'event' && e.name === 'lowPower' && e.value === false, from, LIMIT_MS));
    unsubscribed = command('unsubscribe');
    check('unsubscribing does not wait for location services', await isQuick(unsubscribed));
  } finally {
    resume();
  }
  await Promise.all([subscribed, unsubscribed]);
  platform.lowPower(true);
  await command('subscribe');
  await sleep(1000);
  check('no location event without a change', !events.some((e) => e.at >= from && e.type === 'event' && e.name === 'location'));
}

/** Checks charging, the refresh rate, and values without an event against what system tools report. */
async function checkSmallInfo(small) {
  const received = (name, since) =>
    events.filter((e) => e.type === 'event' && e.name === name && e.at >= since);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const nothing = Object.fromEntries(Object.keys(small.expectedHeld).map((name) => [name, 0]));

  const before = small.held();
  check('nothing held before subscribing', same(before, nothing), JSON.stringify(before));
  const start = Date.now();
  await command('subscribe');
  await sleep(500);
  const { charging, refreshRate, ...values } = await command('smallInfo');
  check('getChargingState()', same(charging, small.initial), JSON.stringify(charging));
  const systemRate = small.systemRefreshRate();
  check('getRefreshRate()', refreshRate === systemRate || Math.abs(refreshRate - systemRate) < 0.01, `${refreshRate}`);
  for (const [name, expected] of Object.entries(small.expectedValues())) {
    check(name, values[name] === expected, `${values[name]}, expected ${expected}`);
  }
  if (small.setDeveloperOptions) {
    small.setDeveloperOptions(true);
    check('developerOptions after turning them on', (await command('smallInfo')).developerOptions === true);
  }

  const checkCharging = async ([label, trigger, state]) => {
    const start = Date.now();
    trigger();
    const returned = Date.now();
    if (state) await waitFor((e) => e.type === 'event' && e.name === 'charging', start, 5000);
    // Long enough to catch a repeated or unexpected call.
    await sleep(700);
    const calls = received('charging', start);
    const ms = calls[0] && calls[0].at - start;
    check(`${label} -> charging ${JSON.stringify(state ?? 'no event')}`,
      same(calls.map((e) => e.value), state ? [state] : []) && !(calls[0]?.at - returned >= LIMIT_MS),
      `${ms === undefined ? 'no event' : `${ms}ms`}${calls.length > 1 ? ` ${JSON.stringify(calls)}` : ''}`);
    if (state) {
      const { charging } = await command('smallInfo');
      check(`${label} -> getChargingState()`, same(charging, state), JSON.stringify(charging));
    }
  };
  for (const step of small.steps) await checkCharging(step);

  for (const rate of small.refreshRates) {
    const start = Date.now();
    small.setRefreshRate(rate);
    const returned = Date.now();
    const event = await waitFor((e) => e.type === 'event' && e.name === 'refreshRate' && e.value === rate, start, 5000);
    await sleep(700);
    const last = received('refreshRate', start).at(-1)?.value;
    const system = small.systemRefreshRate();
    const { refreshRate } = await command('smallInfo');
    check(`${rate} Hz -> refreshRate`, event && event.at - returned < LIMIT_MS && last === rate, event ? `${event.at - start}ms` : `last ${last}`);
    check(`${rate} Hz -> getRefreshRate()`, refreshRate === rate && Math.abs(system - rate) < 0.01, `${refreshRate}, the system reports ${system}`);
  }
  if (!small.steps.length) check('no charging events', !received('charging', start).length);
  if (!small.refreshRates.length) check('no refresh rate events', !received('refreshRate', start).length);

  await command('unsubscribe');
  await sleep(500);
  const after = small.held();
  check('nothing held after unsubscribing', same(after, nothing), JSON.stringify(after));

  await command('subscribe');
  for (let i = 0; i < RELOADS; i++) {
    const at = Date.now();
    await command('reload');
    if (!(await waitFor((e) => e.type === 'hello', at, 30000))) throw new Error('Reload did not finish');
    await command('subscribe');
  }
  await sleep(500);
  const reloaded = small.held();
  check(`${RELOADS} reloads hold one registration per event, without a garbage collection`,
    same(reloaded, small.expectedHeld), JSON.stringify(reloaded));
  // Leaves the state that the steps start from, so the first one is a change again.
  if (small.steps.length) {
    small.start();
    await sleep(700);
    await checkCharging(small.steps[0]);
  }
}

/** Folds the device, or checks the fallback values on a device that does not fold. */
async function checkFold({ foldable, steps, split = [], shortSide, recreate, held }) {
  const postures = (since) => events.filter((e) => e.type === 'event' && e.name === 'foldPosture' && e.at >= since);
  const checkValues = async (label, posture) => {
    const value = await command('fold');
    const side = shortSide();
    check(`${label} -> getFoldPosture()`, value.posture === posture, value.posture);
    check(`${label} -> getIsTabletSized()`, value.isTabletSized === side >= 600,
      `${value.isTabletSized}, the short side of the screen is ${side}, isTablet is ${value.isTablet}`);
  };
  const checkStep = async ([label, trigger, posture]) => {
    const start = Date.now();
    const settled = await trigger();
    const event = await waitFor((e) => e.name === 'foldPosture' && e.value === posture, start, 5000);
    // Long enough for a wrong last value, and for the screen size to follow the posture.
    await sleep(1200);
    const received = postures(start).map((e) => e.value);
    const ms = event && Math.max(0, event.at - settled);
    check(`${label} -> foldPosture`, ms < LIMIT_MS && received.at(-1) === posture && (posture === 'unknown' || !received.includes('unknown')) && received.every((v, i) => v !== received[i - 1]),
      `${event ? `${ms}ms` : 'no event'}, received ${JSON.stringify(received)}`);
    await checkValues(label, posture);
  };

  const nothing = await held();
  check('nothing held before subscribing', !Object.keys(nothing).length, JSON.stringify(nothing));
  // Before the app is active, the posture is unknown and its first value is a change.
  await sleep(1500);
  await checkValues('before subscribing', foldable ? 'open' : 'unknown');
  const start = Date.now();
  await command('subscribe');
  await sleep(500);
  await checkValues('start', foldable ? 'open' : 'unknown');
  check('no event for the posture at the start', !postures(start).length);
  const subscribed = await held();
  if (foldable) {
    for (const step of [...steps, ...split]) await checkStep(step);
    if (recreate) {
      recreate();
      await sleep(2500);
      await checkStep(steps[1]);
      const recreated = await held();
      check('one registration after the activity was created again', JSON.stringify(recreated) === JSON.stringify(subscribed), JSON.stringify(recreated));
      await checkStep(steps[3]);
    }
  } else check('no events on a device that does not fold', !postures(start).length);

  await command('unsubscribe');
  await sleep(500);
  const after = await held();
  check('nothing held after unsubscribing', !Object.keys(after).length, JSON.stringify(after));

  await command('subscribe');
  for (let i = 0; i < RELOADS; i++) {
    const at = Date.now();
    await command('reload');
    if (!(await waitFor((e) => e.type === 'hello', at, 30000))) throw new Error('Reload did not finish');
    await command('subscribe');
  }
  await sleep(500);
  const reloaded = await held();
  check(`${RELOADS} reloads hold the same registrations, without a garbage collection`,
    JSON.stringify(reloaded) === JSON.stringify(subscribed), `${JSON.stringify(subscribed)} -> ${JSON.stringify(reloaded)}`);
  if (foldable) for (const step of steps.slice(1)) await checkStep(step);
}

async function checkEvents() {
  const before = platform.registrations();
  check('nothing registered before subscribing', before.registered === 0, JSON.stringify(before));

  await command('subscribe');
  await command('mountHooks');
  await sleep(500);
  for (const [label, trigger, listener, expected, state] of platform.signals) {
    const triggered = Date.now();
    const due = trigger();
    const triggerMs = Date.now() - triggered;
    const start = typeof due === 'number' ? due : triggered;
    if (expected.length) await waitFor((e) => e.type === 'event' && e.name === listener, start, Math.max(0, start - Date.now()) + 5000);
    // Long enough to catch a repeated or unexpected call.
    await sleep(700);
    const received = events.filter((e) => e.type === 'event' && e.name === listener && e.at >= start);
    const ms = received[0] && received[0].at - start;
    const late = received[0]?.at - Math.max(start, triggered + triggerMs) >= LIMIT_MS;
    check(`${label} -> ${listener} ${JSON.stringify(expected)}`,
      JSON.stringify(received.map((e) => e.value)) === JSON.stringify(expected) && !late,
      `${ms === undefined ? 'no event' : `${ms}ms`}, trigger command ${triggerMs}ms${received.length > expected.length ? ` ${JSON.stringify(received)}` : ''}`);
    if (state) {
      const { thermal } = await command('resources');
      check(`${label} -> getThermalState()`, thermal === state, thermal);
    }
  }
  await sleep(600);
  await platform.checkResources(() => command('resources'));
  for (const [label, trigger, expected, prepare] of ALL_EVENTS ? platform.changes : []) {
    // The event of a change that `prepare` makes can arrive before the trigger.
    const from = Date.now();
    await prepare?.();
    const start = Date.now();
    trigger();
    const triggerMs = Date.now() - start;
    for (const [name, match] of Object.entries(expected)) {
      const event = await waitFor((e) => e.name === name && match(e.value), from, 5000);
      const ms = event && event.at - start;
      check(`${label} -> ${name}`, ms < triggerMs + LIMIT_MS, event ? `${ms}ms` : 'no event');
    }
    console.log(`     the trigger command took ${triggerMs}ms`);
  }
  console.log('getters', JSON.stringify(await command('read')));
  const during = platform.registrations();
  check('one registration per event with hooks and listeners', during.registered === platform.expected && during.thermalListeners === platform.expectedThermalListeners, JSON.stringify(during));
  if (platform.suspendLocationServices && ALL_EVENTS) await checkSuspendedLocationServices();

  await command('unsubscribe');
  await command('unmountHooks');
  await command('churn');
  await command('dispose');
  await sleep(500);
  const after = platform.registrations();
  check('nothing registered after unsubscribing', after.registered === 0 && !after.thermalListeners, JSON.stringify(after));
  const silentFrom = Date.now();
  platform.lowPower(false);
  await sleep(1000);
  checkSilence('no events after unsubscribing', silentFrom);

  // Nitro reports the error itself, so the other listeners still get the same change.
  await command('subscribeThrowing');
  await command('subscribe');
  const start = Date.now();
  platform.lowPower(true);
  check('a listener throws', await waitFor((e) => e.type === 'threw', start, 5000));
  check('other listeners get the change that made one throw',
    await waitFor((e) => e.type === 'event' && e.name === 'lowPower' && e.value === true, start, 5000));
  await command('unsubscribeThrowing');
  platform.lowPower(false);
  await sleep(500);

  const subscribed = platform.registrations();
  const observing = platform.observers();
  const pid = platform.pid();
  for (let i = 0; i < RELOADS; i++) {
    const start = Date.now();
    await command('reload');
    if (!(await waitFor((e) => e.type === 'hello', start, 30000))) throw new Error('Reload did not finish');
    await command('subscribe');
  }
  // Nothing forces a garbage collection until `registrations` below, so these checks need cleanup at reload.
  const observingNow = platform.observers();
  check(`${RELOADS} reloads leave no old observers before a garbage collection`,
    observingNow === observing, `${observing} -> ${observingNow}`);
  const changed = Date.now();
  platform.lowPower(true);
  await sleep(1000);
  const received = events.filter((e) => e.at >= changed && e.type === 'event' && e.name === 'lowPower').length;
  check('one event for one change after the reloads', received === 1, `${received} events`);
  const reloaded = platform.registrations();
  check(`${RELOADS} reloads leave one instance and the same registrations`,
    reloaded.instances === 1 && reloaded.registered === subscribed.registered &&
      reloaded.thermalListeners === subscribed.thermalListeners,
    `${JSON.stringify(subscribed)} -> ${JSON.stringify(reloaded)}`);

  // End a runtime that still has listeners, then change the state while nothing is subscribed.
  const ending = Date.now();
  await command('reload');
  if (!(await waitFor((e) => e.type === 'hello', ending, 30000))) throw new Error('Reload did not finish');
  const left = platform.observers();
  check('a reload disconnects the listeners of the ended runtime', left === 0, `${left} observers`);
  const ended = Date.now();
  platform.lowPower(false);
  await sleep(1000);
  checkSilence('no events from the ended runtime', ended);
  check('the app process survived every reload', platform.pid() === pid);
}

const platform = APP && { android, ios }[PLATFORM]?.();
if (!platform) throw new Error(USAGE);

try {
  await platform.start();
  if (ONLY_SMALL_INFO) platform.smallInfo.start();
  if (ONLY_FOLD && platform.fold.foldable) await platform.fold.start();
  if (!(await waitFor((e) => e.type === 'hello', 0, 60000))) throw new Error('The app did not start');
  platform.ignoreOtherListeners?.();

  if (ONLY_SMALL_INFO) await checkSmallInfo(platform.smallInfo);
  else if (ONLY_FOLD) await checkFold(platform.fold);
  else await checkEvents();
} catch (error) {
  failures++;
  console.error('FAIL', error.message);
} finally {
  if (ONLY_SMALL_INFO) platform.smallInfo.stop();
  if (ONLY_FOLD && platform.fold.foldable) platform.fold.stop();
  await platform.stop();
  server.closeAllConnections();
  server.close();
}
console.log(failures ? `${failures} checks failed` : 'all checks passed');
process.exitCode = failures ? 1 : 0;
