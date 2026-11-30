import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
  ASSETS,
  PORTFOLIO_COOKIE_KEY,
  assetIconText,
  build3dPieSvg,
  buildMoneyMarketPayload,
  calculateIndicators,
  fetchPortfolioPrices,
  parseMoneywebGraph,
  parsePortfolioCsv,
  parseStooqCsv,
  parseYahooChart,
  percentClass,
  percentBelowHigh,
  currentPriceClass,
  ma200ValueClass,
  readPortfolioCookie,
  sentiment,
  serializePortfolioCsv,
  summarizePortfolio,
  writePortfolioCookie,
} = require("../app.js");

test("includes BTC, ETH, XRP, S&P 500, Nasdaq 100, and Coronation Top 20 in ASSETS", () => {
  assert.deepEqual(
    ASSETS.map((a) => a.key),
    ["BTC", "ETH", "XRP", "SP500", "NASDAQ100", "CORONATION"],
  );
  const xrp = ASSETS.find((a) => a.key === "XRP");
  assert.deepEqual(xrp, {
    key: "XRP",
    name: "XRP",
    type: "crypto",
    symbol: "XRPUSDT",
    currency: "USD",
    url: "https://xrpl.org",
    slug: "xrp",
  });
  assert.equal(assetIconText("XRP"), "XRP");
  assert.equal(assetIconText("NASDAQ100"), "N100");
  assert.equal(assetIconText("CORONATION"), "C20");
  assert.equal(assetIconText("SP500"), "S&P");
});

test("calculates five-year candle extremes and the completed 200-day cycle", () => {
  const points = Array.from({ length: 220 }, (_, index) => [
    Date.UTC(2025, 0, index + 1),
    index < 219 ? 100 + index : 50,
    index < 219 ? 101 + index : 51,
    index === 219 ? 49 : index === 0 ? 90 : 99 + index,
  ]);
  const result = calculateIndicators(points);
  assert.equal(result.current, 50);
  assert.equal(result.high, 319);
  assert.equal(result.low, 49);
  assert.equal(result.ma200, 218.155);
  assert.equal(result.cycle, "Bear");
});

test("calculates percentage below five-year high", () => {
  assert.equal(percentBelowHigh(80, 100), 20);
  assert.equal(percentBelowHigh(105, 100), 0);
  assert.equal(percentBelowHigh(null, 100), null);
});

test("colors the percentage below the five-year high by the specified bands", () => {
  assert.equal(percentClass(10), "percent-warning");
  assert.equal(percentClass(10.01), "");
  assert.equal(percentClass(40), "");
  assert.equal(percentClass(40.01), "percent-good");
  assert.equal(percentClass(41), "percent-good");
  assert.equal(percentClass(null), "");
});

test("colors only a current price below MA 200 Dy green", () => {
  assert.equal(currentPriceClass(95, 100), "positive");
  assert.equal(currentPriceClass(100, 100), "");
  assert.equal(currentPriceClass(105, 100), "");
  assert.equal(currentPriceClass(null, 100), "");
});

test("colors only an MA 200 Dy value above the current price green", () => {
  assert.equal(ma200ValueClass(95, 100), "positive");
  assert.equal(ma200ValueClass(100, 100), "");
  assert.equal(ma200ValueClass(105, 100), "");
  assert.equal(ma200ValueClass(95, null), "");
});

test("classifies RSI bands and validates malformed market history", () => {
  assert.equal(sentiment(29).text, "Oversold");
  assert.equal(sentiment(30).text, "Neutral");
  assert.equal(sentiment(70).text, "Neutral");
  assert.equal(sentiment(71).text, "Overbought");
  assert.equal(sentiment(undefined).text, "n/a");
  assert.equal(sentiment(null).text, "n/a");
  assert.throws(() => calculateIndicators([[1, 0]]), /Invalid price history/);
  assert.throws(() => calculateIndicators([[86400000, 1], [86400000, 2]]), /Invalid price history/);
});

test("parses Stooq CSV and Yahoo chart JSON history", () => {
  const csv = "Date,Open,High,Low,Close,Volume\n2026-11-18,5890,5910,5870,5900,100\n2026-11-19,5900,5950,5880,5920,100\n";
  const stooqPoints = parseStooqCsv(csv);
  assert.deepEqual(stooqPoints, [
    [Date.UTC(2026, 10, 18), 5900, 5910, 5870],
    [Date.UTC(2026, 10, 19), 5920, 5950, 5880],
  ]);

  const yahooPoints = parseYahooChart({
    chart: {
      result: [{
        timestamp: [Date.UTC(2026, 10, 19, 14, 30) / 1000],
        indicators: { quote: [{ close: [5920], high: [5950], low: [5880] }] },
      }],
    },
  });
  assert.deepEqual(yahooPoints, [[Date.UTC(2026, 10, 19), 5920, 5950, 5880]]);

  const mwPoints = parseMoneywebGraph({
    CNTF: [{ id: "CNTF", dt: "2026-11-19T00:00:00", c: "24711.00" }],
  }, "CNTF");
  assert.deepEqual(mwPoints, [[Date.UTC(2026, 10, 19), 247.11, 247.11, 247.11]]);
});

