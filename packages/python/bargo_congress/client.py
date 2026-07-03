from __future__ import annotations

import json
from typing import Any, Mapping
from urllib.error import HTTPError
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen


DEFAULT_BASE_URL = "https://www.bargo.ai/free-apis/congress/v1"
DEFAULT_USER_AGENT = "bargo-congress-python/0.1.0 (+https://www.bargo.ai/free-apis/congress)"


class BargoCongressError(Exception):
    def __init__(self, message: str, *, status: int | None = None, body: Any = None) -> None:
        super().__init__(message)
        self.status = status
        self.body = body


class BargoCongressClient:
    def __init__(
        self,
        api_key: str | None = None,
        base_url: str = DEFAULT_BASE_URL,
        timeout: float = 30.0,
        user_agent: str = DEFAULT_USER_AGENT,
    ) -> None:
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.user_agent = user_agent

    def request(self, path: str, params: Mapping[str, Any] | None = None) -> Any:
        url = self._url(path, params or {})
        headers = {"Accept": "application/json", "User-Agent": self.user_agent}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        request = Request(url, headers=headers, method="GET")
        try:
            with urlopen(request, timeout=self.timeout) as response:
                return _read_json(response.read())
        except HTTPError as exc:
            body = _read_json(exc.read())
            if isinstance(body, dict) and body.get("error"):
                message = str(body["error"])
            else:
                message = f"Bargo Congress API request failed with status {exc.code}"
            raise BargoCongressError(message, status=exc.code, body=body) from exc
        except URLError as exc:
            raise BargoCongressError(f"Bargo Congress API request failed: {exc.reason}") from exc

    def health(self) -> dict[str, Any]:
        return self.request("/health")

    def stats(self) -> dict[str, Any]:
        return self.request("/stats")

    def members(self, *, limit: int | None = None) -> dict[str, Any]:
        return self.request("/members", _compact({"limit": limit}))

    def member(self, slug: str, *, limit: int | None = None) -> dict[str, Any]:
        if not slug:
            raise BargoCongressError("slug is required")
        return self.request(f"/members/{slug}", _compact({"limit": limit}))

    def trades(
        self,
        *,
        ticker: str | None = None,
        member: str | None = None,
        chamber: str | None = None,
        type: str | None = None,
        from_date: str | None = None,
        to_date: str | None = None,
        limit: int | None = None,
        page: int | None = None,
    ) -> dict[str, Any]:
        if ticker:
            return self.ticker_trades(ticker, from_date=from_date, to_date=to_date, limit=limit, page=page)
        return self.request(
            "/trades",
            _compact({
                "member": member,
                "chamber": chamber,
                "type": type,
                "from": from_date,
                "to": to_date,
                "limit": limit,
                "page": page,
            }),
        )

    def ticker_trades(
        self,
        ticker: str,
        *,
        from_date: str | None = None,
        to_date: str | None = None,
        limit: int | None = None,
        page: int | None = None,
    ) -> dict[str, Any]:
        if not ticker:
            raise BargoCongressError("ticker is required")
        return self.request(
            f"/trades/{ticker.upper()}",
            _compact({"from": from_date, "to": to_date, "limit": limit, "page": page}),
        )

    get_health = health
    get_stats = stats
    get_members = members
    get_member = member
    get_trades = trades
    get_ticker_trades = ticker_trades

    def _url(self, path: str, params: Mapping[str, Any]) -> str:
        query = urlencode(_compact(params))
        url = f"{self.base_url}{path}"
        return f"{url}?{query}" if query else url


def _compact(params: Mapping[str, Any]) -> dict[str, Any]:
    return {key: value for key, value in params.items() if value is not None and value != ""}


def _read_json(data: bytes) -> Any:
    if not data:
        return None
    text = data.decode("utf-8")
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return text
