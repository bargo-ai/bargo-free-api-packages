# Congress Trades MCP server

Bargo hosts a focused Streamable HTTP MCP server at:

```text
https://www.bargo.ai/free-apis/congress/mcp
```

Configure an MCP client with a free Bargo API key:

```json
{
  "mcpServers": {
    "bargo-congress": {
      "type": "http",
      "url": "https://www.bargo.ai/free-apis/congress/mcp",
      "headers": {
        "X-Api-Key": "YOUR_KEY"
      }
    }
  }
}
```

The server exposes three tools:

- `get_congress_trades`
- `get_congress_member`
- `get_congress_stats`

## Local stdio server

This repository also includes a dependency-free local MCP server. From the
repository root, run:

```bash
node mcp-server/index.mjs
```

Configure a stdio MCP client with the absolute path to the script:

```json
{
  "mcpServers": {
    "bargo-congress": {
      "command": "node",
      "args": ["/absolute/path/to/bargo-free-api-packages/mcp-server/index.mjs"],
      "env": {
        "BARGO_API_KEY": "YOUR_KEY"
      }
    }
  }
}
```

`BARGO_API_KEY` is optional; keyless access works with a lower quota. The local
server calls Bargo's public Congress Trades REST API directly and exposes the
same three read-only tools as the hosted endpoint.

Get a free key from the [Bargo API dashboard](https://www.bargo.ai/free-apis/dash)
and review the [full REST and MCP documentation](https://www.bargo.ai/free-apis/congress).