test("builds money market breakdown with live or fallback crypto market cap", () => {
  const payload = buildMoneyMarketPayload(2.0, Date.UTC(2026, 10, 21));
  assert.equal(payload.totalTrillions, 132.8);
  assert.equal(payload.assets.length, 4);
  assert.deepEqual(payload.assets[0], {
    name: "Global Fiat (M2)",
    valueTrillions: 103.9,
    sharePercent: 78.24,
    color: "#2563eb",
  });
  assert.deepEqual(payload.assets[3], {
    name: "Cryptocurrencies",
    valueTrillions: 2.0,
    sharePercent: 1.51,
    color: "#10b981",
  });

  const svg = build3dPieSvg(payload);
  assert.match(svg, /78\.2%/);
  assert.match(svg, /18\.5%/);
  assert.match(svg, /1\.73%/);
  assert.match(svg, /1\.51%/);
  assert.match(svg, /Global Fiat \(M2\) · \$103\.9T/);
});

test("parses portfolio CSV, persists edited values to cookie, and serializes back to CSV", () => {
  const sampleCsv = [
    "date, exchange, ticker, $ price bought, amount bought",
    '2025-11-10, Binance, btc, "$68,500.00", 0.25',
    "2026-01-15, Coinbase, ETH, $2650.50, 2.5",
    "2026-03-01, Kraken, sol, 145.00, 10",
  ].join("\n");

  const entries = parsePortfolioCsv(sampleCsv);
  assert.deepEqual(entries, [
    { date: "2025-11-10", exchange: "Binance", ticker: "BTC", priceBought: 68500, amountBought: 0.25 },
    { date: "2026-01-15", exchange: "Coinbase", ticker: "ETH", priceBought: 2650.5, amountBought: 2.5 },
    { date: "2026-03-01", exchange: "Kraken", ticker: "SOL", priceBought: 145, amountBought: 10 },
  ]);

  const fakeDoc = { cookie: "" };
  writePortfolioCookie(entries, fakeDoc);
  assert.match(fakeDoc.cookie, new RegExp(`^${PORTFOLIO_COOKIE_KEY}=`));

  const loaded = readPortfolioCookie(fakeDoc.cookie);
  assert.deepEqual(loaded, entries);

  // Edit a row, save back to cookie, and export to CSV from cookie
  loaded[0].amountBought = 0.5;
  loaded[2].priceBought = 150.25;
  writePortfolioCookie(loaded, fakeDoc);

  const exportedCsv = serializePortfolioCsv(readPortfolioCookie(fakeDoc.cookie));
  assert.equal(
    exportedCsv,
    [
      "date,exchange,ticker,$ price bought,amount bought",
      "2025-11-10,Binance,BTC,68500,0.5",
      "2026-01-15,Coinbase,ETH,2650.5,2.5",
      "2026-03-01,Kraken,SOL,150.25,10",
    ].join("\n"),
  );
});

test("summarizes portfolio holdings and fetches latest price for unlisted tickers only for portfolio", async () => {
  const entries = [
    { date: "2025-11-10", exchange: "Binance", ticker: "BTC", priceBought: 60000, amountBought: 0.25 },
    { date: "2025-12-01", exchange: "Kraken", ticker: "BTC", priceBought: 70000, amountBought: 0.75 },
    { date: "2026-02-01", exchange: "Coinbase", ticker: "SOL", priceBought: 140, amountBought: 10 },
  ];
  const marketData = {
    BTC: { indicators: { current: 90000 } },
  };

  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      assert.match(String(url), /symbol=SOLUSDT/);
      return new Response(JSON.stringify({ symbol: "SOLUSDT", price: "210.50" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    const extraPrices = await fetchPortfolioPrices(entries, marketData);
    assert.deepEqual(extraPrices, { SOL: 210.5 });

    const summary = summarizePortfolio(entries, marketData, extraPrices, ASSETS);
    assert.equal(summary.rows.length, 2);
    assert.deepEqual(summary.rows[0], {
      name: "Bitcoin",
      ticker: "BTC",
      iconText: "BTC",
      amount: 1,
      totalCost: 67500,
      currentPrice: 90000,
      currentValue: 90000,
    });
    assert.deepEqual(summary.rows[1], {
      name: "Solana",
      ticker: "SOL",
      iconText: "SOL",
      amount: 10,
      totalCost: 1400,
      currentPrice: 210.5,
      currentValue: 2105,
    });
    assert.equal(summary.totalCurrentValue, 92105);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
