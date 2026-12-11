import test from "node:test";
import assert from "node:assert/strict";
import worker, { buildMoneyMarketData } from "../cloudflare/worker.js";

test("buildMoneyMarketData computes trillions and percentage shares", () => {
  const now = new Date("2026-11-21T12:00:00.000Z");
  const result = buildMoneyMarketData(2.0, {}, now);
  assert.equal(result.updatedAt, "2026-11-21T12:00:00.000Z");
  assert.equal(result.totalTrillions, 132.8);
  assert.deepEqual(result.assets, [
    { name: "Global Fiat (M2)", valueTrillions: 103.9, sharePercent: 78.24, color: "#2563eb" },
    { name: "Gold", valueTrillions: 24.6, sharePercent: 18.52, color: "#eab308" },
    { name: "Silver", valueTrillions: 2.3, sharePercent: 1.73, color: "#94a3b8" },
    { name: "Cryptocurrencies", valueTrillions: 2.0, sharePercent: 1.51, color: "#10b981" },
  ]);
});

test("GET /api/money-market returns live CoinGecko total market cap and falls back to $2.0T on failure", async () => {
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  console.error = () => {};
  try {
    globalThis.fetch = async (url) => {
      assert.equal(url, "https://api.coingecko.com/api/v3/global");
      return new Response(JSON.stringify({
        data: { total_market_cap: { usd: 3100000000000 } },
      }), { status: 200, headers: { "Content-Type": "application/json" } });
    };

    const req = new Request("https://to-invest-dummies.example/api/money-market", {
      headers: { Origin: "https://example.org" },
    });
    const res = await worker.fetch(req, {});
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), "*");
    assert.equal(res.headers.get("Cache-Control"), "public, max-age=3600");
    const body = await res.json();
    assert.equal(body.totalTrillions, 133.9);
    assert.equal(body.assets[3].valueTrillions, 3.1);

    globalThis.fetch = async () => new Response("rate limited", { status: 429 });
    const fallbackRes = await worker.fetch(req, {});
    assert.equal(fallbackRes.status, 200);
    const fallbackBody = await fallbackRes.json();
    assert.equal(fallbackBody.totalTrillions, 132.8);
    assert.equal(fallbackBody.assets[3].valueTrillions, 2.0);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
});

test("allows localhost:4200 and 127.0.0.1:4200 CORS origins on protected routes", async () => {
  for (const origin of ["http://localhost:4200", "http://127.0.0.1:4200"]) {
    const preflight = new Request("https://to-invest-dummies.example/listings", {
      method: "OPTIONS",
      headers: { Origin: origin },
    });
    const res = await worker.fetch(preflight, {});
    assert.equal(res.status, 204);
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), origin);
  }
});

test("GET /listings falls back to Binance spot ticker when CoinMarketCap returns non-200", async () => {
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  console.error = () => {};
  try {
    globalThis.fetch = async (url) => {
      if (String(url).includes("coinmarketcap.com")) {
        return new Response("rate limited", { status: 429 });
      }
      assert.match(String(url), /data-api\.binance\.vision\/api\/v3\/ticker\/price/);
      return new Response(
        JSON.stringify([
          { symbol: "BTCUSDT", price: "95000.12" },
          { symbol: "ETHUSDT", price: "3400.50" },
          { symbol: "XRPUSDT", price: "2.15" },
          { symbol: "SOLUSDT", price: "225.40" },
        ]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

    const req = new Request("https://to-invest-dummies.example/listings", {
      headers: { Origin: "http://localhost:4200" },
    });
    const res = await worker.fetch(req, {
      CMC_RATE_LIMITER: { limit: async () => ({ success: true }) },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.source, "Binance");
    assert.equal(body.data.length, 4);
    assert.equal(body.data[0].symbol, "BTC");
    assert.equal(body.data[0].quote.USD.price, 95000.12);
    assert.ok(body.predictions && body.predictions.assets && body.predictions.assets.BTC);
    assert.ok(body.predictions.assets.BTC.bull5y > body.predictions.assets.BTC.bull1y);
    assert.ok(body.predictions.assets.BTC.bear1y < 95000.12);
    assert.ok(body.predictions.assets.SOL);
    assert.ok(body.predictions.assets.SOL.bull5y > body.predictions.assets.SOL.bull1y);
    assert.ok(body.predictions.assets.SOL.bear1y < 225.4);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
});

test("GET /history serves US stock history for Google, Apple, Microsoft, Amazon, Nvidia, and Coca-Cola", async () => {
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  console.error = () => {};
  try {
    const expectedSymbols = {
      googl: "GOOGL",
      aapl: "AAPL",
      msft: "MSFT",
      amzn: "AMZN",
      nvda: "NVDA",
      ko: "KO",
      nokia: "NOK",
      mstr: "MSTR",
      strc: "STRC",
      shaz: "SHAZ",
    };
    const yesterdayTs = Math.floor((Date.now() - 2 * 86400000) / 1000);
    for (const [asset, yahooSymbol] of Object.entries(expectedSymbols)) {
      globalThis.fetch = async (url) => {
        assert.match(String(url), new RegExp(`finance/chart/${yahooSymbol}\\?range=5y&interval=1d`));
        return new Response(
          JSON.stringify({
            chart: {
              result: [
                {
                  meta: { currency: "USD" },
                  timestamp: [yesterdayTs],
                  indicators: { quote: [{ close: [150], high: [152], low: [148] }] },
                },
              ],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      };

      const req = new Request(`https://to-invest-dummies.example/history?asset=${asset}`, {
        headers: { Origin: "http://localhost:4200" },
      });
      const res = await worker.fetch(req, {
        CMC_RATE_LIMITER: { limit: async () => ({ success: true }) },
      });
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.symbol, yahooSymbol);
      assert.equal(body.currency, "USD");
      assert.equal(body.points.length, 1);
      assert.equal(body.points[0][1], 150);
    }
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
});
