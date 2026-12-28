# @nitro-device-info/mcp-server

[English](README.md) | [한국어](README-ko.md)

> This is the prerelease for 2.x, so install it with the `next` tag. If your project is on 1.x, use `@react-native-nitro-device-info/mcp-server`.

With this MCP (Model Context Protocol) server, AI tools such as Claude, Cursor, and Copilot can look up the docs and API details of [Nitro Device Info 2.x](https://github.com/l2hyunwoo/react-native-nitro-device-info/tree/v2) while they work in your project.

You need Node.js 20.0.0 or higher, npm 10.0.0 or higher, and an AI tool that supports MCP.

## Quick Setup (Recommended)

Run `init` in your React Native project. It sets up Cursor and Claude Code.

If `init` cannot read a file that you already have as JSON, for example because of a comment or a trailing comma, it does not change the file. It prints the entry instead, and you add it by hand.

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

There is nothing to install. npx runs the version that the `next` tag points to. Configure your AI tool to run:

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

Open the configuration file, or create it if it does not exist:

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

### Device Attestation

The server does not index the attestation APIs. They are in a separate package, [`@nitro-device-integrity/react-native`](https://github.com/l2hyunwoo/react-native-nitro-device-integrity/tree/v2).

## Which docs the server uses

The server searches the docs inside the package, so it needs neither the website nor the source repository. If an answer does not match your code, trust the TypeScript types of the library version you installed.

- `get_api` returns the signatures of the package root. For `/compat`, use the migration guide.
- You can search in Korean, but the words must match the text of the Korean pages. The server does not translate your question.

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

## Development

The build copies the API spec, the website docs, and the library README into `data/`. After you change them, build the package again. Users get the change with the next release of this package.

### Run from Source

```bash
git clone --branch v2 https://github.com/l2hyunwoo/react-native-nitro-device-info.git
cd react-native-nitro-device-info
yarn install
yarn workspace @nitro-device-info/mcp-server build
yarn workspace @nitro-device-info/mcp-server start
```

### Run Tests

```bash
yarn workspace @nitro-device-info/mcp-server test
```

## License

MIT
