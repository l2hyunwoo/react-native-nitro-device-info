#!/usr/bin/env node
/**
 * Changes real system state on an emulator or simulator and checks the native listeners and hooks.
 *
 * Usage: node scripts/listeners-e2e.mjs <rn|nitro-ui> <android|ios>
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
import { join } from 'node:path';

const [HOST, PLATFORM] = process.argv.slice(2);
const APPS = { 'rn': 'nitrodeviceinfo.example', 'nitro-ui': 'com.example.nitrodeviceinfoexample' };
const APP = APPS[HOST];
const METRO_PORT = process.env.METRO_PORT ?? '8081';
const PORT = Number(METRO_PORT) + 54; // Also in ListenersApp.tsx (rn) and listeners.tsx (nitro-ui).
const DEV_SERVER = `http://localhost:${METRO_PORT}`;
const LIMIT_MS = 1000; // After the trigger command has returned: a busy computer can need seconds to run it.
const RELOADS = 10;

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
const flush = () => {
  if (pendingCommand && commands.length) {
    pendingCommand.end(JSON.stringify(commands.shift()));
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
    events.push({ at, ...JSON.parse(body) });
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

/** Instances per class name in an Android heap dump. */
function countHprofInstances(file) {
  const b = readFileSync(file);
  let p = b.indexOf(0) + 1;
  const idSize = b.readUInt32BE(p);
  p += 12;
  const id = (at) => (idSize === 4 ? b.readUInt32BE(at) : b.readBigUInt64BE(at));
  const strings = new Map();
  const classes = new Map();
  const counts = new Map();
  const sizes = { 2: idSize, 4: 1, 5: 2, 6: 4, 7: 8, 8: 1, 9: 2, 10: 4, 11: 8 };
  const roots = {
    0x01: idSize, 0x02: 8, 0x03: 8, 0x04: 4, 0x05: 0, 0x06: 4, 0x07: 0, 0x08: 8, 0x89: 0,
    0x8a: 0, 0x8b: 0, 0x8c: 0, 0x8d: 0, 0x8e: 8, 0x90: 0, 0xff: 0,
  };
  while (p < b.length) {
    const tag = b[p];
    const length = b.readUInt32BE(p + 5);
    p += 9;
    const end = p + length;
    if (tag === 0x01) strings.set(id(p), b.toString('utf8', p + idSize, end));
    else if (tag === 0x02) classes.set(id(p + 4), id(p + 8 + idSize));
    else if (tag === 0x0c || tag === 0x1c) {
      while (p < end) {
        const sub = b[p++];
        if (sub in roots) p += idSize + roots[sub];
        else if (sub === 0xfe) p += 4 + idSize;
        else if (sub === 0x21) {
          const type = id(p + idSize + 4);
          counts.set(type, (counts.get(type) ?? 0) + 1);
          p += 2 * idSize + 8 + b.readUInt32BE(p + 2 * idSize + 4);
        } else if (sub === 0x22) p += 2 * idSize + 8 + idSize * b.readUInt32BE(p + idSize + 4);
        else if (sub === 0x23) p += idSize + 9 + sizes[b[p + idSize + 8]] * b.readUInt32BE(p + idSize + 4);
        else if (sub === 0xc3) p += idSize + 9;
        else if (sub === 0x20) {
          p += 7 * idSize + 8;
          for (let n = b.readUInt16BE(p), i = ((p += 2), 0); i < n; i++) p += 3 + sizes[b[p + 2]];
          for (let n = b.readUInt16BE(p), i = ((p += 2), 0); i < n; i++) p += idSize + 1 + sizes[b[p + idSize]];
          p += 2 + b.readUInt16BE(p) * (idSize + 1);
        } else throw new Error(`Unknown heap dump record 0x${sub.toString(16)}`);
      }
    }
    p = end;
  }
  return [...counts].map(([type, count]) => [strings.get(classes.get(type)) ?? '', count]);
}

