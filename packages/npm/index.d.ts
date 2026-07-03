export interface BargoCongressClientOptions {
  apiKey?: string;
  baseUrl?: string;
  fetch?: typeof fetch;
}

export interface Trade {
  member: string;
  member_slug: string;
  chamber: "house" | "senate" | string;
  state: string | null;
  ticker: string;
  asset: string;
  type: string;
  amount_low: number | null;
  amount_high: number | null;
  amount_range: string | null;
  transaction_date: string | null;
  disclosure_date: string | null;
  est_price: number | null;
  recent_price: number | null;
  recent_price_date: string | null;
  perf_pct: number | null;
  realized_return_pct: number | null;
  outcome: string | null;
  filing_portal: string | null;
}

export interface TradesResponse {
  trades: Trade[];
  page: number;
  limit: number;
  count: number;
}

export interface TradesOptions {
  ticker?: string;
  member?: string;
  chamber?: string;
  type?: string;
  from?: string;
  to?: string;
  limit?: number;
  page?: number;
}

export interface TickerTradesOptions {
  from?: string;
  to?: string;
  limit?: number;
  page?: number;
}

export interface MembersOptions {
  limit?: number;
}

export interface MemberOptions {
  limit?: number;
}

export interface MemberSummary {
  member: string;
  member_slug: string;
  chamber: string;
  state: string | null;
  trade_count: number;
  buy_count?: number;
  sell_count?: number;
  last_trade_date?: string | null;
}

export interface MembersResponse {
  members: MemberSummary[];
}

export type JsonObject = Record<string, unknown>;

export class BargoCongressError extends Error {
  status?: number;
  response?: Response;
  body?: unknown;
  constructor(message: string, options?: { status?: number; response?: Response; body?: unknown });
}

export class BargoCongressClient {
  constructor(options?: BargoCongressClientOptions);
  request(path: string, params?: Record<string, string | number | boolean | null | undefined>): Promise<unknown>;
  health(): Promise<JsonObject>;
  stats(): Promise<JsonObject>;
  members(options?: MembersOptions): Promise<MembersResponse>;
  member(slug: string, options?: MemberOptions): Promise<JsonObject>;
  trades(options?: TradesOptions): Promise<TradesResponse>;
  tickerTrades(ticker: string, options?: TickerTradesOptions): Promise<TradesResponse>;
  getTrades(options?: TradesOptions): Promise<TradesResponse>;
  getTickerTrades(ticker: string, options?: TickerTradesOptions): Promise<TradesResponse>;
  getMembers(options?: MembersOptions): Promise<MembersResponse>;
  getMember(slug: string, options?: MemberOptions): Promise<JsonObject>;
  getStats(): Promise<JsonObject>;
  getHealth(): Promise<JsonObject>;
}

export function createClient(options?: BargoCongressClientOptions): BargoCongressClient;
export default BargoCongressClient;

