FROM node:22-alpine

ARG MCP_REMOTE_VERSION=0.1.38

LABEL org.opencontainers.image.title="Bargo Congress Trades MCP bridge"
LABEL org.opencontainers.image.description="Stdio bridge for the hosted Bargo Congress Trades MCP server"
LABEL org.opencontainers.image.url="https://www.bargo.ai/free-apis/congress"
LABEL org.opencontainers.image.source="https://github.com/bargo-ai/bargo-free-api-packages"
LABEL org.opencontainers.image.licenses="MIT"

RUN npm install --global "mcp-remote@${MCP_REMOTE_VERSION}" \
    && npm cache clean --force

COPY entrypoint.sh /usr/local/bin/bargo-congress-mcp
RUN chmod 0755 /usr/local/bin/bargo-congress-mcp

ENV BARGO_MCP_URL="https://www.bargo.ai/free-apis/congress/mcp"

ENTRYPOINT ["/usr/local/bin/bargo-congress-mcp"]