function android() {
  const serial = required('ANDROID_SERIAL');
  if (!serial.startsWith('emulator-')) throw new Error('Use an emulator: this script changes system settings');
  const adb = (...args) => run('adb', ['-s', serial, ...args]);
  const shell = (command) => adb('shell', command);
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
  /** Broadcast receivers only: `registrations` also counts the audio callback, but forces a garbage collection. */
  const observers = () =>
    shell('dumpsys activity broadcasts')
      .split(/^\s*\* ReceiverList/m)
      .filter((block) => block.split('\n')[0].includes(APP))
      .join()
      .match(/Action: "[^"]*(BATTERY_CHANGED|POWER_SAVE_MODE_CHANGED|location\.MODE_CHANGED)"/g)?.length ?? 0;
  return {
    start() {
      adb('root');
      adb('wait-for-device');
      enableHeadphones();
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
      shell('cmd location set-location-enabled true; settings put global low_power 0');
      shell(`am start -n ${APP}/.MainActivity --es NitroUIDevServerURL ${DEV_SERVER}`);
    },
    stop() {
      jack?.kill();
      adb('emu', 'power', 'ac', 'on');
      adb('emu', 'power', 'status', 'charging');
      shell('settings put global low_power 0; cmd location set-location-enabled true');
    },
    lowPower: (on) => shell(`settings put global low_power ${on ? 1 : 0}`),
    changes: [
      ['battery level', () => adb('emu', 'power', 'capacity', '10'),
        { power: (v) => v.batteryLevel === 0.1, useBatteryLevel: (v) => v === 0.1, useBatteryLevelIsLow: (v) => v === 0.1, usePowerState: (v) => v.batteryLevel === 0.1 }],
      ['charging', () => (adb('emu', 'power', 'ac', 'on'), adb('emu', 'power', 'status', 'charging')),
        { power: (v) => v.batteryState === 'charging', usePowerState: (v) => v.batteryState === 'charging' }],
      ['unplugged', () => (adb('emu', 'power', 'ac', 'off'), adb('emu', 'power', 'status', 'discharging')),
        { power: (v) => v.batteryState === 'unplugged', usePowerState: (v) => v.batteryState === 'unplugged' }],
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
      const receivers = observers();
      const dir = mkdtempSync(join(tmpdir(), 'listeners-'));
      const remote = '/data/local/tmp/listeners.hprof';
      // The first pass runs finalizers and the second one collects what they released.
      shell(`am dumpheap -g ${APP} ${remote}`);
      shell(`am dumpheap -g ${APP} ${remote}`);
      adb('pull', remote, join(dir, 'heap'));
      const instances = countHprofInstances(join(dir, 'heap'));
      rmSync(dir, { recursive: true });
      shell(`rm ${remote}`);
      const count = (pattern) =>
        instances.reduce((sum, [name, n]) => (pattern.test(name) ? sum + n : sum), 0);
      return {
        registered: receivers + count(/DeviceEventsKt\$observeAudioDevices.*callback/),
        instances: count(/nitrodeviceinfo[./]DeviceInfo$/),
      };
    },
    expected: 5,
  };
}

function ios() {
  const udid = required('IOS_UDID');
  const simctl = (...args) => run('xcrun', ['simctl', ...args]);
  const pid = (name = APP) =>
    simctl('spawn', udid, 'launchctl', 'list').split('\n').find((line) => line.includes(name)).split('\t')[0];
  const lldb = (expression) =>
    run('xcrun', ['lldb', '--batch', '-p', pid(), '-o', 'expr -l objc -- @import UIKit', '-o', `expr -l objc -O -- ${expression}`, '-o', 'detach']);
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
    const names = /UIDeviceBattery(Level|State)DidChange|NSProcessInfoPowerStateDidChange|AVAudioSessionRouteChange|UIScreenBrightnessDidChange|UIApplicationDidBecomeActive/;
    return lldb('(id)[[NSNotificationCenter defaultCenter] debugDescription]')
      .split(/^\{$/m)
      .filter((observer) => names.test(observer) && observer.includes('<__NSObserver')).length - hostObservers;
  };
  const lowPower = (on) =>
    simctl('spawn', udid, 'notifyutil', '-s', 'com.apple.system.lowpowermode', on ? '1' : '0', '-p', 'com.apple.system.lowpowermode');
  return {
    start() {
      lowPower(false);
      setLocation(true);
      simctl('spawn', udid, 'defaults', 'write', APP, 'RCT_jsLocation', `localhost:${METRO_PORT}`);
      // `terminate` fails when the app is not running.
      for (const app of Object.values(APPS)) spawnSync('xcrun', ['simctl', 'terminate', udid, app]);
      server.listen(PORT);
      simctl('launch', udid, APP, '-NitroUIDevServerURL', DEV_SERVER);
    },
    stop() {
      lowPower(false);
      setLocation(true);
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
    expected: 7,
  };
}

const platform = APP && { android, ios }[PLATFORM]?.();
if (!platform) throw new Error('Usage: node scripts/listeners-e2e.mjs <rn|nitro-ui> <android|ios>');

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

try {
  platform.start();
  if (!(await waitFor((e) => e.type === 'hello', 0, 60000))) throw new Error('The app did not start');

  const before = platform.registrations();
  check('nothing registered before subscribing', before.registered === 0, JSON.stringify(before));

  await command('subscribe');
  await command('mountHooks');
  await sleep(500);
  for (const [label, trigger, expected, prepare] of platform.changes) {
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
  check('one registration per event with hooks and listeners', during.registered === platform.expected, JSON.stringify(during));
  if (platform.suspendLocationServices) await checkSuspendedLocationServices();

  await command('unsubscribe');
  await command('unmountHooks');
  await command('churn');
  await command('dispose');
  await sleep(500);
  const after = platform.registrations();
  check('nothing registered after unsubscribing', after.registered === 0, JSON.stringify(after));
  const silentFrom = Date.now();
  platform.lowPower(false);
  await sleep(1000);
  check('no events after unsubscribing', !events.some((e) => e.at >= silentFrom && e.type !== 'done'));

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
    reloaded.instances === 1 && reloaded.registered === subscribed.registered,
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
  check('no events from the ended runtime', !events.some((e) => e.at >= ended && e.type !== 'done'));
  check('the app process survived every reload', platform.pid() === pid);
} catch (error) {
  failures++;
  console.error('FAIL', error.message);
} finally {
  platform.stop();
  server.closeAllConnections();
  server.close();
}
console.log(failures ? `${failures} checks failed` : 'all checks passed');
process.exitCode = failures ? 1 : 0;
