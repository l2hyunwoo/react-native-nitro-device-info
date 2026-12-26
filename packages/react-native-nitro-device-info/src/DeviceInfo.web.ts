/**
 * Web fallback implementation of the `DeviceInfo` HybridObject.
 *
 * Nitro's native bindings do not exist in a browser / SSR runtime, so importing
 * the native `DeviceInfoModule` there throws at load time (the upstream
 * `react-native-nitro-modules` web stub is a Proxy that throws on any access).
 * This module provides a pure-JS object that satisfies the full `DeviceInfo`
 * interface so that `react-native-web`, Next.js SSR, and plain webpack builds can
 * import the package without crashing.
 *
 * Value policy:
 * - Where a browser API can supply a real answer (user agent, language, screen
 *   orientation, battery, memory hint) we read it, guarded for SSR.
 * - Otherwise we return the same honest constants the native side uses for an
 *   unsupported platform ("unknown" / -1 / false / [] / 0). We deliberately do
 *   NOT fabricate plausible-looking device values.
 */

import type {
  DeviceInfo,
  PowerState,
  BatteryState,
  ChargingState,
  NitroDeviceType,
} from './DeviceInfo.nitro';

/**
 * Minimal structural shapes for the browser globals we read. The library's
 * tsconfig intentionally excludes the DOM lib (it targets React Native), so we
 * declare only the few fields we touch here rather than pulling in `lib.dom`.
 * Every access is still guarded for SSR, so these types describe the shape we
 * expect *if* the global exists — never an assumption that it does.
 */
interface WebNavigator {
  readonly userAgent?: string;
  readonly language?: string;
  readonly vendor?: string;
  readonly deviceMemory?: number;
  readonly getBattery?: () => Promise<BatteryManagerLike>;
}

interface WebScreen {
  readonly width: number;
  readonly height: number;
}

declare const navigator: WebNavigator | undefined;
declare const screen: WebScreen | undefined;

/**
 * Read a browser global only when it actually exists. Returns `undefined` on the
 * server (Node/SSR) where `navigator`/`screen`/`window` are not defined, so no
 * access ever throws at import time or during a getter call.
 */
function safeNavigator(): WebNavigator | undefined {
  return typeof navigator !== 'undefined' ? navigator : undefined;
}

function safeScreen(): WebScreen | undefined {
  return typeof screen !== 'undefined' ? screen : undefined;
}

/**
 * Minimal shape of the Battery Status API result we consume. The API is
 * not universally supported, so it is always accessed defensively.
 */
