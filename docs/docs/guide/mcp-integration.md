# MCP Server for AI Integration

With the MCP server, AI coding assistants such as Claude, Cursor, and Copilot can look up the @nitro-device-info docs while they work in your project.

> **Status:** the 2.x MCP server (`@nitro-device-info/mcp-server`) is a prerelease, so install it with the `next` tag. If your project is on 1.x, keep using `@react-native-nitro-device-info/mcp-server`.

## What is MCP?

[MCP (Model Context Protocol)](https://modelcontextprotocol.io/) is an open protocol by Anthropic that lets AI tools use external data and tools.

## Requirements

- Node.js 20.0.0 or higher
- npm 10.0.0 or higher
- An AI tool that supports MCP (Claude Desktop, Cursor, etc.)

## Quick Setup (Recommended)

Run `init` in your React Native project. It sets up Cursor and Claude Code.

If `init` cannot read a file that you already have as JSON, for example because of a comment or a trailing comma, it does not change the file. It prints the entry instead, and you add it by hand. Versions before 2.0.0-next.9 replace the whole file in this case, so check the version if you installed the server before.

```bash
cd your-react-native-project
npx @nitro-device-info/mcp-server@next init
```

This creates two files. If a file already exists and is valid JSON, `init` adds the server to it:

- `.cursor/mcp.json`: Cursor
- `.mcp.json`: Claude Code

Restart your editor, then [check that the server works](#verification).

## Manual Installation

The quick setup runs the server with npx. You can also run it yourself.

### Using npx

There is nothing to install. Configure your AI tool to run:

```bash
npx @nitro-device-info/mcp-server@next
```

### Global Installation

```bash
npm install -g @nitro-device-info/mcp-server@next
```

Then run:

```bash
nitro-device-info-mcp
```

## Manual Configuration

### Claude Desktop

Open the configuration file:

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Add the server:

```json
{
  "mcpServers": {
    "nitro-device-info": {
      "command": "npx",
      "args": ["@nitro-device-info/mcp-server@next"]
    }
  }
}
```

Save the file, quit Claude Desktop completely (Cmd+Q on macOS), and open it again.

### Cursor IDE

Create `.cursor/mcp.json` in your project root:

```json
{
  "mcpServers": {
    "nitro-device-info": {
      "command": "npx",
      "args": ["@nitro-device-info/mcp-server@next"]
    }
  }
}
```

### Other MCP Clients

For any other client that supports the stdio transport:

```json
{
  "command": "npx",
  "args": ["@nitro-device-info/mcp-server@next"],
  "transport": "stdio"
}
```

## Verification

1. Ask your AI tool: "What tools does the nitro-device-info MCP server provide?"
2. The answer should mention `search_docs`, `get_api`, and `list_apis`.

## Available Tools

| Tool | Purpose | Example question |
|------|---------|---------------|
| `search_docs` | Search the docs in natural language | "how to get device model" |
| `get_api` | Show the details of one API | "show me getBatteryLevel" |
| `list_apis` | List APIs by category, platform, or type | "list all network APIs" |

## Usage Examples

### Basic API Questions

> "How do I get the device's battery level?"

The AI looks up the API in the MCP server and can answer with code like this:

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

// Get battery level (0.0 to 1.0)
const batteryLevel = DeviceInfoModule.getBatteryLevel();
console.log(batteryLevel === undefined
  ? 'Battery: unavailable'
  : `Battery: ${Math.round(batteryLevel * 100)}%`);
```

### API Discovery

> "What APIs are available for network information?"

### Platform-Specific Questions

> "Why does getIpAddress return undefined on iOS?"

### Code Generation

> "Generate code to display all device info on a screen"

## Get answers that match your version {#check-the-documentation-version-and-entry-point}

The server answers from the docs that came with it, not from this website. Use a server release that describes the library version in your app. If an answer does not match your code, trust the TypeScript types of the version you installed.

When you ask for a code change, tell the AI:

- The installed library version and your target platforms
- Whether you import from the package root or from `/compat`
- Whether the app is an Expo development build, bare React Native, or web/SSR
- What to do when a value is missing or a Promise rejects

`get_api` gives the exact signature. `search_docs` finds setup steps and platform differences, but a result can contain only part of a page.

The website also has [llms.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/llms.txt) and [llms-full.txt](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/llms-full.txt). They match the docs on the website, not the version in your app.

## Troubleshooting

### Server Not Loading

1. Check that Node.js is v20.0.0 or higher:
   ```bash
   node --version
   ```

2. Check that npx works:
   ```bash
   npx --version
   ```

3. Run the server directly:
   ```bash
   npx @nitro-device-info/mcp-server@next --help
   ```

4. Read the Claude Desktop logs (macOS):
   ```bash
   tail -f ~/Library/Logs/Claude/mcp*.log
   ```

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| "command not found" | Node.js is not in PATH | Reinstall Node.js or add it to PATH |
| "npm ERR! 404" | npm cannot find the package | Check the package name and your npm registry setting |
| JSON parse error | The configuration file has a syntax error | Check for trailing commas and missing quotes |
| Server timeout | The network or registry is slow | Install the server globally, so that it does not have to be downloaded |
