from bargo_congress import BargoCongressClient


client = BargoCongressClient()
data = client.ticker_trades("NVDA", limit=2)
print(data)

