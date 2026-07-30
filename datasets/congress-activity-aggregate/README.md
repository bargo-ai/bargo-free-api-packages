# U.S. Congress stock-trading activity aggregates

This dataset contains non-reconstructive aggregate statistics derived from the
[Bargo Congress Trades API](https://www.bargo.ai/free-apis/congress). It does
not redistribute individual transaction records, member-level histories,
filing rows, prices, or disclosed value ranges.

## Files

- `weekly_activity.csv` groups the latest 100 visible disclosures by week,
  chamber, and transaction type.
- `most_traded_tickers_90d.csv` contains the API's aggregate 90-day most-traded
  ticker statistics.

Each generated file includes its generation timestamp and source-window
metadata. The latest-100 feed is a bounded sample, not a complete historical
dataset. STOCK Act filings can lag transactions by up to approximately 45 days.

## Provenance and terms

Bargo compiles official U.S. House Clerk and Senate eFD Periodic Transaction
Reports. These derivative aggregates may be shared with visible attribution to
[Bargo](https://www.bargo.ai). Raw API records are not included and must not be
redistributed. See the [Bargo Free API terms](https://www.bargo.ai/free-apis/terms).

The associated provenance record is available on
[Zenodo](https://zenodo.org/records/21574840) with DOI
[`10.5281/zenodo.21574840`](https://doi.org/10.5281/zenodo.21574840).

Informational only; not investment advice.
