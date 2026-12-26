import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { parseDeviceInfoContent } from '../../src/indexer/api-parser';
import { createPlatformLimitationChunks } from '../../src/indexer/doc-parser';
import { buildSearchIndex } from '../../src/indexer/search';
import { SAMPLE_DEVICE_INFO_CONTENT } from '../fixtures/sample-device-info';
import { version } from '../../package.json';

const sampleIndex = buildSearchIndex(
  parseDeviceInfoContent(SAMPLE_DEVICE_INFO_CONTENT),
  createPlatformLimitationChunks()
);

/** Runs the server entry point in this process and connects a client to it. */
async function startServer(mocks: {
  buildIndex: () => unknown;
  executeGetApi?: () => unknown;
}): Promise<Client> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  jest.resetModules();
  jest.doMock('@modelcontextprotocol/sdk/server/stdio.js', () => ({
    StdioServerTransport: jest.fn(() => serverTransport),
  }));
  jest.doMock('../../src/indexer/index', () => ({
    ...jest.requireActual('../../src/indexer/index'),
    buildIndex: mocks.buildIndex,
  }));
  jest.doMock('../../src/tools/get-api', () => {
    const actual = jest.requireActual('../../src/tools/get-api');
    return { ...actual, executeGetApi: mocks.executeGetApi ?? actual.executeGetApi };
  });
  require('../../src/index');

  const client = new Client({ name: 'test', version: '0.0.0' });
  await client.connect(clientTransport);
  return client;
}

async function call(client: Client, name: string, args?: Record<string, unknown>) {
  const { content, isError } = await client.callTool({ name, arguments: args });
  const [{ text }] = content as { text: string }[];
  return { text, isError };
}

describe('MCP server protocol', () => {
  const { argv } = process;
  const clients: Client[] = [];
  const start = async (mocks: Parameters<typeof startServer>[0]) => {
    const client = await startServer(mocks);
    clients.push(client);
    return client;
  };

  beforeEach(() => {
    process.argv = ['node', 'index.js'];
    jest.spyOn(console, 'error').mockImplementation(() => {});
    // The entry point adds process-wide error handlers that would exit the test run.
    jest.spyOn(process, 'on').mockReturnValue(process);
  });

  afterEach(async () => {
    await Promise.all(clients.splice(0).map((client) => client.close()));
    process.argv = argv;
    jest.restoreAllMocks();
  });

  it('reports the version of the package', async () => {
    const client = await start({ buildIndex: () => sampleIndex });
    expect(client.getServerVersion()?.version).toBe(version);
  });

  it('publishes the input schema of every tool', async () => {
    const client = await start({ buildIndex: () => sampleIndex });
    const { tools } = await client.listTools();

    expect(tools.map(({ name }) => name)).toEqual(['search_docs', 'get_api', 'list_apis']);
    const [searchDocs, getApi, listApis] = tools.map(({ inputSchema }) => inputSchema);
    expect(searchDocs).toMatchObject({
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 1, maxLength: 1000 },
        limit: { type: 'number', minimum: 1, maximum: 20, default: 5 },
        type: { type: 'string', enum: ['all', 'api', 'guide'], default: 'all' },
      },
      required: ['query'],
    });
    expect(getApi).toMatchObject({
      type: 'object',
      properties: { name: { type: 'string', minLength: 1, maxLength: 100 } },
      required: ['name'],
    });
    expect(listApis).toEqual({
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: [
            'all',
            'core-device-info',
            'device-capabilities',
            'display-screen',
            'system-resources',
            'battery-power',
            'application-metadata',
            'network',
            'carrier-info',
            'audio-accessories',
            'location-services',
            'localization',
            'cpu-architecture',
            'android-platform',
            'ios-platform',
            'installation-distribution',
            'legacy-compatibility',
            'device-integrity',
          ],
          description: 'Filter by API category',
          default: 'all',
        },
        platform: expect.objectContaining({
          enum: ['all', 'ios', 'android', 'both'],
          default: 'all',
        }),
        kind: expect.objectContaining({
          enum: ['all', 'method', 'property'],
          default: 'all',
        }),
      },
    });
  });

  it('runs each tool with its defaults', async () => {
    const client = await start({ buildIndex: () => sampleIndex });

    const search = await call(client, 'search_docs', { query: 'battery level' });
    expect(search.isError).toBe(false);
    expect(search.text).toContain('Found 5 results:');

    const api = await call(client, 'get_api', { name: 'GETBATTERYLEVEL' });
    expect(api.isError).toBe(false);
    expect(api.text).toMatch(/^# getBatteryLevel\n/);

    const list = await call(client, 'list_apis');
    expect(list.isError).toBe(false);
    expect(list.text).toContain('Category: all | Platform: all | Kind: all');
  });

  it.each([
    ['search_docs', { query: '' }, 'Query cannot be empty'],
    ['search_docs', { query: 'battery', limit: 21 }, 'Too big'],
    ['search_docs', undefined, 'expected object, received undefined'],
    ['get_api', { name: '' }, 'API name cannot be empty'],
    ['get_api', undefined, 'expected object, received undefined'],
    ['list_apis', { category: 'nope' }, 'Invalid option'],
  ])('rejects invalid input of %s: %j', async (name, args, message) => {
    const client = await start({ buildIndex: () => sampleIndex });
    const result = await call(client, name, args);
    expect(result.isError).toBe(true);
    expect(result.text).toMatch(/^Invalid input: \[/);
    expect(result.text).toContain(message);
  });

  it('reports an API that does not exist', async () => {
    const client = await start({ buildIndex: () => sampleIndex });
    const result = await call(client, 'get_api', { name: 'getBateryLevel' });
    expect(result.isError).toBe(true);
    expect(result.text).toMatch(/^Error: API 'getBateryLevel' not found\./);
    expect(result.text).toContain('- `getBatteryLevel`');
  });

  it('reports an unknown tool', async () => {
    const client = await start({ buildIndex: () => sampleIndex });
    expect(await call(client, 'nope')).toEqual({
      text: 'Unknown tool: nope. Available tools: search_docs, get_api, list_apis',
      isError: true,
    });
  });

  it('reports an error thrown by a tool', async () => {
    const client = await start({
      buildIndex: () => sampleIndex,
      executeGetApi: () => {
        throw new Error('boom');
      },
    });
    expect(await call(client, 'get_api', { name: 'deviceId' })).toEqual({
      text: 'Error executing tool: boom',
      isError: true,
    });
  });

  it.each(['search_docs', 'nope'])(
    'reports missing documentation before running %s',
    async (name) => {
      const client = await start({
        buildIndex: () => {
          throw new Error('no data');
        },
      });
      expect(await call(client, name)).toEqual({
        text: 'Error: API documentation is missing. Rebuild or reinstall the MCP server package with its bundled data directory.',
        isError: true,
      });
    }
  );
});
