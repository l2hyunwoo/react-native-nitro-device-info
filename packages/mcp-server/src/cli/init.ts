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

/** A config file that init must not change, because it could lose the user's settings. */
class ConfigError extends Error {}

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The config in the file, or `{}` when the file does not exist or is empty. */
function readConfig(filePath: string): JsonObject {
  if (!fs.existsSync(filePath)) return {};

  let config: unknown;
  try {
    const content = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
    if (content.trim() === '') return {};
    config = JSON.parse(content);
  } catch (error) {
    throw new ConfigError(
      `it could not be read as JSON (${(error as Error).message}). Comments and trailing commas are not supported.`
    );
  }
  if (!isObject(config)) {
    throw new ConfigError('it does not contain a JSON object.');
  }
  if (config.mcpServers !== undefined && !isObject(config.mcpServers)) {
    throw new ConfigError('"mcpServers" is not a JSON object.');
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
      if (!(error instanceof ConfigError)) throw error;
      failed = true;
      console.error(`✗ ${file} was not changed: ${error.message}`);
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
