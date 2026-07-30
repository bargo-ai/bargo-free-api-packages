# Python client

Install the official package from PyPI:

```bash
pip install bargo-congress
```

```python
from bargo_congress import BargoCongressClient

client = BargoCongressClient(api_key="YOUR_KEY")

result = client.list_trades(ticker="NVDA", limit=10)
for trade in result["trades"]:
    print(trade["member"], trade["type"], trade["ticker"])
```

The package page is
[`bargo-congress`](https://pypi.org/project/bargo-congress/), and the canonical
endpoint documentation is on
[bargo.ai](https://www.bargo.ai/free-apis/congress).

Never commit an API key. Pass it through your application environment or
secret manager.
