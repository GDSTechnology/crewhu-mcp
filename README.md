# Crewhu MCP Server

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)

A Model Context Protocol (MCP) server for Crewhu — customer feedback, employee engagement, and gamification platform. Enables AI assistants to manage surveys, badges, prizes, and user engagement data.

This is a [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server that connects Claude (or any MCP-compatible AI) to your Crewhu environment.

> **GDS Technology fork.** Forked from [WYRE-AI/crewhu-mcp](https://github.com/WYRE-AI/crewhu-mcp) and built into our own image, `ghcr.io/gdstechnology/crewhu-mcp`. The Crewhu client library is vendored in `packages/node-crewhu`, so builds need only the public npm registry. See [CHANGELOG.GDS.md](CHANGELOG.GDS.md) for every divergence from upstream.

## Installation

```bash
npm install @wyre-ai/crewhu-mcp
```

## Configuration

Set the following environment variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `CREWHU_API_TOKEN` | Yes | Your Crewhu API token |
| `MCP_TRANSPORT` | No | Transport mode: stdio (default) or http |
| `AUTH_MODE` | No | `env` (read `CREWHU_API_TOKEN`) or `gateway` (per-request `X-Crewhu-Api-Token` header). The image defaults to `gateway`; GDS kvm1 sets `env`. |
| `CONDUIT_S2S_SECRET` | No | When set, every `/mcp` request must carry a valid `X-Gateway-S2S` signature. When unset, nothing is enforced and one warning is logged at startup. |

### Service-to-service auth (GDS)

S2S enforcement is conditional:

- **`CONDUIT_S2S_SECRET` set:** `X-Gateway-S2S` is enforced exactly as upstream does (401 without a valid signature).
- **`CONDUIT_S2S_SECRET` unset:** no enforcement, and a warning at startup. This is how GDS runs it on kvm1, because its callers (n8n and the OpenAI tunnel-client) cannot sign requests. There it runs with `AUTH_MODE=env`, binds `0.0.0.0` inside the container, and the port is published on the host's `127.0.0.1` only. Never publish the port beyond localhost without the secret.

## Usage

### Running with Claude Desktop

Add to your Claude Desktop `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "crewhu-mcp": {
      "command": "npx",
      "args": ["@wyre-ai/crewhu-mcp"],
      "env": {
        "CREWHU_API_TOKEN": "your-crewhu-api-token"
      }
    }
  }
}
```

### Running with Claude Code (CLI)

```bash
claude mcp add crewhu-mcp \
  -e CREWHU_API_TOKEN=your-value \
  -- npx -y @wyre-ai/crewhu-mcp
```

### Docker

GDS images are built with `scripts/build-image.sh` (linux/amd64, tagged `:<version>` and `:<short-sha>`, refuses a dirty tree):

```bash
scripts/build-image.sh            # ghcr.io/gdstechnology/crewhu-mcp:<version>
```

Plain build:

```bash
docker build -t crewhu-mcp .
docker run \
  -e CREWHU_API_TOKEN=your-value \
  -p 8080:8080 crewhu-mcp
```

## Available Domains

### Badges
Manage and award employee badges

### Prizes
Manage prize catalog and redemptions

### Surveys
Create and manage customer satisfaction surveys

### Users
User management and engagement data


## Development

```bash
# Clone the repository
git clone https://github.com/GDSTechnology/crewhu-mcp.git
cd crewhu-mcp

# Install dependencies (public registry only; the Crewhu client is a workspace package)
npm ci

# Build
npm run build

# Run tests
npm test
```

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) if present, or open an issue to discuss changes.

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) for details.
