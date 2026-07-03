import json
import unittest
from unittest.mock import patch

from bargo_congress import BargoCongressClient, BargoCongressError


class FakeResponse:
    def __init__(self, payload):
        self.payload = json.dumps(payload).encode("utf-8")

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        return False

    def read(self):
        return self.payload


class ClientTests(unittest.TestCase):
    def test_ticker_trades_builds_url_and_auth_header(self):
        calls = []

        def fake_urlopen(request, timeout):
            calls.append((request, timeout))
            return FakeResponse({"trades": [], "page": 0, "limit": 2, "count": 0})

        client = BargoCongressClient(api_key="test-key", timeout=12)
        with patch("bargo_congress.client.urlopen", fake_urlopen):
            client.ticker_trades("nvda", limit=2, page=1, from_date="2026-01-01", to_date="2026-06-30")

        request, timeout = calls[0]
        self.assertEqual(timeout, 12)
        self.assertEqual(
            request.full_url,
            "https://www.bargo.ai/free-apis/congress/v1/trades/NVDA?from=2026-01-01&to=2026-06-30&limit=2&page=1",
        )
        self.assertEqual(request.headers["Authorization"], "Bearer test-key")
        self.assertEqual(request.headers["Accept"], "application/json")
        self.assertEqual(request.headers["User-agent"], "bargo-congress-python/0.1.0 (+https://www.bargo.ai/free-apis/congress)")

    def test_global_trades_builds_query(self):
        urls = []

        def fake_urlopen(request, timeout):
            urls.append(request.full_url)
            return FakeResponse({"trades": [], "page": 0, "limit": 10, "count": 0})

        client = BargoCongressClient()
        with patch("bargo_congress.client.urlopen", fake_urlopen):
            client.trades(member="sheldon-whitehouse", chamber="senate", limit=10)

        self.assertEqual(
            urls[0],
            "https://www.bargo.ai/free-apis/congress/v1/trades?member=sheldon-whitehouse&chamber=senate&limit=10",
        )

    def test_members_and_member_endpoints(self):
        urls = []

        def fake_urlopen(request, timeout):
            urls.append(request.full_url)
            return FakeResponse({"ok": True})

        client = BargoCongressClient()
        with patch("bargo_congress.client.urlopen", fake_urlopen):
            client.members(limit=5)
            client.member("sheldon-whitehouse", limit=3)

        self.assertEqual(
            urls,
            [
                "https://www.bargo.ai/free-apis/congress/v1/members?limit=5",
                "https://www.bargo.ai/free-apis/congress/v1/members/sheldon-whitehouse?limit=3",
            ],
        )

    def test_required_values(self):
        client = BargoCongressClient()
        with self.assertRaisesRegex(BargoCongressError, "ticker is required"):
            client.ticker_trades("")
        with self.assertRaisesRegex(BargoCongressError, "slug is required"):
            client.member("")


if __name__ == "__main__":
    unittest.main()