interface BatteryManagerLike {
  level: number;
  charging: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

/**
 * Cached BatteryManager. `navigator.getBattery()` is async and not universally
 * supported, so we request it once at module load. Its live properties provide
 * current readings to the synchronous getters.
 * It never rejects outward: failure leaves the cache `null` and getters fall back.
 */
let batteryCache: BatteryManagerLike | null = null;

/** Settles once `batteryCache` holds its final value. */
const batteryReady: Promise<void> = primeBatteryCache();

async function primeBatteryCache(): Promise<void> {
  try {
    batteryCache = (await safeNavigator()?.getBattery?.()) ?? null;
  } catch {
    // Unsupported or permission-gated: keep the fallback, never reject.
  }
}

/** The browser exposes no event for this value, so the listener is never called. */
const neverChanges = () => () => {};

function addPowerStateListener(
  listener: (state: PowerState) => void
): () => void {
  const emit = () => listener(webDeviceInfo.getPowerState());
  let battery: BatteryManagerLike | null = null;
  let removed = false;

  const connect = () => {
    battery = batteryCache;
    battery?.addEventListener?.('levelchange', emit);
    battery?.addEventListener?.('chargingchange', emit);
  };

  if (batteryCache !== null) {
    connect();
  } else {
    batteryReady.then(() => {
      if (removed || batteryCache === null) return;
      connect();
      // The getters switched from the fallback to a real reading.
      emit();
    });
  }

  return () => {
    removed = true;
    battery?.removeEventListener?.('levelchange', emit);
    battery?.removeEventListener?.('chargingchange', emit);
  };
}

function addChargingStateListener(
  listener: (state: ChargingState) => void
): () => void {
  let last = currentChargingState();
  return addPowerStateListener(() => {
    const state = currentChargingState();
    if (state.status === last.status) return;
    last = state;
    listener(state);
  });
}

/** The browser tells whether power is connected, but not the kind of charger. */
function currentChargingState(): ChargingState {
  const state = currentBatteryState();
  if (state === 'unknown') return { status: state, powerSource: 'unknown' };
  return state === 'unplugged'
    ? { status: 'discharging', powerSource: 'battery' }
    : { status: state, powerSource: 'external' };
}

/**
 * Map the current browser battery reading to the native `BatteryState` enum.
 * Without a real reading we report "unknown" rather than guessing.
 */
function currentBatteryState(): BatteryState {
  if (batteryCache === null) {
    return 'unknown';
  }
  if (batteryCache.charging) {
    return batteryCache.level >= 1 ? 'full' : 'charging';
  }
  return 'unplugged';
}

/**
 * Derive an OS name from the user agent. Best-effort only; falls back to "web".
 */
function deriveSystemName(): string {
  const ua = safeNavigator()?.userAgent;
  if (ua === undefined) {
    return 'web';
  }
  if (/android/i.test(ua)) return 'Android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  if (/windows/i.test(ua)) return 'Windows';
  if (/mac os x|macintosh/i.test(ua)) return 'macOS';
  if (/linux/i.test(ua)) return 'Linux';
  return 'web';
}

/**
 * Total physical memory hint from `navigator.deviceMemory` (GiB, coarsely
 * bucketed by the spec), converted to bytes. Returns -1 when unavailable.
 */
function deriveTotalMemory(): number {
  const deviceMemory = safeNavigator()?.deviceMemory;
  return typeof deviceMemory === 'number' ? deviceMemory * 1024 * 1024 * 1024 : -1;
}

/**
 * Web fallback singleton. The explicit `: DeviceInfo` annotation forces this
 * object to implement every interface member at compile time — a missing or
 * mistyped member is a `tsc` error, which is the exhaustiveness guarantee.
 */
const webDeviceInfo: DeviceInfo = {
  // HybridObject base members
  name: 'DeviceInfo',
  toString: () => '[HybridObject DeviceInfo]',
  equals: (other) => other === webDeviceInfo,
  dispose: () => {
    // No native resources to release on web.
  },

  // Core device information
  deviceId: 'unknown',
  brand: safeNavigator()?.vendor || 'unknown',
  model: 'unknown',
  get systemName(): string {
    return deriveSystemName();
  },
  systemVersion: 'unknown',
  deviceType: 'unknown' as NitroDeviceType,
  uniqueId: 'unknown',
  manufacturer: safeNavigator()?.vendor || 'unknown',
  deviceName: 'unknown',

  // Device capabilities
  isTablet: false,
  getIsTabletSized: () => false,
  getFoldPosture: () => Promise.resolve('unknown'),
  isEmulator: false,
  isiOSAppOnMac: false,
  deviceYearClass: -1,
  isCameraPresent: false,
  isPinOrFingerprintSet: false,
  isHardwareKeyStoreAvailable: false,
  isLowRamDevice: false,

  // Display & screen
  getHasNotch: () => false,
  getHasDynamicIsland: () => false,
  isDisplayZoomed: false,
  getIsLandscape: () => {
    const s = safeScreen();
    return s !== undefined ? s.width > s.height : false;
  },
  getBrightness: () => -1,
  getFontScale: () => 1,
  isLiquidGlassAvailable: false,
  getRefreshRate: () => -1,
  getMaxRefreshRate: () => -1,

  // System resources
  get totalMemory(): number {
    return deriveTotalMemory();
  },
  getUsedMemory: () => -1,
  maxMemory: -1,
  getAvailableMemory: () => -1,
  getThermalState: () => 'unknown',
  getThermalHeadroom: () => -1,
  totalDiskCapacity: -1,
  getFreeDiskStorage: () => -1,
  getUptime: () => -1,
  startupTime: -1,

  // Battery & power
  getBatteryLevel: () => (batteryCache !== null ? batteryCache.level : -1),
  getPowerState: (): PowerState => ({
    batteryLevel: batteryCache !== null ? batteryCache.level : -1,
    batteryState: currentBatteryState(),
    lowPowerMode: false,
  }),
  getIsBatteryCharging: () =>
    batteryCache !== null ? batteryCache.charging : false,
  isLowBatteryLevel: (threshold) => {
    const level = batteryCache !== null ? batteryCache.level : -1;
    return level >= 0 && level <= 1 && level < threshold;
  },
  getChargingState: currentChargingState,
  getBatteryCycleCount: () => -1,

  // Application metadata
  version: 'unknown',
  buildNumber: 'unknown',
  bundleId: 'unknown',
  applicationName: 'unknown',
  readableVersion: 'unknown',
  getFirstInstallTime: () => Promise.resolve(-1),
  getLastUpdateTime: () => Promise.resolve(-1),
  firstInstallTimeSync: -1,
  lastUpdateTimeSync: -1,

  // Network
  getIpAddress: () => Promise.resolve('unknown'),
  getIpAddressSync: () => 'unknown',
  getMacAddress: () => Promise.resolve('02:00:00:00:00:00'),
  getMacAddressSync: () => '02:00:00:00:00:00',
  getUserAgent: () => Promise.resolve(safeNavigator()?.userAgent ?? 'unknown'),
  getWebViewVersion: () => 'unknown',
  getIsAirplaneMode: () => false,

  // Carrier information
  getCarrier: () => Promise.resolve('unknown'),
  getCarrierSync: () => 'unknown',
  carrierAllowsVOIP: false,
  carrierIsoCountryCode: 'unknown',
  mobileCountryCode: 'unknown',
  mobileNetworkCode: 'unknown',
  mobileNetworkOperator: 'unknown',

  // Audio accessories
  isHeadphonesConnected: () => Promise.resolve(false),
  getIsHeadphonesConnected: () => false,
  getIsWiredHeadphonesConnected: () => false,
  getIsBluetoothHeadphonesConnected: () => false,

  // Location services
  isLocationEnabled: () => Promise.resolve(false),
  getIsLocationEnabled: () => false,
  getAvailableLocationProviders: () => [],

  // Localization
  systemLanguage: safeNavigator()?.language || 'unknown',

  // CPU & architecture
  supportedAbis: [],
  supported32BitAbis: [],
  supported64BitAbis: [],

  // Android platform
  apiLevel: -1,
  apiLevelFull: -1,
  navigationMode: 'unknown',
  getHasGms: () => false,
  getHasHms: () => false,
  hasSystemFeature: () => false,
  systemAvailableFeatures: [],
  supportedMediaTypeList: [],
  mediaPerformanceClass: -1,
  socManufacturer: 'unknown',
  socModel: 'unknown',
  getIsDeveloperOptionsEnabled: () => false,
  serialNumber: 'unknown',
  androidId: 'unknown',
  previewSdkInt: 0,
  securityPatch: 'unknown',
  codename: 'unknown',
  incremental: 'unknown',
  board: 'unknown',
  bootloader: 'unknown',
  device: 'unknown',
  display: 'unknown',
  fingerprint: 'unknown',
  hardware: 'unknown',
  host: 'unknown',
  product: 'unknown',
  tags: 'unknown',
  type: 'unknown',
  baseOs: '',
  radioVersion: 'unknown',
  buildId: 'unknown',

  // iOS platform
  getDeviceToken: () =>
    Promise.reject(new Error('getDeviceToken is not available on web')),
  syncUniqueId: () => Promise.resolve('unknown'),

  // Installation & distribution
  installerPackageName: 'unknown',
  getInstallEnvironment: () => Promise.resolve('unknown'),
  getInstallReferrer: () => Promise.resolve('unknown'),
  isSideLoadingEnabled: () => false,

  // Legacy compatibility
  totalDiskCapacityOld: -1,
  getFreeDiskStorageOld: () => -1,

  // Device integrity / security
  isDeviceCompromised: () => false,
  verifyDeviceIntegrity: () => Promise.resolve(false),

  // Event listeners
  addPowerStateListener,
  addChargingStateListener,
  addLowPowerModeListener: neverChanges,
  addHeadphonesListener: neverChanges,
  addBrightnessListener: neverChanges,
  addRefreshRateListener: neverChanges,
  addLocationEnabledListener: neverChanges,
  addThermalStateListener: neverChanges,
  addMemoryPressureListener: neverChanges,
  addFoldPostureListener: neverChanges,

  // Windows platform (unsupported)
  isMouseConnected: false,
  isKeyboardConnected: false,
  hostNames: [],
  isTabletMode: false,
};

/**
 * Web variant of {@link createDeviceInfo}. Returns the shared web fallback
 * singleton; there is no per-instance native state to allocate.
 */
export function createDeviceInfo(): DeviceInfo {
  return webDeviceInfo;
}

export { webDeviceInfo };
