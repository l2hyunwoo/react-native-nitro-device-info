import * as path from 'path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { version } from '../../package.json';

describe('built server over stdio', () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.resolve(__dirname, '../../dist/index.js')],
    stderr: 'ignore',
  });
  const client = new Client({ name: 'test', version: '0.0.0' });

  afterAll(() => client.close());

  it('connects, runs a tool, and closes without other output on stdout', async () => {
    // The client reports every stdout line that is not a protocol message here.
    const onerror = jest.fn();
    client.onerror = onerror;
    const onclose = jest.fn();
    client.onclose = onclose;

    await client.connect(transport);
    expect(client.getServerVersion()?.version).toBe(version);

    const result = await client.callTool({
      name: 'get_api',
      arguments: { name: 'getBatteryLevel' },
    });
    expect(result.isError).toBe(false);
    expect(result.content).toEqual([
      { type: 'text', text: expect.stringMatching(/^# getBatteryLevel\n/) },
    ]);

    await client.close();
    expect(onclose).toHaveBeenCalledTimes(1);
    expect(onerror).not.toHaveBeenCalled();
  });
});
