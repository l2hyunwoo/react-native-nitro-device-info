/**
 * Integration test for index completeness
 *
 * Validates that the indexer can parse the real DeviceInfo.nitro.ts and index
 * all APIs.
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  parseDeviceInfoFile,
  getDeviceInfoPath,
} from '../../src/indexer/api-parser';
import { buildIndex } from '../../src/indexer';
import { executeGetApi } from '../../src/tools/get-api';

// Resolve real spec paths via the same resolver the server uses. packageRoot is
// the mcp-server dir (two levels up from this tests/integration file).
const packageRoot = path.join(__dirname, '..', '..');

function tryResolve(fn: (root: string) => string): string | undefined {
  try {
    const p = fn(packageRoot);
    return fs.existsSync(p) ? p : undefined;
  } catch {
    return undefined;
  }
}

const deviceInfoPath = tryResolve(getDeviceInfoPath);

describe('Index Completeness', () => {
  // In this repository the spec resolves from data/ (after build) or packages/core/src.
  it('resolves DeviceInfo.nitro.ts', () => {
    expect(deviceInfoPath).toMatch(/DeviceInfo\.nitro\.ts$/);
  });

  describe('core DeviceInfo API', () => {
    if (deviceInfoPath) {
      it('should index at least 80 APIs from DeviceInfo.nitro.ts', () => {
        const apis = parseDeviceInfoFile(deviceInfoPath);
        expect(apis.length).toBeGreaterThanOrEqual(80);
      });

      it('should have APIs in all major categories', () => {
        const apis = parseDeviceInfoFile(deviceInfoPath);
        const categories = new Set(apis.map((a) => a.category));

        expect(categories.has('core-device-info')).toBe(true);
        expect(categories.has('battery-power')).toBe(true);
        expect(categories.has('system-resources')).toBe(true);
        expect(categories.has('network')).toBe(true);
      });

      it('should have both methods and properties', () => {
        const apis = parseDeviceInfoFile(deviceInfoPath);
        const methods = apis.filter((a) => a.kind === 'method');
        const properties = apis.filter((a) => a.kind === 'property');

        expect(methods.length).toBeGreaterThan(20);
        expect(properties.length).toBeGreaterThan(20);
      });

      it('should have cross-platform APIs', () => {
        const apis = parseDeviceInfoFile(deviceInfoPath);
        const bothApis = apis.filter((a) => a.platform.type === 'both');
        expect(bothApis.length).toBeGreaterThan(30);
      });
    } else {
      it.skip('DeviceInfo.nitro.ts not found - skipping', () => {});
    }
  });

  describe('combined search index', () => {
    if (deviceInfoPath) {
      it('should build a valid index', () => {
        const index = buildIndex(packageRoot);
        expect(index.apis.size).toBeGreaterThanOrEqual(80);
        expect(index.documentCount).toBeGreaterThan(0);
        expect(index.averageDocumentLength).toBeGreaterThan(0);
      });

      it('should show the released Apple platforms of platform-support.json', () => {
        const index = buildIndex(packageRoot);
        for (const [, api] of index.apis) {
          expect(api.applePlatforms?.map(({ name }) => name)).toEqual([
            'iOS',
            'Mac Catalyst',
            'tvOS',
          ]);
        }
        const show = (name: string) => executeGetApi(index, { name }).content;
        expect(show('getBatteryLevel')).toContain(
          '| tvOS | ❌ Not supported (returns `undefined`). No battery API. |'
        );
        expect(show('getFontScale')).toContain('| tvOS | ✅ Supported |');
        expect(show('addBrightnessListener')).toContain(
          '| tvOS | ❌ Not supported (never called) |'
        );
        expect(show('androidId')).toContain(
          '| iOS | ❌ Not supported (returns `undefined`) |'
        );
        expect(show('getFontScale')).not.toMatch(/macOS|visionOS/);
      });
    } else {
      it.skip('specs not found - skipping', () => {});
    }
  });

  describe('known core APIs', () => {
    if (deviceInfoPath) {
      const apis = parseDeviceInfoFile(deviceInfoPath);
      const apiNames = apis.map((a) => a.name);

      const knownApis = [
        'deviceId',
        'brand',
        'model',
        'systemName',
        'systemVersion',
        'isEmulator',
        'isTablet',
      ];

      for (const apiName of knownApis) {
        it(`should include ${apiName}`, () => {
          expect(apiNames).toContain(apiName);
        });
      }
    } else {
      it.skip('DeviceInfo.nitro.ts not found - skipping', () => {});
    }
  });
});
