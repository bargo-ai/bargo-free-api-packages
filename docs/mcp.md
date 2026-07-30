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

Get a free key from the [Bargo API dashboard](https://www.bargo.ai/free-apis/dash)
and review the [full REST and MCP documentation](https://www.bargo.ai/free-apis/congress).
