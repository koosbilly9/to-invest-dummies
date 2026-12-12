import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
  ASSETS,
  FLIP_PROFILES,
  PORTFOLIO_COOKIE_KEY,
  STOCK_FNG,
  USD_ZAR_CACHE_KEY,
  assetIconText,
  build3dPieSvg,
  buildMoneyMarketPayload,
  calculateCryptoPrediction,
  calculatePredictionPortfolioTotals,
  calculatePredictionPortfolioValues,
  calculateIndicators,
  evaluateFlipScorecard,
  evaluatePredictionsOnPriceCheck,
  fetchFlipLiveQuote,
  fetchPortfolioPrices,
  fetchUsdZarOpeningRate,
  formatMarketCapBillions,
  getFlipCardData,
  getStockFearGreed,
  parseMoneywebGraph,
  parsePortfolioCsv,
  parseStockFearGreed,
  parseStooqCsv,
  parseYahooChart,
  percentClass,
  percentBelowHigh,
  currentPriceClass,
  ma200ValueClass,
  readPortfolioCookie,
  readUsdZarDailyCache,
  resolveAssetFearGreed,
  sentiment,
  serializePortfolioCsv,
  stockFearGreedLabel,
  summarizePortfolio,
  writePortfolioCookie,
} = require("../app.js");

