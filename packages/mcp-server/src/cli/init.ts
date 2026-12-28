/**
 * CLI init command - generates MCP configuration files
 *
 * Supports:
 * - .cursor/mcp.json for Cursor IDE
 * - .mcp.json for Claude Code (project-level)
 */

import * as fs from 'fs';
import * as path from 'path';

type JsonObject = Record<string, unknown>;

const MCP_SERVER_CONFIG = {
  command: 'npx',
  args: ['@nitro-device-info/mcp-server@next'],
};

const SERVER_NAME = 'nitro-device-info';

const CONFIG_FILES = [path.join('.cursor', 'mcp.json'), '.mcp.json'];

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * The config in the file, or `{}` when the file does not exist or is empty.
 * Throws for anything else, because writing a new file would lose the user's settings.
 */
function readConfig(filePath: string): JsonObject {
  if (!fs.existsSync(filePath)) return {};

  const content = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  if (content.trim() === '') return {};
  let config: unknown;
  try {
    config = JSON.parse(content);
  } catch (error) {
    throw new Error(
      `it is not valid JSON (${(error as Error).message}). Comments and trailing commas are not supported.`
    );
  }
  if (!isObject(config)) {
    throw new Error('it does not contain a JSON object.');
  }
  if (config.mcpServers !== undefined && !isObject(config.mcpServers)) {
    throw new Error('"mcpServers" is not a JSON object.');
  }
  return config;
}

/** Adds the server and returns whether the file changed. */
function addServer(filePath: string): boolean {
  const config = readConfig(filePath);
  const servers = (config.mcpServers ?? {}) as JsonObject;
  if (servers[SERVER_NAME]) return false;

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const merged = {
    ...config,
    mcpServers: { ...servers, [SERVER_NAME]: MCP_SERVER_CONFIG },
  };
  fs.writeFileSync(filePath, JSON.stringify(merged, null, 2) + '\n');
  return true;
}

export async function runInit(): Promise<void> {
  const projectRoot = process.cwd();

  console.log('Initializing MCP configuration for @nitro-device-info/react-native and @nitro-device-info/nitro-ui...\n');

  let failed = false;
  for (const file of CONFIG_FILES) {
    try {
      const added = addServer(path.join(projectRoot, file));
      console.log(added ? `✓ Created ${file}` : `• ${file} (already configured)`);
    } catch (error) {
      failed = true;
      console.error(`✗ Could not update ${file}: ${(error as Error).message}`);
    }
  }

  if (failed) {
    const entry = JSON.stringify({ [SERVER_NAME]: MCP_SERVER_CONFIG }, null, 2);
    console.error(
      '\nFix the file and run this command again, or add this entry to "mcpServers" yourself:\n'
    );
    console.error(entry.split('\n').slice(1, -1).join('\n'));
    process.exitCode = 1;
    return;
  }

  console.log('\nMCP configuration complete!\n');
  console.log('Next steps:');
  console.log('  • Cursor IDE: Restart Cursor to load the MCP server');
  console.log(
    '  • Claude Code: The MCP server will be available in your project'
  );
  console.log('\nYou can now ask AI assistants about @nitro-device-info/react-native and @nitro-device-info/nitro-ui:');
  console.log('  "How do I get the device\'s battery level?"');
  console.log('  "What network APIs are available?"');
}
