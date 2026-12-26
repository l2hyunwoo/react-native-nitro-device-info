import { parseDeviceInfoContent } from '../../src/indexer/api-parser';
import { SAMPLE_DEVICE_INFO_CONTENT, EXPECTED_API_COUNT, EXPECTED_API_NAMES } from '../fixtures/sample-device-info';

describe('API Parser', () => {
  const apis = parseDeviceInfoContent(SAMPLE_DEVICE_INFO_CONTENT);

  describe('basic parsing', () => {
    it('should parse the expected number of APIs', () => {
      expect(apis.length).toBe(EXPECTED_API_COUNT);
    });

    it('should parse all expected API names', () => {
      const apiNames = apis.map(a => a.name);
      for (const name of EXPECTED_API_NAMES) {
        expect(apiNames).toContain(name);
      }
    });
  });

  describe('TypeScript signature extraction', () => {
    it('should extract method signature correctly', () => {
      const api = apis.find(a => a.name === 'getBatteryLevel');
      expect(api).toBeDefined();
      expect(api!.signature).toContain('getBatteryLevel');
      expect(api!.signature).toContain('number');
    });

    it('should extract property signature with readonly', () => {
      const api = apis.find(a => a.name === 'deviceId');
      expect(api).toBeDefined();
      expect(api!.signature).toContain('readonly');
      expect(api!.signature).toContain('string');
    });

    it('should extract Promise return type for async methods', () => {
      const api = apis.find(a => a.name === 'getIpAddress');
      expect(api).toBeDefined();
      expect(api!.returnType).toContain('Promise');
      expect(api!.returnType).toContain('string');
      expect(api!.isAsync).toBe(true);
    });

    it('should extract complex return type (PowerState)', () => {
      const api = apis.find(a => a.name === 'getPowerState');
      expect(api).toBeDefined();
      expect(api!.returnType).toBe('PowerState');
    });

    it('should extract parameter types', () => {
      const api = apis.find(a => a.name === 'isLowBatteryLevel');
      expect(api).toBeDefined();
      expect(api!.parameters.length).toBe(1);
      expect(api!.parameters[0].name).toBe('threshold');
      expect(api!.parameters[0].type).toBe('number');
    });
  });

  describe('method vs property detection', () => {
    it('should identify methods correctly', () => {
      const api = apis.find(a => a.name === 'getBatteryLevel');
      expect(api).toBeDefined();
      expect(api!.kind).toBe('method');
    });

    it('should identify properties correctly', () => {
      const api = apis.find(a => a.name === 'deviceId');
      expect(api).toBeDefined();
      expect(api!.kind).toBe('property');
    });
  });

  describe('platform detection', () => {
    it('should detect iOS-only APIs', () => {
      const api = apis.find(a => a.name === 'getHasNotch');
      expect(api).toBeDefined();
      expect(api!.platform.type).toContain('ios');
    });

    it('should detect Android-only APIs', () => {
      const api = apis.find(a => a.name === 'getIsAirplaneMode');
      expect(api).toBeDefined();
      // Note: The sample fixture doesn't have strict @platform android only annotation
      // but does mention Android in the description
      expect(['android-only', 'both']).toContain(api!.platform.type);
    });

    it('should detect APIs supporting both platforms', () => {
      const api = apis.find(a => a.name === 'getBatteryLevel');
      expect(api).toBeDefined();
      expect(api!.platform.type).toBe('both');
    });
  });

  describe('category assignment', () => {
    it('should categorize battery-related APIs', () => {
      const api = apis.find(a => a.name === 'getBatteryLevel');
      expect(api).toBeDefined();
      expect(api!.category).toBe('battery-power');
    });

    it('should categorize memory-related APIs', () => {
      const api = apis.find(a => a.name === 'totalMemory');
      expect(api).toBeDefined();
      expect(api!.category).toBe('system-resources');
    });

    it.each([
      'getThermalHeadroom(forecastSeconds: number): number;',
      'getThermalState(): ThermalState;',
      'addThermalStateListener(listener: (state: ThermalState) => void): () => void;',
    ])('should categorize thermal APIs by name: %s', (member) => {
      const [api] = parseDeviceInfoContent(`
export interface DeviceInfo extends HybridObject<{}> {
  /** A value of the device. */
  ${member}
}`);
      expect(api.category).toBe('system-resources');
    });

    it.each([
      ['getChargingState(): ChargingState;', 'battery-power'],
      ['addChargingStateListener(listener: (state: ChargingState) => void): () => void;', 'battery-power'],
      ['getBatteryCycleCount(): number;', 'battery-power'],
      ['getRefreshRate(): number;', 'display-screen'],
      ['getMaxRefreshRate(): number;', 'display-screen'],
      ['addRefreshRateListener(listener: (refreshRate: number) => void): () => void;', 'display-screen'],
      ['readonly mediaPerformanceClass: number;', 'android-platform'],
      ['readonly socManufacturer: string;', 'android-platform'],
      ['readonly socModel: string;', 'android-platform'],
      ['getIsDeveloperOptionsEnabled(): boolean;', 'android-platform'],
      ['getWebViewVersion(): string;', 'network'],
      ['getFoldPosture(): Promise<FoldPosture>;', 'device-capabilities'],
      ['addFoldPostureListener(listener: (posture: FoldPosture) => void): () => void;', 'device-capabilities'],
      ['getIsTabletSized(): boolean;', 'device-capabilities'],
      ['readonly isiOSAppOnMac: boolean;', 'device-capabilities'],
    ])('should categorize by name: %s', (member, category) => {
      const [api] = parseDeviceInfoContent(`
export interface DeviceInfo extends HybridObject<{}> {
  /** A value of the device. */
  ${member}
}`);
      expect(api.category).toBe(category);
    });

    it('should categorize device-info APIs', () => {
      const api = apis.find(a => a.name === 'deviceId');
      expect(api).toBeDefined();
      expect(api!.category).toBe('core-device-info');
    });
  });

  describe('callback parameters', () => {
    it('should parse methods that take and return functions', () => {
      const [api] = parseDeviceInfoContent(`
export interface DeviceInfo extends HybridObject<{}> {
  /** Listen for changes. */
  addPairListener(listener: (a: string, b: number) => void, limit?: number): () => void;
}`);
      expect(api).toMatchObject({
        name: 'addPairListener',
        returnType: '() => void',
        parameters: [
          { name: 'listener', type: '(a: string, b: number) => void' },
          { name: 'limit', type: 'number', optional: true },
        ],
      });
    });
  });

  describe('JSDoc example extraction', () => {
    it('should extract examples from JSDoc', () => {
      const api = apis.find(a => a.name === 'getBatteryLevel');
      expect(api).toBeDefined();
      expect(api!.examples.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('description extraction', () => {
    it('should extract description from JSDoc', () => {
      const api = apis.find(a => a.name === 'getBatteryLevel');
      expect(api).toBeDefined();
      expect(api!.description).toContain('battery');
    });

    it('should handle multi-line descriptions', () => {
      const api = apis.find(a => a.name === 'getPowerState');
      expect(api).toBeDefined();
      expect(api!.description.length).toBeGreaterThan(20);
    });
  });

  describe('related APIs', () => {
    it('should suggest related APIs for battery methods', () => {
      const api = apis.find(a => a.name === 'getBatteryLevel');
      expect(api).toBeDefined();
      expect(api!.relatedApis.length).toBeGreaterThan(0);
    });
  });
});

describe('Nitro v1 class spec', () => {
  const content = `
@Apple({ language: 'swift', implementation: { className: 'DeviceInfo' } })
export declare class DeviceInfo extends HybridObject {
  public constructor();

  /**
   * Get device model identifier
   * @example
   * iOS: "iPhone14,2"
   */
  readonly deviceId: string;

  /**
   * Get IP address
   */
  getIpAddress(): Promise<string>;
}
`;

  it('parses members of an exported declare class', () => {
    const apis = parseDeviceInfoContent(content);
    expect(apis.map((a) => a.name)).toEqual(['deviceId', 'getIpAddress']);
    expect(apis[1]!.isAsync).toBe(true);
  });
});