test("includes BTC, ETH, XRP, S&P 500, Nasdaq 100, Coronation Top 20, and US stocks in ASSETS", () => {
  assert.deepEqual(
    ASSETS.map((a) => a.key),
    ["BTC", "ETH", "XRP", "SP500", "NASDAQ100", "CORONATION", "GOOGL", "AAPL", "MSFT", "AMZN", "NVDA", "KO", "META", "NOK", "MSTR", "STRC", "SHAZ", "MU", "VRT"],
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
  const mu = ASSETS.find((a) => a.key === "MU");
  assert.deepEqual(mu, {
    key: "MU",
    name: "Micron",
    type: "stock",
    ticker: "mu",
    yahooSymbol: "MU",
    stooqSymbol: "mu.us",
    currency: "USD",
    url: "https://www.micron.com",
    quoteUrl: "https://finance.yahoo.com/quote/MU/",
  });
  const vrt = ASSETS.find((a) => a.key === "VRT");
  assert.deepEqual(vrt, {
    key: "VRT",
    name: "Vertiv",
    type: "stock",
    ticker: "vrt",
    yahooSymbol: "VRT",
    stooqSymbol: "vrt.us",
    currency: "USD",
    url: "https://www.vertiv.com",
    quoteUrl: "https://finance.yahoo.com/quote/VRT/",
  });
  const ko = ASSETS.find((a) => a.key === "KO");
  assert.deepEqual(ko, {
    key: "KO",
    name: "Coca-Cola",
    type: "stock",
    ticker: "ko",
    yahooSymbol: "KO",
    stooqSymbol: "ko.us",
    currency: "USD",
    url: "https://www.coca-colacompany.com",
    quoteUrl: "https://finance.yahoo.com/quote/KO/",
  });
  const meta = ASSETS.find((a) => a.key === "META");
  assert.deepEqual(meta, {
    key: "META",
    name: "Meta",
    type: "stock",
    ticker: "meta",
    yahooSymbol: "META",
    stooqSymbol: "meta.us",
    currency: "USD",
    url: "https://about.meta.com",
    quoteUrl: "https://finance.yahoo.com/quote/META/",
  });
  const googl = ASSETS.find((a) => a.key === "GOOGL");
  assert.deepEqual(googl, {
    key: "GOOGL",
    name: "Google",
    type: "stock",
    ticker: "googl",
    yahooSymbol: "GOOGL",
    stooqSymbol: "googl.us",
    currency: "USD",
    url: "https://about.google",
    quoteUrl: "https://finance.yahoo.com/quote/GOOGL/",
  });
  assert.equal(assetIconText("XRP"), "XRP");
  assert.equal(assetIconText("NASDAQ100"), "N100");
  assert.equal(assetIconText("CORONATION"), "C20");
  assert.equal(assetIconText("SP500"), "S&P");
  assert.equal(assetIconText("GOOGL"), "GOOG");
  assert.equal(assetIconText("AAPL"), "AAPL");
  assert.equal(assetIconText("MSFT"), "MSFT");
  assert.equal(assetIconText("AMZN"), "AMZN");
  assert.equal(assetIconText("NVDA"), "NVDA");
  assert.equal(assetIconText("KO"), "KO");
  assert.equal(assetIconText("META"), "META");
  assert.equal(assetIconText("NOK"), "NOK");
  assert.equal(assetIconText("MSTR"), "MSTR");
  assert.equal(assetIconText("STRC"), "STRC");
  assert.equal(assetIconText("SHAZ"), "SHAZ");
  assert.equal(assetIconText("MU"), "MU");
  assert.equal(assetIconText("VRT"), "VRT");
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

    const summary = summarizePortfolio(entries, marketData, extraPrices, ASSETS, 18.2);
    assert.equal(summary.rows.length, 2);
    assert.deepEqual(summary.rows[0], {
      name: "Bitcoin",
      ticker: "BTC",
      iconText: "BTC",
      amount: 1,
      totalCost: 67500,
      currentPrice: 90000,
      currentValue: 90000,
      randValue: 1638000,
    });
    assert.deepEqual(summary.rows[1], {
      name: "Solana",
      ticker: "SOL",
      iconText: "SOL",
      amount: 10,
      totalCost: 1400,
      currentPrice: 210.5,
      currentValue: 2105,
      randValue: 38311,
    });
    assert.equal(summary.totalCurrentValue, 92105);
    assert.equal(summary.totalRandValue, 1676311);
    assert.equal(summary.usdZarRate, 18.2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("fetches USD/ZAR market opening exchange rate, caches it for the day, and reuses it on the same day", async () => {
  const storeMap = new Map();
  const fakeStorage = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, v),
  };
  const day1Ms = new Date(2026, 10, 30, 8, 30, 0).getTime();
  const day1LaterMs = new Date(2026, 10, 30, 18, 45, 0).getTime();
  const day2Ms = new Date(2026, 11, 1, 9, 0, 0).getTime();

  let fetchCalls = 0;
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => {
      fetchCalls++;
      return new Response(
        JSON.stringify({
          chart: {
            result: [
              {
                meta: { regularMarketOpen: fetchCalls === 1 ? 18.05 : 18.42 },
                indicators: { quote: [{ open: [17.95, fetchCalls === 1 ? 18.05 : 18.42] }] },
              },
            ],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

    const rate1 = await fetchUsdZarOpeningRate({ nowMs: day1Ms, storage: fakeStorage });
    assert.equal(rate1, 18.05);
    assert.equal(fetchCalls, 1);
    assert.equal(readUsdZarDailyCache(day1LaterMs, fakeStorage), 18.05);

    // Same day later: reuses cached daily opening rate without calling fetch
    const rateSameDay = await fetchUsdZarOpeningRate({ nowMs: day1LaterMs, storage: fakeStorage });
    assert.equal(rateSameDay, 18.05);
    assert.equal(fetchCalls, 1);

    // Next day: cache expires for new calendar day and fetches fresh opening rate
    const rateNextDay = await fetchUsdZarOpeningRate({ nowMs: day2Ms, storage: fakeStorage });
    assert.equal(rateNextDay, 18.42);
    assert.equal(fetchCalls, 2);
    assert.ok(storeMap.has(USD_ZAR_CACHE_KEY));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("calculates 1Y, 3Y, and 5Y bear & bull predictions for top 3 crypto and detects changes on Worker price checks", () => {
  const storeMap = new Map();
  const fakeStorage = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, v),
  };

  const btcPred = calculateCryptoPrediction("BTC", {
    current: 60000,
    ma200: 70000,
    high: 120000,
    low: 16000,
    cycle: "Bear",
  });
  assert.ok(btcPred.bear1y < btcPred.current);
  assert.ok(btcPred.bear1y < btcPred.bear3y && btcPred.bear3y < btcPred.bear5y);
  assert.ok(btcPred.bull1y > btcPred.current);
  assert.ok(btcPred.bull1y < btcPred.bull3y && btcPred.bull3y < btcPred.bull5y);

  const initialMarketData = {
    BTC: { indicators: { current: 60000, ma200: 70000, high: 120000, low: 16000, cycle: "Bear" } },
    ETH: { indicators: { current: 1800, ma200: 2100, high: 4800, low: 900, cycle: "Bear" } },
    XRP: { indicators: { current: 2.0, ma200: 1.7, high: 3.4, low: 0.3, cycle: "Bull" } },
    SP500: { indicators: { current: 5900, ma200: 5500, high: 6000, low: 3600, cycle: "Bull" } },
  };

  // First price check sets baseline for top 3 crypto only (BTC, ETH, XRP)
  const check1 = evaluatePredictionsOnPriceCheck(initialMarketData, {
    nowMs: Date.UTC(2026, 10, 30, 8, 0),
    storage: fakeStorage,
  });
  assert.deepEqual(
    check1.rows.map((r) => r.key),
    ["BTC", "ETH", "XRP"],
  );
  assert.equal(check1.changedCount, 0);
  assert.equal(check1.rows[0].lastDiff.isInitial, true);

  // Second Worker price check with BTC moving up +20% and flipping to Bull cycle
  const updatedMarketData = {
    BTC: { indicators: { current: 72000, ma200: 70000, high: 120000, low: 16000, cycle: "Bull" } },
    ETH: { indicators: { current: 1800, ma200: 2100, high: 4800, low: 900, cycle: "Bear" } },
    XRP: { indicators: { current: 1.9, ma200: 1.7, high: 3.4, low: 0.3, cycle: "Bull" } },
  };
  const check2 = evaluatePredictionsOnPriceCheck(updatedMarketData, {
    nowMs: Date.UTC(2026, 10, 30, 9, 0),
    storage: fakeStorage,
  });
  assert.equal(check2.changedCount, 2);
  assert.equal(check2.assets.BTC.lastDiff.changed, true);
  assert.equal(check2.assets.BTC.lastDiff.priceDeltaPct, 20);
  assert.equal(check2.assets.BTC.lastDiff.cycleChanged, true);
  assert.equal(check2.assets.BTC.lastDiff.previousCycle, "Bear");
  assert.ok(check2.assets.BTC.lastDiff.bull1yDelta > 0);
  assert.equal(check2.assets.ETH.lastDiff.changed, false);
  assert.equal(check2.assets.XRP.lastDiff.changed, true);
  assert.equal(check2.assets.XRP.lastDiff.priceDeltaPct, -5);
});

test("calculates loaded portfolio USD and ZAR values at each predicted horizon price", () => {
  const btcPrediction = {
    key: "BTC",
    bear1y: 44509,
    bear3y: 47451,
    bear5y: 54473,
    bull1y: 113035,
    bull3y: 184878,
    bull5y: 294623,
  };
  const xrpPrediction = {
    key: "XRP",
    bear1y: 0.61484,
    bear3y: 0.61238,
    bear5y: 0.6581,
    bull1y: 2.0,
    bull3y: 4.03,
    bull5y: 5.19,
  };
  const entries = [
    { date: "2025-11-10", exchange: "Binance", ticker: "btc", priceBought: 60000, amountBought: 0.25 },
    { date: "2025-12-01", exchange: "Kraken", ticker: "BTC", priceBought: 70000, amountBought: "0.75" },
    { date: "2026-01-15", exchange: "Coinbase", ticker: "ETH", priceBought: 2500, amountBought: 2.5 },
  ];

  assert.equal(calculatePredictionPortfolioValues(btcPrediction, [], 18.2), null);
  assert.equal(calculatePredictionPortfolioValues(xrpPrediction, entries, 18.2), null);

  const btcValues = calculatePredictionPortfolioValues(btcPrediction, entries, 18.2);
  assert.equal(btcValues.key, "BTC");
  assert.equal(btcValues.amount, 1);
  assert.equal(btcValues.usdZarRate, 18.2);
  assert.equal(btcValues.bear1y.usd, 44509);
  assert.ok(Math.abs(btcValues.bear1y.zar - 44509 * 18.2) < 1e-6);
  assert.equal(btcValues.bear3y.usd, 47451);
  assert.ok(Math.abs(btcValues.bear3y.zar - 47451 * 18.2) < 1e-6);
  assert.equal(btcValues.bear5y.usd, 54473);
  assert.ok(Math.abs(btcValues.bear5y.zar - 54473 * 18.2) < 1e-6);
  assert.equal(btcValues.bull1y.usd, 113035);
  assert.ok(Math.abs(btcValues.bull1y.zar - 113035 * 18.2) < 1e-6);
  assert.equal(btcValues.bull3y.usd, 184878);
  assert.ok(Math.abs(btcValues.bull3y.zar - 184878 * 18.2) < 1e-6);
  assert.equal(btcValues.bull5y.usd, 294623);
  assert.ok(Math.abs(btcValues.bull5y.zar - 294623 * 18.2) < 1e-6);

  const btcWithoutFx = calculatePredictionPortfolioValues(btcPrediction, entries, null);
  assert.equal(btcWithoutFx.bear1y.usd, 44509);
  assert.equal(btcWithoutFx.bear1y.zar, null);
});

test("sums total loaded portfolio USD and ZAR values across each predicted horizon column", () => {
  const predictionRows = [
    {
      key: "BTC",
      bear1y: 44509,
      bear3y: 47451,
      bear5y: 54473,
      bull1y: 113035,
      bull3y: 184878,
      bull5y: 294623,
    },
    {
      key: "ETH",
      bear1y: 1173,
      bear3y: 1208,
      bear5y: 1342,
      bull1y: 3368,
      bull3y: 5520,
      bull5y: 8770,
    },
    {
      key: "XRP",
      bear1y: 0.61484,
      bear3y: 0.61238,
      bear5y: 0.6581,
      bull1y: 2.0,
      bull3y: 4.03,
      bull5y: 5.19,
    },
  ];
  const entries = [
    { date: "2025-11-10", exchange: "Binance", ticker: "BTC", priceBought: 60000, amountBought: 0.5 },
    { date: "2026-01-15", exchange: "Coinbase", ticker: "ETH", priceBought: 2500, amountBought: 2 },
    { date: "2026-02-01", exchange: "Kraken", ticker: "SOL", priceBought: 150, amountBought: 10 },
  ];

  assert.equal(calculatePredictionPortfolioTotals(predictionRows, [], 18.2), null);
  assert.equal(
    calculatePredictionPortfolioTotals(
      predictionRows,
      [{ date: "2026-02-01", exchange: "Kraken", ticker: "SOL", priceBought: 150, amountBought: 10 }],
      18.2,
    ),
    null,
  );

  const totals = calculatePredictionPortfolioTotals(predictionRows, entries, 18.2);
  assert.equal(totals.hasHoldings, true);
  assert.equal(totals.usdZarRate, 18.2);
  const expectedBear1yUsd = 0.5 * 44509 + 2 * 1173;
  const expectedBull5yUsd = 0.5 * 294623 + 2 * 8770;
  assert.ok(Math.abs(totals.bear1y.usd - expectedBear1yUsd) < 1e-6);
  assert.ok(Math.abs(totals.bear1y.zar - expectedBear1yUsd * 18.2) < 1e-6);
  assert.ok(Math.abs(totals.bull5y.usd - expectedBull5yUsd) < 1e-6);
  assert.ok(Math.abs(totals.bull5y.zar - expectedBull5yUsd * 18.2) < 1e-6);

  const totalsNoFx = calculatePredictionPortfolioTotals(predictionRows, entries, null);
  assert.ok(Math.abs(totalsNoFx.bear1y.usd - expectedBear1yUsd) < 1e-6);
  assert.equal(totalsNoFx.bear1y.zar, null);
});

test("evaluates F-L-I-P scorecards for all shortlist assets and maps green/red status accurately", () => {
  for (const asset of ASSETS) {
    assert.ok(FLIP_PROFILES[asset.key], `Missing FLIP profile for ${asset.key}`);
    const card = getFlipCardData(asset.key, {
      [asset.key]: { indicators: { current: 123.45 } },
    });
    assert.ok(card);
    assert.equal(card.key, asset.key);
    assert.equal(card.currentPrice, 123.45);
    assert.ok(card.evaluation.greenCount >= 0 && card.evaluation.greenCount <= 4);
  }

  const ethCard = getFlipCardData(
    "ETH",
    {
      ETH: { indicators: { current: 2890 }, marketCapBillions: 350 },
      cryptoMarketCaps: { ETH: 350, SOL: 110, ADA: 30, AVAX: 15 },
    },
    [{ date: "2026-01-15", exchange: "Coinbase", ticker: "ETH", priceBought: 2600, amountBought: 2 }],
  );
  assert.equal(ethCard.evaluation.allGreen, true);
  assert.equal(ethCard.evaluation.greenCount, 4);
  assert.equal(ethCard.inPortfolio, true);
  assert.equal(ethCard.marketCapBillions, 350);
  assert.equal(ethCard.evaluation.largestCompetitor.ticker, "SOL");
  assert.equal(ethCard.evaluation.largestCompetitor.marketCapBillions, 110);
  assert.equal(ethCard.evaluation.isNumberOneLeader, true);

  const xrpCard = getFlipCardData("XRP", {
    XRP: { indicators: { current: 0.90637 }, marketCapBillions: 52 },
    cryptoMarketCaps: { BTC: 1850, ETH: 350, SOL: 110, XRP: 52 },
  });
  assert.equal(xrpCard.evaluation.allGreen, false);
  assert.equal(xrpCard.evaluation.fPass, false);
  assert.equal(xrpCard.evaluation.pPass, false);
  assert.equal(xrpCard.evaluation.isCompetitor10xLarger, true);
  assert.equal(xrpCard.inPortfolio, false);

  const muCard = getFlipCardData("MU", {});
  assert.equal(muCard.evaluation.allGreen, false);
  assert.deepEqual(muCard.evaluation.disqualifyingLetters, ["P"]);

  const vrtCard = getFlipCardData("VRT", {});
  assert.equal(vrtCard.evaluation.allGreen, true);
  assert.equal(vrtCard.evaluation.greenCount, 4);

  const koCard = getFlipCardData("KO", {});
  assert.equal(koCard.evaluation.allGreen, true);
  assert.equal(koCard.evaluation.greenCount, 4);
  assert.equal(koCard.evaluation.isNumberOneLeader, true);
  const metaCard = getFlipCardData("META", {});
  assert.equal(metaCard.evaluation.allGreen, true);
  assert.equal(metaCard.evaluation.greenCount, 4);
  assert.equal(FLIP_PROFILES.INTC, undefined);
  assert.equal(FLIP_PROFILES.SOL, undefined);

  const nvdaEval = evaluateFlipScorecard("STOCK", FLIP_PROFILES.NVDA.flip);
  assert.equal(nvdaEval.allGreen, true);
  assert.equal(formatMarketCapBillions(3380), "$3.38T");
  assert.equal(formatMarketCapBillions(348), "$348B");

  // Every asset produces 4 pillar calculation cards (F, L, I, P) matching fPass/lPass/iPass/pPass
  for (const asset of ASSETS) {
    const card = getFlipCardData(asset.key, {});
    assert.equal(card.evaluation.pillars.length, 4);
    assert.deepEqual(
      card.evaluation.pillars.map((p) => p.letter),
      ["F", "L", "I", "P"],
    );
    assert.deepEqual(
      card.evaluation.pillars.map((p) => p.pass),
      [
        card.evaluation.fPass,
        card.evaluation.lPass,
        card.evaluation.iPass,
        card.evaluation.pPass,
      ],
    );
    for (const pillar of card.evaluation.pillars) {
      assert.ok(pillar.title.startsWith(`${pillar.letter}:`), `Expected header starting with ${pillar.letter}:`);
      assert.ok(pillar.meaning.length > 10);
      assert.ok(pillar.formula.length > 10);
      assert.ok(Array.isArray(pillar.checks) && pillar.checks.length >= 2);
    }
  }

  // Nokia (NOK): F calculation shows $10.0B cash >= $2.0B (50% of $4.0B debt) + Positive FCF
  const nokCard = getFlipCardData("NOK", {});
  const nokF = nokCard.evaluation.pillars[0];
  assert.equal(nokF.letter, "F");
  assert.equal(nokF.pass, true);
  assert.match(nokF.title, /F: Financial Strength/);
  assert.equal(nokF.checks[0].pass, true);
  assert.match(nokF.checks[0].detail, /Positive \(FCF\+\)/);
  assert.equal(nokF.checks[1].pass, true);
  assert.match(nokF.checks[1].detail, /\$10\.0B cash >= \$2\.0B \(50% of \$4\.0B debt\)/);

  // Coca-Cola (KO): F calculation shows $15.5B cash passing via >= $15.0B fortress floor
  const koF = koCard.evaluation.pillars[0];
  assert.equal(koF.pass, true);
  assert.match(koF.checks[1].detail, /\$15\.5B cash >= \$15\.0B floor/);

  // XRP: crypto F calculation shows 4.50%/yr failing <= 4.00% cap and $0.1B failing $5.0B TVL min
  const xrpF = xrpCard.evaluation.pillars[0];
  assert.equal(xrpF.pass, false);
  assert.match(xrpF.title, /F: Financial Strength & Tokenomics/);
  assert.equal(xrpF.checks[0].pass, false);
  assert.match(xrpF.checks[0].detail, /\$0\.1B vs\. \$5\.0B min/);
  assert.equal(xrpF.checks[1].pass, false);
  assert.match(xrpF.checks[1].detail, /4\.50%\/yr vs\. 4\.00% cap/);
});

test("enriches F-L-I-P card quotes using existing Binance and Yahoo endpoints without a new worker", async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      const str = String(url);
      if (str.includes("binance.vision")) {
        assert.match(str, /symbol=XRPUSDT/);
        return new Response(JSON.stringify({ symbol: "XRPUSDT", price: "1.42" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (str.includes("query1.finance.yahoo.com")) {
        return new Response(
          JSON.stringify({ chart: { result: [{ meta: { regularMarketPrice: 195.5 } }] } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      throw new Error("Unexpected URL: " + str);
    };

    const xrpQuote = await fetchFlipLiveQuote("XRP", {});
    assert.equal(xrpQuote.price, 1.42);
    assert.match(xrpQuote.sourceLabel, /Binance/);

    const googlQuote = await fetchFlipLiveQuote("GOOGL", {});
    assert.equal(googlQuote.price, 195.5);
    assert.match(googlQuote.sourceLabel, /Yahoo/);

    // Falls back cleanly to existing shortlist snapshot if live fetch fails
    globalThis.fetch = async () => {
      throw new Error("Network offline");
    };
    const fallbackQuote = await fetchFlipLiveQuote("GOOGL", {
      GOOGL: { indicators: { current: 181.25 } },
    });
    assert.equal(fallbackQuote.price, 181.25);
    assert.match(fallbackQuote.sourceLabel, /Snapshot/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("fetches and maps FearGreedChart stock Fear & Greed for stocks and stock indices", async () => {
  assert.equal(STOCK_FNG, "https://feargreedchart.com/api/?action=all");
  assert.equal(stockFearGreedLabel(0), "Extreme Fear");
  assert.equal(stockFearGreedLabel(20), "Extreme Fear");
  assert.equal(stockFearGreedLabel(21), "Fear");
  assert.equal(stockFearGreedLabel(40), "Fear");
  assert.equal(stockFearGreedLabel(41), "Neutral");
  assert.equal(stockFearGreedLabel(60), "Neutral");
  assert.equal(stockFearGreedLabel(61), "Greed");
  assert.equal(stockFearGreedLabel(80), "Greed");
  assert.equal(stockFearGreedLabel(81), "Extreme Greed");
  assert.equal(stockFearGreedLabel(100), "Extreme Greed");

  assert.deepEqual(
    parseStockFearGreed({ score: { score: 34, components: [] }, ts: 1735689600000 }),
    { value: 34, label: "Fear" },
  );
  assert.throws(() => parseStockFearGreed({}), /Invalid stock fear\/greed response/);
  assert.throws(() => parseStockFearGreed({ score: { score: 105 } }), /Invalid stock fear\/greed response/);
  assert.throws(() => parseStockFearGreed({ score: { score: -1 } }), /Invalid stock fear\/greed response/);

  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      assert.equal(String(url), "https://feargreedchart.com/api/?action=all");
      return new Response(
        JSON.stringify({
          score: { score: 72, components: [{ name: "Momentum", val: 74, wt: 25 }] },
          ts: 1735689600000,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };
    const stockFng = await getStockFearGreed();
    assert.deepEqual(stockFng, { value: 72, label: "Greed" });
  } finally {
    globalThis.fetch = originalFetch;
  }

  const snapshotData = {
    fearGreed: { value: 28, label: "Fear" },
    stockFearGreed: { value: 72, label: "Greed" },
  };
  for (const asset of ASSETS) {
    const resolved = resolveAssetFearGreed(asset, snapshotData);
    if (asset.type === "crypto") {
      assert.deepEqual(resolved, { value: 28, label: "Fear" });
    } else if (asset.type === "stock" || asset.type === "index") {
      assert.deepEqual(resolved, { value: 72, label: "Greed" });
    } else {
      assert.equal(resolved, null);
    }
  }
});
