import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const API_ROOT = "https://www.bargo.ai/free-apis/congress/v1";
const OUTPUT_DIR = dirname(fileURLToPath(import.meta.url));

const [tradesResponse, statsResponse] = await Promise.all([
  fetch(`${API_ROOT}/trades?limit=100`),
  fetch(`${API_ROOT}/stats`),
]);

if (!tradesResponse.ok) {
  throw new Error(`Trades request failed with HTTP ${tradesResponse.status}`);
}
if (!statsResponse.ok) {
  throw new Error(`Stats request failed with HTTP ${statsResponse.status}`);
}

const tradesPayload = await tradesResponse.json();
const statsPayload = await statsResponse.json();
const trades = Array.isArray(tradesPayload.trades) ? tradesPayload.trades : [];

if (trades.length === 0) {
  throw new Error("The API returned no trades to aggregate");
}

const generatedAt = new Date().toISOString();
const disclosureDates = trades
  .map((trade) => trade.disclosure_date)
  .filter(Boolean)
  .sort();
const windowStart = disclosureDates[0] ?? "";
const windowEnd = disclosureDates.at(-1) ?? "";
const weekly = new Map();

for (const trade of trades) {
  if (!trade.disclosure_date) continue;
  const weekStart = mondayUtc(trade.disclosure_date);
  const chamber = normalizeGroup(trade.chamber, "unknown");
  const transactionType = normalizeGroup(trade.type, "other");
  const key = `${weekStart}\u0000${chamber}\u0000${transactionType}`;
  weekly.set(key, (weekly.get(key) ?? 0) + 1);
}

const weeklyRows = [...weekly.entries()]
  .map(([key, tradeCount]) => {
    const [weekStart, chamber, transactionType] = key.split("\u0000");
    return {
      week_start: weekStart,
      chamber,
      transaction_type: transactionType,
      trade_count: tradeCount,
      sample_size: trades.length,
      source_window_start: windowStart,
      source_window_end: windowEnd,
      generated_at: generatedAt,
    };
  })
  .sort((a, b) =>
    a.week_start.localeCompare(b.week_start) ||
    a.chamber.localeCompare(b.chamber) ||
    a.transaction_type.localeCompare(b.transaction_type),
  );

const tickerRows = (statsPayload.most_traded_90d ?? []).map((row) => ({
  ticker: row.ticker,
  trades: row.trades,
  buys: row.buys,
  sells: row.sells,
  members: row.members,
  window_days: 90,
  latest_transaction: statsPayload.latest_transaction,
  latest_disclosure: statsPayload.latest_disclosure,
  generated_at: generatedAt,
}));

await mkdir(OUTPUT_DIR, { recursive: true });
await Promise.all([
  writeFile(
    join(OUTPUT_DIR, "weekly_activity.csv"),
    toCsv(weeklyRows),
    "utf8",
  ),
  writeFile(
    join(OUTPUT_DIR, "most_traded_tickers_90d.csv"),
    toCsv(tickerRows),
    "utf8",
  ),
]);

console.log(
  `Wrote ${weeklyRows.length} weekly aggregates and ${tickerRows.length} ticker aggregates from ${trades.length} sampled records.`,
);

function mondayUtc(dateString) {
  const date = new Date(`${dateString}T00:00:00Z`);
  const day = date.getUTCDay();
  const daysSinceMonday = day === 0 ? 6 : day - 1;
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);
  return date.toISOString().slice(0, 10);
}

function normalizeGroup(value, fallback) {
  const normalized = String(value ?? "").trim().toLowerCase();
  return normalized || fallback;
}

function toCsv(rows) {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((header) => csvCell(row[header])).join(","));
  }
  return `${lines.join("\n")}\n`;
}

function csvCell(value) {
  const text = value == null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
