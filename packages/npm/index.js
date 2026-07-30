/* @ts-self-types="./index.d.ts" */

const DEFAULT_BASE_URL = "https://www.bargo.ai/free-apis/congress/v1";

export class BargoCongressError extends Error {
  constructor(message, { status, response, body } = {}) {
    super(message);
    this.name = "BargoCongressError";
    this.status = status;
    this.response = response;
    this.body = body;
  }
}

export class BargoCongressClient {
  constructor(options = {}) {
    this.baseUrl = normalizeBaseUrl(options.baseUrl || DEFAULT_BASE_URL);
    this.apiKey = options.apiKey || null;
    this.fetchImpl = options.fetch || globalThis.fetch;
    if (!this.fetchImpl) {
      throw new BargoCongressError("No fetch implementation found. Use Node 18+ or pass { fetch }.");
    }
  }

  async request(path, params = {}) {
    const url = new URL(`${this.baseUrl}${path}`);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }

    const headers = { Accept: "application/json" };
    if (this.apiKey) headers.Authorization = `Bearer ${this.apiKey}`;

    const response = await this.fetchImpl(url, { headers });
    const body = await parseJsonOrText(response);
    if (!response.ok) {
      const message = body && typeof body === "object" && "error" in body
        ? body.error
        : `Bargo Congress API request failed with status ${response.status}`;
      throw new BargoCongressError(message, { status: response.status, response, body });
    }
    return body;
  }

  health() {
    return this.request("/health");
  }

  stats() {
    return this.request("/stats");
  }

  members(options = {}) {
    return this.request("/members", pick(options, ["limit"]));
  }

  member(slug, options = {}) {
    requireValue(slug, "slug");
    return this.request(`/members/${encodeURIComponent(slug)}`, pick(options, ["limit"]));
  }

  trades(options = {}) {
    const { ticker, ...rest } = options;
    if (ticker) return this.tickerTrades(ticker, rest);
    return this.request("/trades", pick(rest, ["limit", "page", "member", "chamber", "type", "from", "to"]));
  }

  tickerTrades(ticker, options = {}) {
    requireValue(ticker, "ticker");
    return this.request(`/trades/${encodeURIComponent(String(ticker).toUpperCase())}`, pick(options, ["limit", "page", "from", "to"]));
  }

  getTrades(options = {}) {
    return this.trades(options);
  }

  getTickerTrades(ticker, options = {}) {
    return this.tickerTrades(ticker, options);
  }

  getMembers(options = {}) {
    return this.members(options);
  }

  getMember(slug, options = {}) {
    return this.member(slug, options);
  }

  getStats() {
    return this.stats();
  }

  getHealth() {
    return this.health();
  }
}

export function createClient(options = {}) {
  return new BargoCongressClient(options);
}

function normalizeBaseUrl(baseUrl) {
  return String(baseUrl).replace(/\/+$/, "");
}

function requireValue(value, name) {
  if (value === undefined || value === null || value === "") {
    throw new BargoCongressError(`${name} is required`);
  }
}

function pick(source, keys) {
  const out = {};
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null && source[key] !== "") out[key] = source[key];
  }
  return out;
}

async function parseJsonOrText(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export default BargoCongressClient;
