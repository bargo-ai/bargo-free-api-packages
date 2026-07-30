# Bargo Congress Trades MCP bridge image

This image bridges stdio-only MCP clients to Bargo's hosted Streamable HTTP
Congress Trades MCP server. It packages the maintained `mcp-remote` bridge and
does not bundle or redistribute Congress transaction records.

Get a free API key from the
[Bargo API dashboard](https://www.bargo.ai/free-apis/dash), then run:

```bash
docker run --rm -i \
  -e BARGO_API_KEY="YOUR_KEY" \
  bargoai/congress-trades-mcp:latest
```

The container communicates over stdin/stdout, so keep `-i` enabled when an MCP
client launches it. It connects only to:

```text
https://www.bargo.ai/free-apis/congress/mcp
```

Available tools are `get_congress_trades`, `get_congress_member`, and
`get_congress_stats`. See the
[canonical REST and MCP documentation](https://www.bargo.ai/free-apis/congress)
for schemas, current limits, attribution, and terms.

No key is embedded in the image. Supply `BARGO_API_KEY` at runtime through your
container secret mechanism.
