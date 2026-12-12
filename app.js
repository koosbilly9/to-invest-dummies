(function (root) {
  "use strict";

  var DAY = 86400000;
  var WORKER = "https://to-invest-dummies.koosbilly9.workers.dev";
  var BINANCE = "https://data-api.binance.vision/api/v3/klines";
  var FNG = "https://api.alternative.me/fng/";
  var STOCK_FNG = "https://feargreedchart.com/api/?action=all";
  var COINGECKO_GLOBAL = "https://api.coingecko.com/api/v3/global";
  var CACHE_KEY = "invest-dummies-market-v13";
  var CACHE_MS = 60 * 60 * 1000;
  var PORTFOLIO_COOKIE_KEY = "invest_dummies_portfolio";
  var USD_ZAR_CACHE_KEY = "invest-dummies-usdzar-open-v1";
  var PREDICTIONS_CACHE_KEY = "invest-dummies-predictions-v1";
  var TOP_CRYPTO_KEYS = ["BTC", "ETH", "XRP"];
  var CRYPTO_PREDICTION_PROFILES = {
    BTC: { drift: 0.24, vol: 0.52 },
    ETH: { drift: 0.22, vol: 0.62 },
    XRP: { drift: 0.20, vol: 0.72 }
  };
  var memoryUsdZarCache = null;
  var memoryPredictionsCache = null;
  var COMMON_CRYPTO_NAMES = {
    BTC: "Bitcoin",
    ETH: "Ethereum",
    XRP: "XRP",
    SOL: "Solana",
    BNB: "BNB",
    ADA: "Cardano",
    DOGE: "Dogecoin",
    DOT: "Polkadot",
    AVAX: "Avalanche",
    LINK: "Chainlink",
    MATIC: "Polygon",
    POL: "Polygon",
    LTC: "Litecoin",
    BCH: "Bitcoin Cash",
    ATOM: "Cosmos",
    UNI: "Uniswap",
    XLM: "Stellar",
    TRX: "TRON",
    SHIB: "Shiba Inu",
    TON: "Toncoin",
    SUI: "Sui",
    NEAR: "NEAR Protocol",
    APT: "Aptos",
    ARB: "Arbitrum",
    OP: "Optimism",
    PEPE: "Pepe",
    HBAR: "Hedera",
    ICP: "Internet Computer",
    FIL: "Filecoin",
    ETC: "Ethereum Classic",
    AAVE: "Aave",
    XMR: "Monero",
    USDT: "Tether",
    USDC: "USD Coin"
  };
  var MONEY_MARKET_BASELINES = {
    fiat: 103.9,
    gold: 24.6,
    silver: 2.3,
    cryptoFallback: 2.0
  };
  var ASSETS = [
    { key: "BTC", name: "Bitcoin", type: "crypto", symbol: "BTCUSDT", currency: "USD", url: "https://bitcoin.org", slug: "bitcoin" },
    { key: "ETH", name: "Ethereum", type: "crypto", symbol: "ETHUSDT", currency: "USD", url: "https://ethereum.org", slug: "ethereum" },
    { key: "XRP", name: "XRP", type: "crypto", symbol: "XRPUSDT", currency: "USD", url: "https://xrpl.org", slug: "xrp" },
    { key: "SP500", name: "S&P 500", type: "index", ticker: "sp500", yahooSymbol: "^GSPC", stooqSymbol: "^spx", currency: "USD", url: "https://www.spglobal.com/spdji/en/indices/equity/sp-500/", quoteUrl: "https://finance.yahoo.com/quote/%5EGSPC/" },
    { key: "NASDAQ100", name: "Nasdaq 100", type: "index", ticker: "nasdaq100", yahooSymbol: "^NDX", stooqSymbol: "^ndx", currency: "USD", url: "https://www.nasdaq.com/solutions/nasdaq-100", quoteUrl: "https://finance.yahoo.com/quote/%5ENDX/" },
    { key: "CORONATION", name: "Coronation Top 20", type: "fund", ticker: "coronation", moneywebCode: "CNTF", currency: "ZAR", url: "https://www.coronation.com/en-za/personal/funds/top-20/", quoteUrl: "https://www.moneyweb.co.za/tools-and-data/click-a-unit-trust/CNTF/" },
    { key: "GOOGL", name: "Google", type: "stock", ticker: "googl", yahooSymbol: "GOOGL", stooqSymbol: "googl.us", currency: "USD", url: "https://about.google", quoteUrl: "https://finance.yahoo.com/quote/GOOGL/" },
    { key: "AAPL", name: "Apple", type: "stock", ticker: "aapl", yahooSymbol: "AAPL", stooqSymbol: "aapl.us", currency: "USD", url: "https://www.apple.com", quoteUrl: "https://finance.yahoo.com/quote/AAPL/" },
    { key: "MSFT", name: "Microsoft", type: "stock", ticker: "msft", yahooSymbol: "MSFT", stooqSymbol: "msft.us", currency: "USD", url: "https://www.microsoft.com", quoteUrl: "https://finance.yahoo.com/quote/MSFT/" },
    { key: "AMZN", name: "Amazon", type: "stock", ticker: "amzn", yahooSymbol: "AMZN", stooqSymbol: "amzn.us", currency: "USD", url: "https://www.amazon.com", quoteUrl: "https://finance.yahoo.com/quote/AMZN/" },
    { key: "NVDA", name: "Nvidia", type: "stock", ticker: "nvda", yahooSymbol: "NVDA", stooqSymbol: "nvda.us", currency: "USD", url: "https://www.nvidia.com", quoteUrl: "https://finance.yahoo.com/quote/NVDA/" },
    { key: "KO", name: "Coca-Cola", type: "stock", ticker: "ko", yahooSymbol: "KO", stooqSymbol: "ko.us", currency: "USD", url: "https://www.coca-colacompany.com", quoteUrl: "https://finance.yahoo.com/quote/KO/" },
    { key: "META", name: "Meta", type: "stock", ticker: "meta", yahooSymbol: "META", stooqSymbol: "meta.us", currency: "USD", url: "https://about.meta.com", quoteUrl: "https://finance.yahoo.com/quote/META/" },
    { key: "NOK", name: "Nokia", type: "stock", ticker: "nokia", yahooSymbol: "NOK", stooqSymbol: "nok.us", currency: "USD", url: "https://www.nokia.com", quoteUrl: "https://finance.yahoo.com/quote/NOK/" },
    { key: "MSTR", name: "MicroStrategy", type: "stock", ticker: "mstr", yahooSymbol: "MSTR", stooqSymbol: "mstr.us", currency: "USD", url: "https://www.strategy.com", quoteUrl: "https://finance.yahoo.com/quote/MSTR/" },
    { key: "STRC", name: "Strategy", type: "stock", ticker: "strc", yahooSymbol: "STRC", stooqSymbol: "strc.us", currency: "USD", url: "https://www.strategy.com", quoteUrl: "https://finance.yahoo.com/quote/STRC/" },
    { key: "SHAZ", name: "SHAZ", type: "stock", ticker: "shaz", yahooSymbol: "SHAZ", stooqSymbol: "shaz.us", currency: "USD", url: "https://finance.yahoo.com/quote/SHAZ/", quoteUrl: "https://finance.yahoo.com/quote/SHAZ/" },
    { key: "MU", name: "Micron", type: "stock", ticker: "mu", yahooSymbol: "MU", stooqSymbol: "mu.us", currency: "USD", url: "https://www.micron.com", quoteUrl: "https://finance.yahoo.com/quote/MU/" },
    { key: "VRT", name: "Vertiv", type: "stock", ticker: "vrt", yahooSymbol: "VRT", stooqSymbol: "vrt.us", currency: "USD", url: "https://www.vertiv.com", quoteUrl: "https://finance.yahoo.com/quote/VRT/" }
  ];

  function number(value) {
    if (typeof value !== "number" && !(typeof value === "string" && value.trim())) return NaN;
    return Number(value);
  }

  function assetIconText(key) {
    if (key === "NASDAQ100") return "N100";
    if (key === "CORONATION") return "C20";
    if (key === "SP500") return "S&P";
    if (key === "GOOGL") return "GOOG";
    return key;
  }

  function calculateIndicators(points) {
    if (!Array.isArray(points)) throw new Error("Price history is not an array");
    var valid = [];
    var previous = 0;
    points.forEach(function (point) {
      if (!Array.isArray(point) || point.length < 2) throw new Error("Invalid price history point");
      var time = number(point[0]);
      var close = number(point[1]);
      var high = point.length > 2 && point[2] != null ? number(point[2]) : close;
      var low = point.length > 3 && point[3] != null ? number(point[3]) : close;
      if (!Number.isSafeInteger(time) || time <= previous ||
          !Number.isFinite(close) || close <= 0 ||
          !Number.isFinite(high) || !Number.isFinite(low) ||
          high < close || low > close || high < low || low <= 0) {
        throw new Error("Invalid price history values");
      }
      valid.push({ time: time, close: close, high: high, low: low });
      previous = time;
    });
    if (!valid.length) throw new Error("Price history is empty");

    var cutoff = Date.now() - 5 * 365.25 * DAY;
    var fiveYear = valid.filter(function (point) { return point.time >= cutoff; });
    var closes = valid.map(function (point) { return point.close; });
    var last = closes[closes.length - 1];
    var average = closes.length >= 200
      ? closes.slice(-200).reduce(function (sum, close) { return sum + close; }, 0) / 200
      : null;
    var rsi = null;
    if (closes.length > 14) {
      var gains = 0;
      var losses = 0;
      for (var i = 1; i <= 14; i++) {
        var initial = closes[i] - closes[i - 1];
        if (initial > 0) gains += initial;
        else losses -= initial;
      }
      gains /= 14;
      losses /= 14;
      for (var j = 15; j < closes.length; j++) {
        var change = closes[j] - closes[j - 1];
        gains = (gains * 13 + Math.max(change, 0)) / 14;
        losses = (losses * 13 + Math.max(-change, 0)) / 14;
      }
      rsi = losses === 0 ? 100 : 100 - 100 / (1 + gains / losses);
    }
    return {
      current: last,
      high: fiveYear.length ? Math.max.apply(null, fiveYear.map(function (p) { return p.high; })) : null,
      low: fiveYear.length ? Math.min.apply(null, fiveYear.map(function (p) { return p.low; })) : null,
      ma200: average,
      rsi: rsi,
      cycle: average === null ? null : last >= average ? "Bull" : "Bear"
    };
  }

  function formatPrice(value, currency) {
    if (!Number.isFinite(value)) return "—";
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: currency,
        maximumFractionDigits: value >= 1000 ? 0 : value >= 1 ? 2 : 5
      }).format(value);
    } catch (error) {
      return currency + " " + value.toLocaleString();
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function requestJson(url) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 15000);
    return fetch(url, { signal: controller.signal }).then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    }).catch(function (error) {
      if (error.name === "AbortError") throw new Error("Request timed out");
      throw error;
    }).finally(function () {
      clearTimeout(timer);
    });
  }

  function requestText(url) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 15000);
    return fetch(url, { signal: controller.signal }).then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.text();
    }).catch(function (error) {
      if (error.name === "AbortError") throw new Error("Request timed out");
      throw error;
    }).finally(function () {
      clearTimeout(timer);
    });
  }

  function normalizeHistoryPoints(rawPoints) {
    var today = new Date();
    var currentUtcDay = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    var cutoff = currentUtcDay - 5 * 365.25 * DAY;
    var byDay = {};
    rawPoints.forEach(function (point) {
      var time = number(point[0]);
      var close = number(point[1]);
      var high = point[2] != null ? number(point[2]) : close;
      var low = point[3] != null ? number(point[3]) : close;
      if (Number.isSafeInteger(time) && time >= cutoff && time < currentUtcDay &&
          Number.isFinite(close) && close > 0 &&
          Number.isFinite(high) && Number.isFinite(low) &&
          high >= close && low <= close && high >= low && low > 0) {
        byDay[time] = [time, close, high, low];
      }
    });
    return Object.keys(byDay).map(function (k) { return byDay[k]; }).sort(function (a, b) {
      return a[0] - b[0];
    });
  }

  function parseYahooChart(payload) {
    var result = payload && payload.chart && Array.isArray(payload.chart.result) && payload.chart.result[0];
    var timestamps = result && result.timestamp;
    var quote = result && result.indicators && result.indicators.quote && result.indicators.quote[0];
    var closes = quote && quote.close;
    var highs = quote && quote.high;
    var lows = quote && quote.low;
    if (!Array.isArray(timestamps) || !Array.isArray(closes) || timestamps.length !== closes.length) {
      throw new Error("Invalid Yahoo chart response");
    }
    var raw = [];
    for (var i = 0; i < timestamps.length; i++) {
      var d = new Date(timestamps[i] * 1000);
      var dayTime = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
      raw.push([
        dayTime,
        closes[i],
        Array.isArray(highs) ? highs[i] : closes[i],
        Array.isArray(lows) ? lows[i] : closes[i]
      ]);
    }
    var points = normalizeHistoryPoints(raw);
    if (!points.length) throw new Error("Empty Yahoo chart history");
    return points;
  }

  function parseStooqCsv(csv) {
    if (typeof csv !== "string" || !csv.trim()) throw new Error("Empty Stooq CSV");
    var lines = csv.trim().split(/\r?\n/);
    var raw = [];
    for (var i = 1; i < lines.length; i++) {
      var cols = lines[i].split(",");
      if (cols.length < 5) continue;
      var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cols[0].trim());
      if (!match) continue;
      var time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      raw.push([time, number(cols[4]), number(cols[2]), number(cols[3])]);
    }
    var points = normalizeHistoryPoints(raw);
    if (!points.length) throw new Error("Invalid Stooq CSV history");
    return points;
  }

  function parseMoneywebGraph(payload, code) {
    var key = code || "CNTF";
    var rows = payload && Array.isArray(payload[key]) ? payload[key] : null;
    if (!rows || !rows.length) throw new Error("Invalid Moneyweb response");
    var raw = [];
    for (var i = 0; i < rows.length; i++) {
      var item = rows[i];
      if (!item || typeof item.dt !== "string") continue;
      var match = /^(\d{4})-(\d{2})-(\d{2})/.exec(item.dt.trim());
      if (!match) continue;
      var time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      var cents = item.c != null ? number(item.c) : NaN;
      var rands = item.i != null ? number(item.i) : NaN;
      var val = Number.isFinite(cents) && cents > 0 ? cents / 100 : rands;
      raw.push([time, val, val, val]);
    }
    var points = normalizeHistoryPoints(raw);
    if (!points.length) throw new Error("Empty Moneyweb history");
    return points;
  }

  function indexHistory(asset) {
    var yahooUrl = asset.yahooSymbol
      ? "https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(asset.yahooSymbol) + "?range=5y&interval=1d"
      : null;
    var stooqUrl = asset.stooqSymbol
      ? "https://stooq.com/q/d/l/?s=" + encodeURIComponent(asset.stooqSymbol) + "&i=d"
      : null;
    var attempts = [
      function () {
        return workerJson("/history?asset=" + encodeURIComponent(asset.ticker)).then(function (response) {
          if (!response || !Array.isArray(response.points)) throw new Error("Invalid history response");
          return response.points;
        });
      }
    ];
    if (yahooUrl) {
      attempts.push(function () {
        return requestJson("https://api.allorigins.win/raw?url=" + encodeURIComponent(yahooUrl)).then(parseYahooChart);
      });
    }
    if (stooqUrl) {
      attempts.push(function () {
        return requestText("https://api.allorigins.win/raw?url=" + encodeURIComponent(stooqUrl)).then(parseStooqCsv);
      });
    }
    var index = 0;
    function next(lastError) {
      if (index >= attempts.length) return Promise.reject(lastError || new Error("History unavailable"));
      var attempt = attempts[index++];
      return attempt().catch(function (error) {
        return next(error);
      });
    }
    return next();
  }

  function isLocalDevServer() {
    var loc = root && root.location;
    return !!(
      loc &&
      (loc.hostname === "localhost" || loc.hostname === "127.0.0.1") &&
      loc.port === "4200"
    );
  }

  function workerJson(path) {
    var requestPromise = isLocalDevServer()
      ? requestJson("/worker-api" + path)
      : requestJson(WORKER + path);
    return requestPromise.catch(function (error) {
      if ((error.message === "HTTP 404" || error.message === "HTTP 400") && path !== "/listings") {
        throw new Error("Shared Worker needs its /history route deployed");
      }
      if (error.name === "TypeError" || error.message === "Failed to fetch" || error.message === "Load failed") {
        throw new Error("Could not reach the shared crypto-proxy Worker; deploy its updates and refresh");
      }
      throw error;
    });
  }

  function cryptoHistory(symbol) {
    var start = Date.now() - 5 * 365.25 * DAY;
    var url = BINANCE + "?symbol=" + encodeURIComponent(symbol) + "&interval=1d&startTime=" + Math.floor(start) + "&limit=1000";
    return requestJson(url).then(function (first) {
      if (!Array.isArray(first)) throw new Error("Binance returned invalid candles");
      var candles = first;
      if (first.length === 1000) {
        var next = number(first[first.length - 1][0]) + DAY;
        return requestJson(BINANCE + "?symbol=" + encodeURIComponent(symbol) + "&interval=1d&startTime=" + next + "&limit=1000")
          .then(function (second) {
            if (!Array.isArray(second)) throw new Error("Binance returned invalid candles");
            candles = candles.concat(second);
            return candlePoints(candles);
          });
      }
      return candlePoints(candles);
    });
  }

  function cryptoLatestPrice(symbol) {
    var url = "https://data-api.binance.vision/api/v3/ticker/price?symbol=" + encodeURIComponent(symbol);
    return requestJson(url).then(function (res) {
      var price = res && number(res.price);
      if (!Number.isFinite(price) || price <= 0) throw new Error("Binance ticker returned invalid price");
      return price;
    });
  }

  function candlePoints(candles) {
    var today = new Date();
    var currentUtcDay = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    return candles.filter(function (candle) {
      return Array.isArray(candle) && number(candle[0]) < currentUtcDay;
    }).map(function (candle) {
      return [number(candle[0]), number(candle[4]), number(candle[2]), number(candle[3])];
    });
  }

  function getFearGreed() {
    return requestJson(FNG).then(function (response) {
      var item = response && Array.isArray(response.data) && response.data[0];
      var value = item && Number(item.value);
      if (!Number.isInteger(value) || value < 0 || value > 100) throw new Error("Invalid fear/greed response");
      return { value: value, label: item.value_classification || "Crypto sentiment" };
    });
  }

  function stockFearGreedLabel(score) {
    var val = number(score);
    if (!Number.isFinite(val)) return "";
    if (val <= 20) return "Extreme Fear";
    if (val <= 40) return "Fear";
    if (val <= 60) return "Neutral";
    if (val <= 80) return "Greed";
    return "Extreme Greed";
  }

  function parseStockFearGreed(response) {
    var scoreContainer = response && typeof response === "object" ? response.score : null;
    var rawValue = scoreContainer && typeof scoreContainer === "object"
      ? number(scoreContainer.score)
      : number(scoreContainer);
    if (!Number.isFinite(rawValue) || rawValue < 0 || rawValue > 100) {
      throw new Error("Invalid stock fear/greed response");
    }
    var value = Math.round(rawValue);
    var rawLabel = scoreContainer && typeof scoreContainer === "object"
      ? (scoreContainer.label || scoreContainer.zone)
      : (response && (response.label || response.zone));
    var label = typeof rawLabel === "string" && rawLabel.trim()
      ? rawLabel.trim()
      : stockFearGreedLabel(value);
    return { value: value, label: label };
  }

  function getStockFearGreed() {
    return requestJson(STOCK_FNG).then(parseStockFearGreed);
  }

  function resolveAssetFearGreed(asset, marketData) {
    if (!asset || !marketData) return null;
    if (asset.type === "crypto") {
      return marketData.fearGreed || null;
    }
    if (asset.type === "stock" || asset.type === "index") {
      return marketData.stockFearGreed || null;
    }
    return null;
  }

  function buildMoneyMarketPayload(cryptoTrillions, timestamp) {
    var crypto = Number.isFinite(cryptoTrillions) && cryptoTrillions > 0
      ? cryptoTrillions
      : MONEY_MARKET_BASELINES.cryptoFallback;
    var raw = [
      { name: "Global Fiat (M2)", value: MONEY_MARKET_BASELINES.fiat, color: "#2563eb" },
      { name: "Gold", value: MONEY_MARKET_BASELINES.gold, color: "#eab308" },
      { name: "Silver", value: MONEY_MARKET_BASELINES.silver, color: "#94a3b8" },
      { name: "Cryptocurrencies", value: crypto, color: "#10b981" }
    ];
    var totalRaw = raw.reduce(function (sum, item) { return sum + item.value; }, 0);
    return {
      updatedAt: new Date(timestamp || Date.now()).toISOString(),
      totalTrillions: Number(totalRaw.toFixed(2)),
      assets: raw.map(function (item) {
        return {
          name: item.name,
          valueTrillions: Number(item.value.toFixed(2)),
          sharePercent: Number(((item.value / totalRaw) * 100).toFixed(2)),
          color: item.color
        };
      })
    };
  }

  function validateMoneyMarketPayload(payload) {
    if (!payload || !Array.isArray(payload.assets) || !payload.assets.length || !Number.isFinite(Number(payload.totalTrillions))) {
      throw new Error("Invalid money market response");
    }
    return payload;
  }

  function getMoneyMarket() {
    return workerJson("/api/money-market").then(validateMoneyMarketPayload).catch(function () {
      return requestJson(COINGECKO_GLOBAL).then(function (payload) {
        var usd = payload && payload.data && payload.data.total_market_cap && number(payload.data.total_market_cap.usd);
        if (!Number.isFinite(usd) || usd <= 0) throw new Error("Invalid CoinGecko market cap");
        return buildMoneyMarketPayload(usd / 1e12, Date.now());
      }).catch(function () {
        return buildMoneyMarketPayload(MONEY_MARKET_BASELINES.cryptoFallback, Date.now());
      });
    });
  }

  function shadeHexColor(hex, factor) {
    var clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return hex;
    var r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
    var g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
    var b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
    return "#" + [r, g, b].map(function (v) { return v.toString(16).padStart(2, "0"); }).join("");
  }

  function build3dPieSvg(payload) {
    var byName = {};
    payload.assets.forEach(function (a) { byName[a.name] = a; });
    var gold = byName["Gold"] || { name: "Gold", valueTrillions: 24.6, sharePercent: 18.52, color: "#eab308" };
    var silver = byName["Silver"] || { name: "Silver", valueTrillions: 2.3, sharePercent: 1.73, color: "#94a3b8" };
    var crypto = byName["Cryptocurrencies"] || { name: "Cryptocurrencies", valueTrillions: 2.0, sharePercent: 1.51, color: "#10b981" };
    var fiat = byName["Global Fiat (M2)"] || { name: "Global Fiat (M2)", valueTrillions: 103.9, sharePercent: 78.24, color: "#2563eb" };

    var cx = 450;
    var cy = 268;
    var rx = 192;
    var ry = 102;
    var deg = Math.PI / 180;

    // Stepped slices ordered back-to-front (painter's algorithm):
    // 1. Gold (back-top, tallest step)
    // 2. Silver (mid-left, medium-tall step)
    // 3. Cryptocurrencies (mid-right, medium step)
    // 4. Global Fiat M2 (front-bottom, wide base step)
    var slices = [
      {
        key: "gold",
        asset: gold,
        caption: "Above-ground gold reserves (~212.6k metric tons)",
        start: 222 * deg,
        end: 320 * deg,
        height: 64,
        labelRadius: 0.56,
        callout: { x: 450, y: 26, align: "middle", anchorX: 450, anchorY: 74, lineEndR: 0.78 }
      },
      {
        key: "silver",
        asset: silver,
        caption: "Above-ground silver supply (~1.74M metric tons)",
        start: 174 * deg,
        end: 222 * deg,
        height: 46,
        labelRadius: 0.66,
        callout: { x: 24, y: 120, align: "start", anchorX: 205, anchorY: 162, lineEndR: 0.84 }
      },
      {
        key: "crypto",
        asset: crypto,
        caption: "All cryptocurrencies combined (live via CoinGecko)",
        start: 320 * deg,
        end: 366 * deg,
        height: 36,
        labelRadius: 0.66,
        callout: { x: 876, y: 126, align: "end", anchorX: 695, anchorY: 168, lineEndR: 0.84 }
      },
      {
        key: "fiat",
        asset: fiat,
        caption: "Global M2 broad money across major economies",
        start: 6 * deg,
        end: 174 * deg,
        height: 24,
        labelRadius: 0.56,
        callout: { x: 24, y: 356, align: "start", anchorX: 215, anchorY: 368, lineEndR: 0.78 }
      }
    ];

    function pt(angle, h, rScale) {
      var scale = rScale == null ? 1 : rScale;
      return {
        x: +(cx + rx * scale * Math.cos(angle)).toFixed(2),
        y: +(cy + ry * scale * Math.sin(angle) - (h || 0)).toFixed(2)
      };
    }

    function sectorPath(a0, a1, h) {
      var p0 = pt(a0, h);
      var p1 = pt(a1, h);
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      return "M " + cx + " " + (cy - h) +
        " L " + p0.x + " " + p0.y +
        " A " + rx + " " + ry + " 0 " + large + " 1 " + p1.x + " " + p1.y +
        " Z";
    }

    function rimPath(a0, a1, h) {
      var top0 = pt(a0, h);
      var top1 = pt(a1, h);
      var bot1 = pt(a1, 0);
      var bot0 = pt(a0, 0);
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      return "M " + top0.x + " " + top0.y +
        " A " + rx + " " + ry + " 0 " + large + " 1 " + top1.x + " " + top1.y +
        " L " + bot1.x + " " + bot1.y +
        " A " + rx + " " + ry + " 0 " + large + " 0 " + bot0.x + " " + bot0.y +
        " Z";
    }

    function cutWallPath(angle, h) {
      var topRim = pt(angle, h);
      var botRim = pt(angle, 0);
      return "M " + cx + " " + (cy - h) +
        " L " + topRim.x + " " + topRim.y +
        " L " + botRim.x + " " + botRim.y +
        " L " + cx + " " + cy + " Z";
    }

    var defs = '<defs>' +
      '<radialGradient id="pieFloorShadow" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#000" stop-opacity="0.28"/>' +
        '<stop offset="72%" stop-color="#000" stop-opacity="0.10"/>' +
        '<stop offset="100%" stop-color="#000" stop-opacity="0"/>' +
      "</radialGradient>" +
      slices.map(function (s) {
        var base = s.asset.color;
        var light = shadeHexColor(base, 1.12);
        var mid = shadeHexColor(base, 0.84);
        var dark = shadeHexColor(base, 0.66);
        return '<linearGradient id="top-' + s.key + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="' + light + '"/>' +
            '<stop offset="100%" stop-color="' + base + '"/>' +
          "</linearGradient>" +
          '<linearGradient id="rim-' + s.key + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
            '<stop offset="0%" stop-color="' + dark + '"/>' +
            '<stop offset="50%" stop-color="' + mid + '"/>' +
            '<stop offset="100%" stop-color="' + dark + '"/>' +
          "</linearGradient>";
      }).join("") +
    "</defs>";

    var shadow = '<ellipse cx="' + cx + '" cy="' + (cy + 14) + '" rx="' + (rx + 22) + '" ry="' + (ry + 14) + '" fill="url(#pieFloorShadow)"/>';

    var sliceGroups = slices.map(function (s) {
      var cutColor = shadeHexColor(s.asset.color, 0.72);
      var strokeColor = shadeHexColor(s.asset.color, 0.58);
      var midAngle = (s.start + s.end) / 2;
      var labelPos = pt(midAngle, s.height, s.labelRadius);
      var lineStart = pt(midAngle, s.height, s.callout.lineEndR);
      var pctNum = Number(s.asset.sharePercent);
      var pctText = (pctNum >= 10 ? pctNum.toFixed(1) : pctNum.toFixed(2)) + "%";

      var walls = "";
      if (s.key === "gold") {
        walls = '<path d="' + rimPath(s.start, s.end, s.height) + '" fill="url(#rim-' + s.key + ')"/>' +
          '<path d="' + cutWallPath(s.start, s.height) + '" fill="' + cutColor + '"/>' +
          '<path d="' + cutWallPath(s.end, s.height) + '" fill="' + shadeHexColor(s.asset.color, 0.78) + '"/>';
      } else if (s.key === "silver") {
        walls = '<path d="' + cutWallPath(s.end, s.height) + '" fill="' + cutColor + '"/>' +
          '<path d="' + rimPath(s.start, s.end, s.height) + '" fill="url(#rim-' + s.key + ')"/>' +
          '<path d="' + cutWallPath(s.start, s.height) + '" fill="' + shadeHexColor(s.asset.color, 0.76) + '"/>';
      } else if (s.key === "crypto") {
        walls = '<path d="' + cutWallPath(s.start, s.height) + '" fill="' + cutColor + '"/>' +
          '<path d="' + rimPath(s.start, s.end, s.height) + '" fill="url(#rim-' + s.key + ')"/>' +
          '<path d="' + cutWallPath(s.end, s.height) + '" fill="' + shadeHexColor(s.asset.color, 0.76) + '"/>';
      } else {
        walls = '<path d="' + cutWallPath(s.start, s.height) + '" fill="' + cutColor + '"/>' +
          '<path d="' + cutWallPath(s.end, s.height) + '" fill="' + cutColor + '"/>' +
          '<path d="' + rimPath(s.start, s.end, s.height) + '" fill="url(#rim-' + s.key + ')"/>';
      }

      var topFace = '<path d="' + sectorPath(s.start, s.end, s.height) + '" fill="url(#top-' + s.key + ')" stroke="' + strokeColor + '" stroke-width="0.8"/>';

      var extrudedText = [4, 3, 2, 1].map(function (offset) {
        return '<text x="' + (labelPos.x + offset * 0.9) + '" y="' + (labelPos.y + offset * 1.15) + '" text-anchor="middle" dominant-baseline="central" fill="#0d1713" font-size="25" font-weight="900" letter-spacing="-0.03em">' + escapeHtml(pctText) + "</text>";
      }).join("") +
      '<text x="' + labelPos.x + '" y="' + labelPos.y + '" text-anchor="middle" dominant-baseline="central" fill="#ffffff" stroke="#0d1713" stroke-width="0.7" font-size="25" font-weight="900" letter-spacing="-0.03em">' + escapeHtml(pctText) + "</text>";

      var c = s.callout;
      var underlineX1 = c.align === "middle" ? c.x - 105 : c.align === "end" ? c.x - 210 : c.x;
      var underlineX2 = c.align === "middle" ? c.x + 105 : c.align === "end" ? c.x : c.x + 210;
      var calloutSvg =
        '<polyline points="' + lineStart.x + "," + lineStart.y + " " + c.anchorX + "," + c.anchorY + " " + underlineX1 + "," + c.anchorY + '" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="4 3"/>' +
        '<line x1="' + underlineX1 + '" y1="' + c.anchorY + '" x2="' + underlineX2 + '" y2="' + c.anchorY + '" stroke="' + escapeHtml(s.asset.color) + '" stroke-width="2.2" stroke-dasharray="5 3"/>' +
        '<circle cx="' + lineStart.x + '" cy="' + lineStart.y + '" r="3.2" fill="#ffffff" stroke="#0d1713" stroke-width="1.2"/>' +
        '<text x="' + c.x + '" y="' + c.y + '" text-anchor="' + c.align + '" fill="var(--ink)" font-size="14" font-weight="800">' +
          escapeHtml(s.asset.name) + " · $" + Number(s.asset.valueTrillions).toFixed(1) + "T" +
        "</text>" +
        '<text x="' + c.x + '" y="' + (c.y + 19) + '" text-anchor="' + c.align + '" fill="var(--muted)" font-size="11.5">' +
          escapeHtml(s.caption) +
        "</text>" +
        '<text x="' + c.x + '" y="' + (c.y + 35) + '" text-anchor="' + c.align + '" fill="var(--ink)" font-size="11.5" font-weight="700">' +
          Number(s.asset.sharePercent).toFixed(2) + "% of $" + Number(payload.totalTrillions).toFixed(1) + "T global total" +
        "</text>";

      return '<g class="pie3d-slice" tabindex="0" data-slice-name="' + escapeHtml(s.asset.name) + '" aria-label="' + escapeHtml(s.asset.name + ": $" + Number(s.asset.valueTrillions).toFixed(2) + " trillion (" + Number(s.asset.sharePercent).toFixed(2) + "%)") + '">' +
        walls + topFace + extrudedText + calloutSvg +
      "</g>";
    }).join("");

    return defs + shadow + sliceGroups;
  }

  function renderMoneyMarket(moneyMarket) {
    var listEl = document.getElementById("money-market-list");
    var updatedEl = document.getElementById("money-market-updated");
    if (!listEl || !updatedEl) return;
    var payload = moneyMarket && Array.isArray(moneyMarket.assets)
      ? moneyMarket
      : buildMoneyMarketPayload(MONEY_MARKET_BASELINES.cryptoFallback, Date.now());

    listEl.innerHTML = payload.assets.map(function (item) {
      return '<li class="money-item" data-asset-name="' + escapeHtml(item.name) + '">' +
        '<div class="money-label"><span class="swatch" style="background:' + escapeHtml(item.color) + '"></span>' + escapeHtml(item.name) + "</div>" +
        '<div class="money-metrics">' +
          '<div class="money-val">$' + Number(item.valueTrillions).toFixed(2) + "T</div>" +
          '<div class="money-share">' + Number(item.sharePercent).toFixed(2) + "% of total</div>" +
        "</div>" +
      "</li>";
    }).join("");

    updatedEl.textContent = "Total $" + Number(payload.totalTrillions).toFixed(2) + "T";

    var svg = document.getElementById("money-market-chart");
    if (!svg) return;
    svg.innerHTML = build3dPieSvg(payload);

    var sliceEls = svg.querySelectorAll(".pie3d-slice");
    var itemEls = listEl.querySelectorAll(".money-item");
    function setHighlight(name) {
      for (var i = 0; i < itemEls.length; i++) {
        var match = name && itemEls[i].getAttribute("data-asset-name") === name;
        itemEls[i].classList.toggle("is-active", !!match);
      }
    }
    for (var j = 0; j < sliceEls.length; j++) {
      (function (el) {
        var name = el.getAttribute("data-slice-name");
        el.addEventListener("mouseenter", function () { setHighlight(name); });
        el.addEventListener("mouseleave", function () { setHighlight(null); });
        el.addEventListener("focus", function () { setHighlight(name); });
        el.addEventListener("blur", function () { setHighlight(null); });
      })(sliceEls[j]);
    }
  }

  function readCache() {
    try {
      var saved = JSON.parse(localStorage.getItem(CACHE_KEY));
      return saved && Number.isFinite(saved.time) && saved.data &&
        Date.now() >= saved.time && Date.now() - saved.time < CACHE_MS
        ? saved
        : null;
    } catch (error) {
      console.warn("Could not read saved market data:", error);
      return null;
    }
  }

  function saveCache(data) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), data: data }));
    } catch (error) {
      console.warn("Could not save market data:", error);
    }
  }

  function sentiment(indicator) {
    if (!Number.isFinite(indicator)) return { text: "n/a", cls: "pill-neutral" };
    if (indicator < 30) return { text: "Oversold", cls: "pill-positive" };
    if (indicator > 70) return { text: "Overbought", cls: "pill-negative" };
    return { text: "Neutral", cls: "pill-neutral" };
  }

  function displayPercent(value) {
    return Number.isFinite(value) ? value.toFixed(2) + "%" : "—";
  }

  function percentClass(value) {
    if (!Number.isFinite(value)) return "";
    if (value <= 10) return "percent-warning";
    if (value <= 40) return "";
    return "percent-good";
  }

  function percentBelowHigh(current, high) {
    return Number.isFinite(current) && Number.isFinite(high) && high > 0
      ? Math.max(0, (high - current) / high * 100)
      : null;
  }

  function currentPriceClass(current, ma200) {
    return Number.isFinite(current) && Number.isFinite(ma200) && current < ma200
      ? "positive"
      : "";
  }

  function ma200ValueClass(current, ma200) {
    return Number.isFinite(current) && Number.isFinite(ma200) && ma200 > current
      ? "positive"
      : "";
  }

  function fetchMarketSnapshot(forceRefresh) {
    var cached = !forceRefresh ? readCache() : null;
    if (cached) {
      var missingPrediction = !cached.data.predictions ||
        !cached.data.predictions.assets ||
        TOP_CRYPTO_KEYS.some(function (k) {
          return cached.data[k] && cached.data[k].indicators && !cached.data.predictions.assets[k];
        });
      if (missingPrediction) {
        cached.data.predictions = evaluatePredictionsOnPriceCheck(cached.data, {
          nowMs: cached.time,
          isCachedRead: true
        });
      }
      return Promise.resolve({
        data: cached.data,
        timestamp: cached.time,
        fromCache: true,
        notice: "Showing a saved snapshot from this browser. Refresh is available once the snapshot expires."
      });
    }

    var data = {};
    var workerPredictions = null;
    var errors = [];
    return Promise.all([
      workerJson("/listings").then(function (response) {
        if (!response || !Array.isArray(response.data)) throw new Error("CoinMarketCap listings were invalid");
        if (response.predictions && response.predictions.assets) {
          workerPredictions = response.predictions.assets;
        }
        var lookup = {};
        var cryptoMarketCaps = {};
        response.data.forEach(function (coin) {
          var sym = String(coin.symbol).toUpperCase();
          lookup[sym] = coin;
          var q = coin.quote && !Array.isArray(coin.quote)
            ? coin.quote.USD
            : Array.isArray(coin.quote)
              ? coin.quote.filter(function (value) { return value && value.symbol === "USD"; })[0]
              : null;
          var cap = q && number(q.market_cap);
          if (Number.isFinite(cap) && cap > 0) {
            cryptoMarketCaps[sym] = Number((cap / 1e9).toFixed(2));
          }
        });
        data.cryptoMarketCaps = cryptoMarketCaps;
        return Promise.all(ASSETS.filter(function (asset) { return asset.type === "crypto"; }).map(function (asset) {
          var item = lookup[asset.key];
          var quote = item && item.quote && !Array.isArray(item.quote)
            ? item.quote.USD
            : item && Array.isArray(item.quote)
              ? item.quote.filter(function (value) { return value && value.symbol === "USD"; })[0]
              : null;
          if (!quote) {
            data[asset.key] = { error: "CoinMarketCap has no USD listing" };
            errors.push(asset.key + " price: CoinMarketCap has no USD listing");
            return Promise.resolve();
          }
          return cryptoHistory(asset.symbol).then(function (history) {
            var indicators = calculateIndicators(history);
            var current = number(quote.price);
            indicators.current = current;
            if (Number.isFinite(current)) {
              if (Number.isFinite(indicators.high)) indicators.high = Math.max(indicators.high, current);
              if (Number.isFinite(indicators.low)) indicators.low = Math.min(indicators.low, current);
              if (Number.isFinite(indicators.ma200)) indicators.cycle = current >= indicators.ma200 ? "Bull" : "Bear";
            }
            data[asset.key] = {
              slug: item.slug || asset.slug,
              marketCapBillions: cryptoMarketCaps[asset.key] || null,
              indicators: indicators
            };
          }).catch(function (error) {
            data[asset.key] = {
              slug: item.slug || asset.slug,
              marketCapBillions: cryptoMarketCaps[asset.key] || null,
              error: "History unavailable",
              indicators: { current: number(quote.price) }
            };
            errors.push(asset.key + " history: " + error.message);
          });
        }));
      }).catch(function () {
        return Promise.all(ASSETS.filter(function (asset) { return asset.type === "crypto"; }).map(function (asset) {
          return Promise.all([cryptoLatestPrice(asset.symbol), cryptoHistory(asset.symbol)]).then(function (pair) {
            var current = pair[0];
            var history = pair[1];
            var indicators = calculateIndicators(history);
            indicators.current = current;
            if (Number.isFinite(current)) {
              if (Number.isFinite(indicators.high)) indicators.high = Math.max(indicators.high, current);
              if (Number.isFinite(indicators.low)) indicators.low = Math.min(indicators.low, current);
              if (Number.isFinite(indicators.ma200)) indicators.cycle = current >= indicators.ma200 ? "Bull" : "Bear";
            }
            data[asset.key] = { slug: asset.slug, indicators: indicators };
          }).catch(function (fallbackError) {
            data[asset.key] = { error: "Feed unavailable" };
            errors.push(asset.key + ": " + fallbackError.message);
          });
        }));
      }),
      Promise.all(ASSETS.filter(function (asset) { return asset.type === "index" || asset.type === "fund" || asset.type === "stock"; }).map(function (asset) {
        return indexHistory(asset).then(function (points) {
          data[asset.key] = { indicators: calculateIndicators(points) };
        }).catch(function (error) {
          data[asset.key] = { error: "History unavailable" };
          errors.push(asset.name + ": " + error.message);
        });
      })),
      getFearGreed().then(function (value) {
        data.fearGreed = value;
      }).catch(function (error) {
        errors.push("Crypto fear/greed: " + error.message);
      }),
      getStockFearGreed().then(function (value) {
        data.stockFearGreed = value;
      }).catch(function (error) {
        errors.push("Stock fear/greed: " + error.message);
      }),
      getMoneyMarket().then(function (value) {
        data.moneyMarket = value;
      })
    ]).then(function () {
      var now = Date.now();
      data.predictions = evaluatePredictionsOnPriceCheck(data, {
        nowMs: now,
        workerPredictions: workerPredictions
      });
      var cacheable = ASSETS.filter(function (asset) {
        return asset.type !== "fund";
      }).every(function (asset) {
        var row = data[asset.key];
        return row && row.indicators &&
          Number.isFinite(row.indicators.current) &&
          Number.isFinite(row.indicators.high) &&
          Number.isFinite(row.indicators.low) &&
          Number.isFinite(row.indicators.ma200) &&
          Number.isFinite(row.indicators.rsi) &&
          !!row.indicators.cycle;
      });
      if (cacheable) saveCache(data);
      var noticeText = errors.length
        ? "Some data could not be loaded: " + errors.join("; ") + "."
        : "Signals use completed daily data. Figures may be delayed.";
      return {
        data: data,
        timestamp: now,
        fromCache: false,
        notice: noticeText
      };
    });
  }

  function render(data, timestamp) {
    var assetsEl = document.getElementById("assets");
    var updatedEl = document.getElementById("updated");
    if (!assetsEl || !updatedEl) return;
    var rows = ASSETS.map(function (asset) {
      var result = data[asset.key] || {};
      var cycle = result.indicators && result.indicators.cycle;
      var cycleClass = cycle === "Bull" ? "positive" : cycle === "Bear" ? "negative" : "";
      var percentBelow = percentBelowHigh(
        result.indicators && result.indicators.current,
        result.indicators && result.indicators.high
      );
      var assetFearGreed = resolveAssetFearGreed(asset, data);
      var fear = assetFearGreed
        ? '<span class="value">' + assetFearGreed.value + '</span><div class="asset-sub">' + escapeHtml(assetFearGreed.label) + "</div>"
        : "—";
      var indicators = result.indicators || {};
      var status = result.error
        ? '<div class="asset-sub">' + escapeHtml(result.error) + "</div>"
        : "";
      var nameHtml = asset.url
        ? '<a href="' + escapeHtml(asset.url) + '" target="_blank" rel="noopener">' + escapeHtml(asset.name) + "</a>"
        : escapeHtml(asset.name);
      var slug = result.slug || asset.slug;
      var tickerHref = slug
        ? "https://coinmarketcap.com/currencies/" + encodeURIComponent(slug) + "/"
        : asset.quoteUrl || "";
      var tickerHtml = tickerHref
        ? '<a href="' + escapeHtml(tickerHref) + '" target="_blank" rel="noopener">' + escapeHtml(asset.key) + "</a>"
        : escapeHtml(asset.key);
      var flipCard = getFlipCardData(asset.key, data);
      var flipBadgeClass = flipCard && flipCard.evaluation && flipCard.evaluation.allGreen ? "flip-pass" : "flip-fail";
      return "<tr>" +
        '<td><div class="asset"><span class="coin-icon ' + flipBadgeClass + '">' + escapeHtml(assetIconText(asset.key)) + '</span><div><div class="asset-name">' + nameHtml + '</div><div class="asset-sub">' + tickerHtml + status + "</div></div></div></td>" +
        '<td class="value">' + formatPrice(result.indicators && result.indicators.low, asset.currency) + "</td>" +
        '<td class="value current-price ' + currentPriceClass(indicators.current, indicators.ma200) + '">' + formatPrice(indicators.current, asset.currency) + "</td>" +
        '<td class="value ' + percentClass(percentBelow) + '">' + displayPercent(percentBelow) + "</td>" +
        '<td class="value">' + formatPrice(result.indicators && result.indicators.high, asset.currency) + "</td>" +
        '<td class="value ' + ma200ValueClass(indicators.current, indicators.ma200) + '">' + formatPrice(indicators.ma200, asset.currency) + "</td>" +
        "<td>" + fear + "</td>" +
        '<td class="' + cycleClass + '">' + (cycle || "—") + "</td>" +
        "</tr>";
    });
    assetsEl.innerHTML = rows.join("");
    updatedEl.textContent = timestamp
      ? "Updated " + new Date(timestamp).toLocaleString()
      : "Some feeds may be unavailable";
    renderMoneyMarket(data.moneyMarket);
  }

  function load() {
    var button = document.getElementById("refresh");
    var notice = document.getElementById("notice");
    if (!button || !notice) return Promise.resolve();
    button.disabled = true;
    notice.textContent = "Fetching current prices and history…";

    return fetchMarketSnapshot(!!root.forceRefresh).then(function (snapshot) {
      render(snapshot.data, snapshot.timestamp);
      notice.textContent = snapshot.notice;
    }).catch(function (error) {
      notice.textContent = "Could not load market data: " + error.message;
      console.error("Market data request failed:", error);
    }).finally(function () {
      button.disabled = false;
    });
  }

  function splitCsvLine(line) {
    var result = [];
    var current = "";
    var inQuotes = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  }

  function parseNumericField(raw) {
    if (typeof raw === "number") return raw;
    if (typeof raw !== "string") return NaN;
    var cleaned = raw.replace(/[$,\s]/g, "").trim();
    return number(cleaned);
  }

  function isPortfolioHeaderRow(cols) {
    if (!Array.isArray(cols) || cols.length < 5) return false;
    var c0 = String(cols[0] || "").toLowerCase();
    var c2 = String(cols[2] || "").toLowerCase();
    var c3 = String(cols[3] || "").toLowerCase();
    return c0 === "date" || c2 === "ticker" || c3.indexOf("price") !== -1;
  }

  function normalizePortfolioEntry(entry, rowIndex) {
    var label = rowIndex != null ? "Row " + rowIndex : "Portfolio entry";
    if (!entry || typeof entry !== "object") {
      throw new Error(label + " is invalid");
    }
    var date = String(entry.date != null ? entry.date : "").trim();
    var exchange = String(entry.exchange != null ? entry.exchange : "").trim();
    var ticker = String(entry.ticker != null ? entry.ticker : "").trim().toUpperCase();
    var priceBought = parseNumericField(entry.priceBought);
    var amountBought = parseNumericField(entry.amountBought);
    if (!date) throw new Error(label + " is missing a date");
    if (!exchange) throw new Error(label + " is missing an exchange");
    if (!ticker || !/^[A-Z0-9._-]{1,15}$/.test(ticker)) {
      throw new Error(label + " has an invalid ticker");
    }
    if (!Number.isFinite(priceBought) || priceBought < 0) {
      throw new Error(label + " has an invalid $ price bought");
    }
    if (!Number.isFinite(amountBought) || amountBought <= 0) {
      throw new Error(label + " has an invalid amount bought");
    }
    return {
      date: date,
      exchange: exchange,
      ticker: ticker,
      priceBought: priceBought,
      amountBought: amountBought
    };
  }

  function parsePortfolioCsv(csvText) {
    if (typeof csvText !== "string" || !csvText.trim()) {
      throw new Error("CSV file is empty");
    }
    var lines = csvText.replace(/^\uFEFF/, "").split(/\r?\n/);
    var entries = [];
    var checkedHeader = false;
    for (var i = 0; i < lines.length; i++) {
      var rawLine = lines[i].trim();
      if (!rawLine) continue;
      var cols = splitCsvLine(rawLine);
      if (!checkedHeader) {
        checkedHeader = true;
        if (isPortfolioHeaderRow(cols)) continue;
      }
      if (cols.length < 5) {
        throw new Error("Row " + (i + 1) + " must have 5 columns: date, exchange, ticker, $ price bought, amount bought");
      }
      entries.push(normalizePortfolioEntry({
        date: cols[0],
        exchange: cols[1],
        ticker: cols[2],
        priceBought: cols[3],
        amountBought: cols[4]
      }, i + 1));
    }
    if (!entries.length) {
      throw new Error("CSV contains no portfolio rows");
    }
    return entries;
  }

  function escapeCsvCell(value) {
    var str = String(value != null ? value : "");
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function serializePortfolioCsv(entries) {
    if (!Array.isArray(entries)) throw new Error("Portfolio entries must be an array");
    var normalized = entries.map(function (entry, idx) {
      return normalizePortfolioEntry(entry, idx + 1);
    });
    var lines = ["date,exchange,ticker,$ price bought,amount bought"];
    normalized.forEach(function (entry) {
      lines.push([
        escapeCsvCell(entry.date),
        escapeCsvCell(entry.exchange),
        escapeCsvCell(entry.ticker),
        escapeCsvCell(entry.priceBought),
        escapeCsvCell(entry.amountBought)
      ].join(","));
    });
    return lines.join("\n");
  }

  function readPortfolioCookie(cookieSource) {
    var rawCookie = typeof cookieSource === "string"
      ? cookieSource
      : (typeof document !== "undefined" && typeof document.cookie === "string" ? document.cookie : "");
    if (!rawCookie) return [];
    var parts = rawCookie.split(";");
    var prefix = PORTFOLIO_COOKIE_KEY + "=";
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (part.indexOf(prefix) === 0) {
        var encoded = part.slice(prefix.length);
        if (!encoded) return [];
        try {
          var decoded = decodeURIComponent(encoded);
          var parsed = JSON.parse(decoded);
          if (!Array.isArray(parsed)) return [];
          return parsed.map(function (item, idx) {
            return normalizePortfolioEntry(item, idx + 1);
          });
        } catch (err) {
          try {
            return parsePortfolioCsv(decodeURIComponent(encoded));
          } catch (csvErr) {
            console.warn("Could not parse portfolio cookie:", err);
            return [];
          }
        }
      }
    }
    return [];
  }

  function writePortfolioCookie(entries, targetDoc) {
    if (!Array.isArray(entries)) throw new Error("Portfolio entries must be an array");
    var normalized = entries.map(function (entry, idx) {
      return normalizePortfolioEntry(entry, idx + 1);
    });
    var doc = targetDoc || (typeof document !== "undefined" ? document : null);
    if (!normalized.length) {
      var clearStr = PORTFOLIO_COOKIE_KEY + "=; path=/; max-age=0; SameSite=Lax";
      if (doc) doc.cookie = clearStr;
      return clearStr;
    }
    var encoded = encodeURIComponent(JSON.stringify(normalized));
    if (encoded.length > 3800) {
      throw new Error("Portfolio is too large to fit in a browser cookie (4 KB limit)");
    }
    var cookieStr = PORTFOLIO_COOKIE_KEY + "=" + encoded + "; path=/; max-age=31536000; SameSite=Lax";
    if (doc) doc.cookie = cookieStr;
    return cookieStr;
  }

  function resolveCoinName(ticker, assetsList) {
    var upper = String(ticker || "").trim().toUpperCase();
    var list = Array.isArray(assetsList) ? assetsList : ASSETS;
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].key).toUpperCase() === upper) {
        return list[i].name;
      }
    }
    return COMMON_CRYPTO_NAMES[upper] || upper;
  }

  function fetchPortfolioPrices(entries, marketData) {
    if (!Array.isArray(entries) || !entries.length) return Promise.resolve({});
    var mData = marketData || {};
    var missingTickers = [];
    var seen = {};
    entries.forEach(function (entry) {
      var ticker = String(entry && entry.ticker || "").trim().toUpperCase();
      if (!ticker || seen[ticker]) return;
      seen[ticker] = true;
      var existing = mData[ticker] && mData[ticker].indicators && mData[ticker].indicators.current;
      if (!Number.isFinite(existing) || existing <= 0) {
        missingTickers.push(ticker);
      }
    });
    if (!missingTickers.length) return Promise.resolve({});
    var extraPrices = {};
    return Promise.all(missingTickers.map(function (ticker) {
      if (ticker === "USDT" || ticker === "USDC" || ticker === "DAI") {
        extraPrices[ticker] = 1;
        return Promise.resolve();
      }
      return cryptoLatestPrice(ticker + "USDT").then(function (price) {
        extraPrices[ticker] = price;
      }).catch(function () {
        // Leave unavailable ticker price undefined so summary shows "—" cleanly
      });
    })).then(function () {
      return extraPrices;
    });
  }

  function currentDayKey(nowMs) {
    var d = new Date(Number.isFinite(nowMs) ? nowMs : Date.now());
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function readUsdZarDailyCache(nowMs, storageObj) {
    var todayKey = currentDayKey(nowMs);
    var store = storageObj || (typeof localStorage !== "undefined" ? localStorage : null);
    if (store && typeof store.getItem === "function") {
      try {
        var raw = store.getItem(USD_ZAR_CACHE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.day === todayKey && Number.isFinite(Number(parsed.rate)) && Number(parsed.rate) > 0) {
            return Number(parsed.rate);
          }
        }
      } catch (err) {
        console.warn("Could not read USD/ZAR daily cache:", err);
      }
    }
    if (memoryUsdZarCache && memoryUsdZarCache.day === todayKey && Number.isFinite(memoryUsdZarCache.rate) && memoryUsdZarCache.rate > 0) {
      return memoryUsdZarCache.rate;
    }
    return null;
  }

  function saveUsdZarDailyCache(rate, nowMs, storageObj) {
    var numericRate = number(rate);
    if (!Number.isFinite(numericRate) || numericRate <= 0) return null;
    var payload = {
      day: currentDayKey(nowMs),
      rate: Number(numericRate.toFixed(6))
    };
    memoryUsdZarCache = payload;
    var store = storageObj || (typeof localStorage !== "undefined" ? localStorage : null);
    if (store && typeof store.setItem === "function") {
      try {
        store.setItem(USD_ZAR_CACHE_KEY, JSON.stringify(payload));
      } catch (err) {
        console.warn("Could not save USD/ZAR daily cache:", err);
      }
    }
    return payload.rate;
  }

  function parseUsdZarYahooOpen(payload) {
    var result = payload && payload.chart && Array.isArray(payload.chart.result) && payload.chart.result[0];
    if (!result) throw new Error("Invalid Yahoo USD/ZAR response");
    var meta = result.meta || {};
    var regOpen = number(meta.regularMarketOpen);
    if (Number.isFinite(regOpen) && regOpen > 0) return regOpen;
    var quote = result.indicators && Array.isArray(result.indicators.quote) && result.indicators.quote[0];
    var opens = quote && Array.isArray(quote.open) ? quote.open : [];
    for (var i = opens.length - 1; i >= 0; i--) {
      var openVal = number(opens[i]);
      if (Number.isFinite(openVal) && openVal > 0) return openVal;
    }
    var prevClose = number(meta.chartPreviousClose || meta.previousClose || meta.regularMarketPrice);
    if (Number.isFinite(prevClose) && prevClose > 0) return prevClose;
    throw new Error("Missing USD/ZAR opening rate in Yahoo payload");
  }

  function fetchUsdZarOpeningRate(options) {
    var opts = options || {};
    var nowMs = opts.nowMs;
    var storageObj = opts.storage;
    if (!opts.forceRefresh) {
      var cachedRate = readUsdZarDailyCache(nowMs, storageObj);
      if (cachedRate !== null) {
        return Promise.resolve(cachedRate);
      }
    }

    var yahooUrl = "https://query1.finance.yahoo.com/v8/finance/chart/ZAR=X?range=5d&interval=1d";
    var attempts = [
      function () {
        return requestJson("https://api.allorigins.win/raw?url=" + encodeURIComponent(yahooUrl)).then(parseUsdZarYahooOpen);
      },
      function () {
        return requestJson("https://api.frankfurter.app/latest?from=USD&to=ZAR").then(function (res) {
          var rate = res && res.rates && number(res.rates.ZAR);
          if (!Number.isFinite(rate) || rate <= 0) throw new Error("Invalid Frankfurter USD/ZAR rate");
          return rate;
        });
      },
      function () {
        return requestJson("https://open.er-api.com/v6/latest/USD").then(function (res) {
          var rate = res && res.rates && number(res.rates.ZAR);
          if (!Number.isFinite(rate) || rate <= 0) throw new Error("Invalid ExchangeRate-API USD/ZAR rate");
          return rate;
        });
      }
    ];

    var idx = 0;
    function next(lastError) {
      if (idx >= attempts.length) {
        return Promise.reject(lastError || new Error("USD/ZAR opening rate unavailable"));
      }
      var attempt = attempts[idx++];
      return attempt().then(function (rate) {
        saveUsdZarDailyCache(rate, nowMs, storageObj);
        return Number(rate);
      }).catch(function (err) {
        return next(err);
      });
    }
    return next();
  }

  function summarizePortfolio(entries, marketData, extraPrices, assetsList, usdZarRate) {
    var list = Array.isArray(entries) ? entries : [];
    var mData = marketData || {};
    var extras = extraPrices || {};
    var fxRate = Number.isFinite(number(usdZarRate)) && number(usdZarRate) > 0 ? number(usdZarRate) : null;
    var byTicker = {};
    var order = [];
    list.forEach(function (rawEntry) {
      var ticker = String(rawEntry && rawEntry.ticker || "").trim().toUpperCase();
      var amount = parseNumericField(rawEntry && rawEntry.amountBought);
      var priceBought = parseNumericField(rawEntry && rawEntry.priceBought);
      if (!ticker || !Number.isFinite(amount) || amount <= 0) return;
      if (!byTicker[ticker]) {
        byTicker[ticker] = {
          name: resolveCoinName(ticker, assetsList),
          ticker: ticker,
          amount: 0,
          totalCost: 0
        };
        order.push(ticker);
      }
      byTicker[ticker].amount += amount;
      if (Number.isFinite(priceBought) && priceBought >= 0) {
        byTicker[ticker].totalCost += amount * priceBought;
      }
    });

    var totalCurrentValue = 0;
    var hasAnyValue = false;
    var totalCost = 0;
    var rows = order.map(function (ticker) {
      var item = byTicker[ticker];
      var knownPrice = mData[ticker] && mData[ticker].indicators && mData[ticker].indicators.current;
      var currentPrice = Number.isFinite(knownPrice) && knownPrice > 0
        ? knownPrice
        : (Number.isFinite(extras[ticker]) && extras[ticker] > 0 ? extras[ticker] : null);
      var currentValue = currentPrice !== null ? item.amount * currentPrice : null;
      var randValue = currentValue !== null && fxRate !== null ? currentValue * fxRate : null;
      if (currentValue !== null) {
        totalCurrentValue += currentValue;
        hasAnyValue = true;
      }
      totalCost += item.totalCost;
      return {
        name: item.name,
        ticker: item.ticker,
        iconText: assetIconText(item.ticker),
        amount: Number(item.amount.toFixed(8)),
        totalCost: Number(item.totalCost.toFixed(2)),
        currentPrice: currentPrice,
        currentValue: currentValue,
        randValue: randValue
      };
    });

    return {
      rows: rows,
      usdZarRate: fxRate,
      totalCurrentValue: hasAnyValue ? totalCurrentValue : null,
      totalRandValue: hasAnyValue && fxRate !== null ? totalCurrentValue * fxRate : null,
      totalCost: totalCost
    };
  }

  function calculateCryptoPrediction(assetKey, indicators, workerAssetPred) {
    var upper = String(assetKey || "").trim().toUpperCase();
    var ind = indicators || {};
    var current = Number.isFinite(number(ind.current)) && number(ind.current) > 0
      ? number(ind.current)
      : (workerAssetPred && Number.isFinite(number(workerAssetPred.spotPrice)) ? number(workerAssetPred.spotPrice) : NaN);
    if (!Number.isFinite(current) || current <= 0) return null;

    var ma200 = Number.isFinite(number(ind.ma200)) && number(ind.ma200) > 0 ? number(ind.ma200) : current;
    var high5y = Number.isFinite(number(ind.high)) && number(ind.high) > 0 ? number(ind.high) : current;
    var low5y = Number.isFinite(number(ind.low)) && number(ind.low) > 0 ? number(ind.low) : current * 0.35;
    var cycle = ind.cycle || (current >= ma200 ? "Bull" : "Bear");
    var baseAnchor = 0.7 * current + 0.3 * ma200;
    var profile = CRYPTO_PREDICTION_PROFILES[upper] || { drift: 0.20, vol: 0.65 };
    var g = profile.drift;
    var v = profile.vol;

    var bear1y = Math.max(low5y * 0.85, baseAnchor * Math.exp(0.15 * g - 0.75 * v));
    var bear3y = Math.max(low5y * 0.95, baseAnchor * Math.exp(0.85 * g - 0.95 * v));
    var bear5y = Math.max(low5y * 1.10, baseAnchor * Math.exp(1.75 * g - 1.10 * v));
    var bull1y = Math.max(current * 1.15, baseAnchor * Math.exp(1.0 * g + 0.65 * v));
    var bull3y = Math.max(high5y * 1.10, baseAnchor * Math.exp(2.4 * g + 0.95 * v));
    var bull5y = Math.max(high5y * 1.35, baseAnchor * Math.exp(3.8 * g + 1.20 * v));

    function pctChange(target) {
      return Number((((target - current) / current) * 100).toFixed(2));
    }

    return {
      key: upper,
      name: resolveCoinName(upper, ASSETS),
      current: current,
      ma200: ma200,
      cycle: cycle,
      bear1y: Number(bear1y.toFixed(6)),
      bear1yPct: pctChange(bear1y),
      bear3y: Number(bear3y.toFixed(6)),
      bear3yPct: pctChange(bear3y),
      bear5y: Number(bear5y.toFixed(6)),
      bear5yPct: pctChange(bear5y),
      bull1y: Number(bull1y.toFixed(6)),
      bull1yPct: pctChange(bull1y),
      bull3y: Number(bull3y.toFixed(6)),
      bull3yPct: pctChange(bull3y),
      bull5y: Number(bull5y.toFixed(6)),
      bull5yPct: pctChange(bull5y)
    };
  }

  function calculatePredictionPortfolioValues(predictionRow, entries, usdZarRate) {
    if (!predictionRow || !predictionRow.key || !Array.isArray(entries) || !entries.length) {
      return null;
    }
    var targetKey = String(predictionRow.key).trim().toUpperCase();
    var holdingAmount = 0;
    entries.forEach(function (entry) {
      var ticker = String(entry && entry.ticker || "").trim().toUpperCase();
      if (ticker !== targetKey) return;
      var amount = parseNumericField(entry && entry.amountBought);
      if (Number.isFinite(amount) && amount > 0) {
        holdingAmount += amount;
      }
    });
    if (!(holdingAmount > 0)) return null;

    var fxRate = Number.isFinite(number(usdZarRate)) && number(usdZarRate) > 0 ? number(usdZarRate) : null;
    var horizons = ["bear1y", "bear3y", "bear5y", "bull1y", "bull3y", "bull5y"];
    var values = {
      key: targetKey,
      amount: Number(holdingAmount.toFixed(8)),
      usdZarRate: fxRate
    };
    horizons.forEach(function (horizon) {
      var targetPrice = number(predictionRow[horizon]);
      var usd = Number.isFinite(targetPrice) && targetPrice > 0 ? holdingAmount * targetPrice : null;
      var zar = usd !== null && fxRate !== null ? usd * fxRate : null;
      values[horizon] = {
        usd: usd,
        zar: zar
      };
    });
    return values;
  }

  function calculatePredictionPortfolioTotals(predictionRows, entries, usdZarRate) {
    if (!Array.isArray(predictionRows) || !predictionRows.length || !Array.isArray(entries) || !entries.length) {
      return null;
    }
    var fxRate = Number.isFinite(number(usdZarRate)) && number(usdZarRate) > 0 ? number(usdZarRate) : null;
    var horizons = ["bear1y", "bear3y", "bear5y", "bull1y", "bull3y", "bull5y"];
    var totals = {
      hasHoldings: false,
      usdZarRate: fxRate
    };
    horizons.forEach(function (horizon) {
      totals[horizon] = { usd: 0, zar: fxRate !== null ? 0 : null };
    });

    predictionRows.forEach(function (row) {
      var rowValues = calculatePredictionPortfolioValues(row, entries, fxRate);
      if (!rowValues) return;
      totals.hasHoldings = true;
      horizons.forEach(function (horizon) {
        var cell = rowValues[horizon];
        if (cell && Number.isFinite(cell.usd)) {
          totals[horizon].usd += cell.usd;
        }
      });
    });

    if (!totals.hasHoldings) return null;

    horizons.forEach(function (horizon) {
      totals[horizon].zar = fxRate !== null ? totals[horizon].usd * fxRate : null;
    });

    return totals;
  }

  function readPredictionsSnapshot(storageObj) {
    var store = storageObj || (typeof localStorage !== "undefined" ? localStorage : null);
    if (store && typeof store.getItem === "function") {
      try {
        var raw = store.getItem(PREDICTIONS_CACHE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.assets && typeof parsed.assets === "object") {
            return parsed;
          }
        }
      } catch (err) {
        console.warn("Could not read predictions snapshot:", err);
      }
    }
    return memoryPredictionsCache;
  }

  function savePredictionsSnapshot(snapshot, storageObj) {
    memoryPredictionsCache = snapshot;
    var store = storageObj || (typeof localStorage !== "undefined" ? localStorage : null);
    if (store && typeof store.setItem === "function") {
      try {
        store.setItem(PREDICTIONS_CACHE_KEY, JSON.stringify(snapshot));
      } catch (err) {
        console.warn("Could not save predictions snapshot:", err);
      }
    }
  }

  function evaluatePredictionsOnPriceCheck(marketData, options) {
    var opts = options || {};
    var mData = marketData || {};
    var nowMs = Number.isFinite(opts.nowMs) ? opts.nowMs : Date.now();
    var workerPreds = opts.workerPredictions || {};
    var prevSnapshot = readPredictionsSnapshot(opts.storage);
    var prevAssets = (prevSnapshot && prevSnapshot.assets) || {};

    var rows = [];
    var nextAssets = {};
    var changedCount = 0;

    TOP_CRYPTO_KEYS.forEach(function (key) {
      var record = mData[key] || {};
      var pred = calculateCryptoPrediction(key, record.indicators, workerPreds[key]);
      if (!pred) return;

      var prev = prevAssets[key];
      var diff = {
        isInitial: !prev,
        changed: false,
        priceDelta: 0,
        priceDeltaPct: 0,
        bear1yDelta: 0,
        bull1yDelta: 0,
        bull5yDelta: 0,
        cycleChanged: false,
        previousCycle: prev ? prev.cycle : null
      };

      if (prev && Number.isFinite(prev.current) && prev.current > 0) {
        var priceDelta = pred.current - prev.current;
        var priceDeltaPct = ((pred.current - prev.current) / prev.current) * 100;
        var bear1yDelta = pred.bear1y - prev.bear1y;
        var bull1yDelta = pred.bull1y - prev.bull1y;
        var bull5yDelta = pred.bull5y - prev.bull5y;
        var cycleChanged = !!(prev.cycle && pred.cycle && prev.cycle !== pred.cycle);
        var hasPriceShift = Math.abs(priceDeltaPct) >= 0.005 || Math.abs(bull1yDelta) >= 0.005 || cycleChanged;

        if (hasPriceShift) {
          diff = {
            isInitial: false,
            changed: true,
            priceDelta: Number(priceDelta.toFixed(6)),
            priceDeltaPct: Number(priceDeltaPct.toFixed(2)),
            bear1yDelta: Number(bear1yDelta.toFixed(6)),
            bull1yDelta: Number(bull1yDelta.toFixed(6)),
            bull5yDelta: Number(bull5yDelta.toFixed(6)),
            cycleChanged: cycleChanged,
            previousCycle: prev.cycle
          };
          changedCount++;
        } else if (prev.lastDiff && prev.lastDiff.changed && opts.isCachedRead) {
          diff = prev.lastDiff;
          changedCount++;
        }
      }

      var enriched = Object.assign({}, pred, { lastDiff: diff });
      rows.push(enriched);
      nextAssets[key] = enriched;
    });

    var result = {
      checkedAt: new Date(nowMs).toISOString(),
      previousCheckedAt: prevSnapshot ? prevSnapshot.checkedAt : null,
      changedCount: changedCount,
      rows: rows,
      assets: nextAssets
    };

    if (!opts.isCachedRead || !prevSnapshot) {
      savePredictionsSnapshot(result, opts.storage);
    }

    return result;
  }

  var FLIP_PROFILES = {
    BTC: {
      ticker: "BTC",
      name: "Bitcoin",
      assetClass: "CRYPTO",
      sectorTag: "L1 Monetary Network & Digital Gold",
      defaultPrice: 94500,
      currency: "USD",
      flip: {
        cashBillions: 0,
        totalDebtBillions: 0,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 1870,
        annualEmissionRatePercent: 0.83,
        emissionSustainable: true,
        financialNotes: "21M hard cap; post-2024 halving supply emission is ~0.83%/yr (lower than gold) with institutional ETF inflows.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 5.0,
        leadershipNotes: "Immutable, credibly neutral protocol with zero VC unlock overhang or central foundation risk.",
        leadershipPass: true,
        industryCategory: "Digital Store of Value / Monetary Network",
        tuesdayToWednesdayPass: true,
        industryNotes: "Global 24/7 sovereign-grade bearer settlement asset and treasury reserve collateral.",
        candidateMarketCapBillions: 1870,
        competitors: [
          { name: "Ethereum", ticker: "ETH", marketCapBillions: 348 },
          { name: "Solana", ticker: "SOL", marketCapBillions: 108 },
          { name: "XRP", ticker: "XRP", marketCapBillions: 135 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "Undisputed #1 crypto asset (~58% dominance), highest PoW hash-rate security, and sovereign/ETF adoption.",
        profitableOrClearPath: true
      }
    },
    ETH: {
      ticker: "ETH",
      name: "Ethereum",
      assetClass: "CRYPTO",
      sectorTag: "L1 Smart Contract & Stablecoin Settlement",
      defaultPrice: 2890,
      currency: "USD",
      flip: {
        cashBillions: 0,
        totalDebtBillions: 0,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 68.5,
        annualEmissionRatePercent: 0.35,
        emissionSustainable: true,
        financialNotes: "$68.5B+ DeFi TVL + $100B+ stablecoin float; EIP-1559 fee burn keeps net issuance near zero/deflationary.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 8.5,
        leadershipNotes: "Vitalik Buterin & core developer ecosystem aligned on L2 rollup-centric scaling roadmap.",
        leadershipPass: true,
        industryCategory: "L1 Blockchain Settlement & Smart Contracts",
        tuesdayToWednesdayPass: true,
        industryNotes: "Settles the majority of global tokenized RWAs, stablecoins (USDC/USDT), and institutional L2 rollups (Base, Arbitrum).",
        candidateMarketCapBillions: 348,
        competitors: [
          { name: "Solana", ticker: "SOL", marketCapBillions: 108 },
          { name: "Cardano", ticker: "ADA", marketCapBillions: 28 },
          { name: "Avalanche", ticker: "AVAX", marketCapBillions: 14 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "#1 smart-contract settlement layer with 3.2x market cap lead over Solana and deepest EVM liquidity moat.",
        profitableOrClearPath: true
      }
    },
    XRP: {
      ticker: "XRP",
      name: "XRP",
      assetClass: "CRYPTO",
      sectorTag: "Cross-Border Payments & XRPL Settlement Ledger",
      defaultPrice: 1.2,
      currency: "USD",
      flip: {
        cashBillions: 0,
        totalDebtBillions: 0,
        positiveFreeCashFlow: false,
        tvlOrTreasuryBillions: 0.1,
        annualEmissionRatePercent: 4.5,
        emissionSustainable: false,
        financialNotes: "Fails F: DeFi TVL (~$0.1B) is below $5B threshold and Ripple Labs monthly escrow unlocks create ~4.5% annual supply dilution.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 38.0,
        leadershipNotes: "Ripple Labs leadership & co-founders retain major escrow stake and institutional banking focus.",
        leadershipPass: true,
        industryCategory: "L1 Blockchain Settlement & Smart Contracts",
        tuesdayToWednesdayPass: false,
        industryNotes: "Fails I: Global cross-border payments still run primarily on SWIFT and USD stablecoin rails; banking continues Wednesday.",
        candidateMarketCapBillions: 135,
        competitors: [
          { name: "Bitcoin", ticker: "BTC", marketCapBillions: 1870 },
          { name: "Ethereum", ticker: "ETH", marketCapBillions: 348 },
          { name: "Solana", ticker: "SOL", marketCapBillions: 108 }
        ],
        dominantTier1MoatOverride: false,
        moatDescription: "Fails P: Trails Bitcoin by >10x and Ethereum in global crypto settlement market cap without #1 network dominance.",
        profitableOrClearPath: true
      }
    },
    SP500: {
      ticker: "SP500",
      name: "S&P 500",
      assetClass: "INDEX",
      sectorTag: "US Large-Cap Core Equity Benchmark (500 Leaders)",
      defaultPrice: 6000,
      currency: "USD",
      flip: {
        cashBillions: 2100,
        totalDebtBillions: 1800,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "Aggregates the 500 largest profitable US corporations with trillions in combined cash reserves and free cash flow.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 4.5,
        leadershipNotes: "Rules-based S&P Dow Jones Index committee backed by top US founder & executive benches.",
        leadershipPass: true,
        industryCategory: "Broad Market Equity Benchmark",
        tuesdayToWednesdayPass: true,
        industryNotes: "Primary benchmark for global pensions, ETFs, and retirement capital — global markets rely on S&P 500 pricing.",
        candidateMarketCapBillions: 50000,
        competitors: [
          { name: "Nasdaq 100", ticker: "NDX", marketCapBillions: 26000 },
          { name: "Dow Jones 30", ticker: "DJI", marketCapBillions: 17500 },
          { name: "Russell 2000", ticker: "RUT", marketCapBillions: 3200 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "#1 global equity benchmark (~$50T combined cap) with strict profitability inclusion criteria and self-cleansing weighting.",
        profitableOrClearPath: true
      }
    },
    NASDAQ100: {
      ticker: "NASDAQ100",
      name: "Nasdaq 100",
      assetClass: "INDEX",
      sectorTag: "Top 100 Non-Financial Innovation & Tech Leaders",
      defaultPrice: 21000,
      currency: "USD",
      flip: {
        cashBillions: 850,
        totalDebtBillions: 480,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "Led by cash-fortress mega-cap technology leaders generating $400B+ combined annual free cash flow.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 6.2,
        leadershipNotes: "Concentrated in founder-led and visionary technology platforms (NVDA, MSFT, AAPL, AMZN, GOOGL, META).",
        leadershipPass: true,
        industryCategory: "AI & Compute Infrastructure",
        tuesdayToWednesdayPass: true,
        industryNotes: "Houses the world's essential cloud, semiconductor, search, and digital commerce backbone.",
        candidateMarketCapBillions: 26000,
        competitors: [
          { name: "S&P 500", ticker: "SPX", marketCapBillions: 50000 },
          { name: "Dow Jones 30", ticker: "DJI", marketCapBillions: 17500 },
          { name: "Russell 2000", ticker: "RUT", marketCapBillions: 3200 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "Tier-1 global innovation index (~$26T cap) capturing the dominant AI, cloud, and software monopolies.",
        profitableOrClearPath: true
      }
    },
    CORONATION: {
      ticker: "CORONATION",
      name: "Coronation Top 20",
      assetClass: "FUND",
      sectorTag: "South African Concentrated Active Equity Unit Trust (CNTF)",
      defaultPrice: 250,
      currency: "ZAR",
      flip: {
        cashBillions: 1.9,
        totalDebtBillions: 0.4,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "Concentrated portfolio of top 20 JSE-listed blue chips with solid underlying dividend & earnings coverage.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 25.0,
        leadershipNotes: "Coronation Fund Managers features long-tenured SA investment team with significant staff equity ownership.",
        leadershipPass: true,
        industryCategory: "Discretionary / Non-Critical Consumer",
        tuesdayToWednesdayPass: false,
        industryNotes: "Fails I: Regional active unit trust — investors have abundant passive and global ETF substitutes.",
        candidateMarketCapBillions: 1.9,
        competitors: [
          { name: "S&P 500 ETF", ticker: "SPY", marketCapBillions: 620 },
          { name: "Allan Gray Equity", ticker: "AGEF", marketCapBillions: 2.5 },
          { name: "Satrix Top 40", ticker: "STX40", marketCapBillions: 1.1 }
        ],
        dominantTier1MoatOverride: false,
        moatDescription: "Fails P: Regional SA active fund (~$1.9B AUM) is >300x smaller than flagship global benchmarks like SPY ($620B).",
        profitableOrClearPath: true
      }
    },
    GOOGL: {
      ticker: "GOOGL",
      name: "Alphabet Inc.",
      assetClass: "STOCK",
      sectorTag: "Search, AI Compute & Cloud Infrastructure",
      defaultPrice: 182.5,
      currency: "USD",
      flip: {
        cashBillions: 93.2,
        totalDebtBillions: 13.2,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "$93B+ cash fortress vs $13B debt; $70B+ annual free cash flow self-funds AI capex.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 11.4,
        leadershipNotes: "Page & Brin hold super-voting control & active AI oversight; deep institutional R&D alignment.",
        leadershipPass: true,
        industryCategory: "AI & Compute Infrastructure",
        tuesdayToWednesdayPass: true,
        industryNotes: "If Google Search, Android, YouTube, and GCP vanished Tuesday, global commerce & navigation halt Wednesday.",
        candidateMarketCapBillions: 2240,
        competitors: [
          { name: "Meta Platforms", ticker: "META", marketCapBillions: 1480 },
          { name: "Baidu Inc.", ticker: "BIDU", marketCapBillions: 32 },
          { name: "Snap Inc.", ticker: "SNAP", marketCapBillions: 18 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "90%+ global search share, custom TPU silicon moat, YouTube distribution monopoly, and hyperscale cloud.",
        profitableOrClearPath: true
      }
    },
    AAPL: {
      ticker: "AAPL",
      name: "Apple Inc.",
      assetClass: "STOCK",
      sectorTag: "Global iOS Hardware & Services Ecosystem",
      defaultPrice: 245.9,
      currency: "USD",
      flip: {
        cashBillions: 156.0,
        totalDebtBillions: 96.0,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "$156B cash & marketable securities; $108B+ annual free cash flow powering massive buybacks.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 1.4,
        leadershipNotes: "Tim Cook & executive bench deeply aligned with multi-decade capital return & silicon integration.",
        leadershipPass: true,
        industryCategory: "Consumer Hardware & Ecosystem",
        tuesdayToWednesdayPass: true,
        industryNotes: "2.2B+ active iOS devices power global daily communication, Apple Pay, authentication, and enterprise mobility.",
        candidateMarketCapBillions: 3520,
        competitors: [
          { name: "Samsung Electronics", ticker: "SSNLF", marketCapBillions: 265 },
          { name: "Xiaomi Corp", ticker: "XIACY", marketCapBillions: 92 },
          { name: "Dell Technologies", ticker: "DELL", marketCapBillions: 88 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "#1 consumer hardware & services ecosystem globally, capturing >80% of global smartphone profit pool.",
        profitableOrClearPath: true
      }
    },
    MSFT: {
      ticker: "MSFT",
      name: "Microsoft Corporation",
      assetClass: "STOCK",
      sectorTag: "Azure Cloud Backbone & Enterprise Software Monopoly",
      defaultPrice: 428.5,
      currency: "USD",
      flip: {
        cashBillions: 78.4,
        totalDebtBillions: 44.9,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "AAA-rated balance sheet ($78.4B cash vs $44.9B debt) generating $74B+ annual free cash flow.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 1.5,
        leadershipNotes: "Satya Nadella transformed Microsoft into an AI & Azure cloud powerhouse with deep long-term equity alignment.",
        leadershipPass: true,
        industryCategory: "Cloud & Hyperscale Backbone",
        tuesdayToWednesdayPass: true,
        industryNotes: "If Windows, Azure, Office 365, and GitHub vanished Tuesday, global enterprise & government IT stops Wednesday.",
        candidateMarketCapBillions: 3180,
        competitors: [
          { name: "Amazon.com Inc.", ticker: "AMZN", marketCapBillions: 2390 },
          { name: "Alphabet Inc.", ticker: "GOOGL", marketCapBillions: 2240 },
          { name: "Oracle Corporation", ticker: "ORCL", marketCapBillions: 510 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "#1 enterprise software + hyperscale cloud lock-in across Fortune 500.",
        profitableOrClearPath: true
      }
    },
    AMZN: {
      ticker: "AMZN",
      name: "Amazon.com Inc.",
      assetClass: "STOCK",
      sectorTag: "AWS Cloud Backbone & Global Logistics",
      defaultPrice: 228.4,
      currency: "USD",
      flip: {
        cashBillions: 88.0,
        totalDebtBillions: 54.0,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "$88B liquidity with surging operating cash flow exceeding $110B TTM.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 9.2,
        leadershipNotes: "Jeff Bezos remains Executive Chair and largest shareholder (~9.2%); Day-1 capital allocation culture.",
        leadershipPass: true,
        industryCategory: "Cloud & Hyperscale Backbone",
        tuesdayToWednesdayPass: true,
        industryNotes: "AWS powers ~32% of the internet backbone; US logistics network delivers daily essentials within 24 hours.",
        candidateMarketCapBillions: 2390,
        competitors: [
          { name: "Walmart Inc.", ticker: "WMT", marketCapBillions: 690 },
          { name: "Shopify Inc.", ticker: "SHOP", marketCapBillions: 138 },
          { name: "eBay Inc.", ticker: "EBAY", marketCapBillions: 31 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "Unmatched AWS enterprise cloud lock-in + robotics fulfillment network that would cost $500B+ to replicate.",
        profitableOrClearPath: true
      }
    },
    NVDA: {
      ticker: "NVDA",
      name: "NVIDIA Corporation",
      assetClass: "STOCK",
      sectorTag: "AI Accelerated Computing & CUDA Monopoly",
      defaultPrice: 138.6,
      currency: "USD",
      flip: {
        cashBillions: 38.5,
        totalDebtBillions: 8.5,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "$38.5B cash vs $8.5B debt; 55%+ net margins generating $60B+ annual FCF.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 3.8,
        leadershipNotes: "Founder & CEO Jensen Huang has led NVIDIA since 1993 with ~$120B personal skin in the game.",
        leadershipPass: true,
        industryCategory: "Semiconductors & Foundry",
        tuesdayToWednesdayPass: true,
        industryNotes: "Powers >85% of global AI training and inference data centers.",
        candidateMarketCapBillions: 3380,
        competitors: [
          { name: "Advanced Micro Devices", ticker: "AMD", marketCapBillions: 225 },
          { name: "Intel Corporation", ticker: "INTC", marketCapBillions: 102 },
          { name: "Broadcom Inc.", ticker: "AVGO", marketCapBillions: 810 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "Full-stack CUDA software ecosystem + NVLink rack architecture with 15x lead over AMD.",
        profitableOrClearPath: true
      }
    },
    KO: {
      ticker: "KO",
      name: "The Coca-Cola Company",
      assetClass: "STOCK",
      sectorTag: "Global Beverage Concentrate & Bottling Distribution",
      defaultPrice: 68.5,
      currency: "USD",
      flip: {
        cashBillions: 15.5,
        totalDebtBillions: 44.0,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "$15.5B cash & short-term investments with $10B+ annual free cash flow and 60+ consecutive years of dividend growth.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 9.3,
        leadershipNotes: "CEO James Quincey & 9.3% Berkshire Hathaway anchor ownership uphold disciplined high-ROIC brand stewardship.",
        leadershipPass: true,
        industryCategory: "Consumer Staples & Global Beverage Distribution",
        tuesdayToWednesdayPass: true,
        industryNotes: "2.2B+ daily servings across 200+ countries power grocery, restaurant, and hospitality supply chains worldwide.",
        candidateMarketCapBillions: 295,
        competitors: [
          { name: "PepsiCo Inc.", ticker: "PEP", marketCapBillions: 210 },
          { name: "Monster Beverage", ticker: "MNST", marketCapBillions: 55 },
          { name: "Keurig Dr Pepper", ticker: "KDP", marketCapBillions: 45 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "#1 global non-alcoholic beverage leader (~$295B cap) with 60%+ gross margins and unrivaled global bottling network.",
        profitableOrClearPath: true
      }
    },
    META: {
      ticker: "META",
      name: "Meta Platforms Inc.",
      assetClass: "STOCK",
      sectorTag: "Global Social Graph & Open-Weight Llama AI Infrastructure",
      defaultPrice: 585.0,
      currency: "USD",
      flip: {
        cashBillions: 70.9,
        totalDebtBillions: 28.8,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "$70.9B cash vs $28.8B debt; $52B+ annual free cash flow with 40%+ operating margins.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 13.5,
        leadershipNotes: "Founder & CEO Mark Zuckerberg holds controlling voting shares and ~13.5% economic ownership.",
        leadershipPass: true,
        industryCategory: "AI & Compute Infrastructure",
        tuesdayToWednesdayPass: true,
        industryNotes: "3.29 billion daily active people across WhatsApp, Instagram, and Facebook rely on Meta for communication & SMB commerce.",
        candidateMarketCapBillions: 1480,
        competitors: [
          { name: "Alphabet Inc.", ticker: "GOOGL", marketCapBillions: 2240 },
          { name: "Snap Inc.", ticker: "SNAP", marketCapBillions: 18 },
          { name: "Pinterest Inc.", ticker: "PINS", marketCapBillions: 21 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "Unrivaled 3.29B daily active social graph + AI ad targeting engine (82x larger than Snap).",
        profitableOrClearPath: true
      }
    },
    NOK: {
      ticker: "NOK",
      name: "Nokia Corporation",
      assetClass: "STOCK",
      sectorTag: "Telecommunications Networks & Infrastructure",
      defaultPrice: 4.5,
      currency: "USD",
      flip: {
        cashBillions: 10,
        totalDebtBillions: 4,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "Review Nokia's cash, debt, and free-cash-flow position.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 1,
        leadershipNotes: "Review management ownership and strategic execution.",
        leadershipPass: true,
        industryCategory: "Telecommunications Infrastructure",
        tuesdayToWednesdayPass: true,
        industryNotes: "Review Nokia's role in mobile, fixed, and cloud network infrastructure.",
        candidateMarketCapBillions: 25,
        competitors: [],
        dominantTier1MoatOverride: false,
        moatDescription: "Review Nokia's network patents, deployments, and competitive position.",
        profitableOrClearPath: true
      }
    },
    MSTR: {
      ticker: "MSTR",
      name: "Strategy (MicroStrategy)",
      assetClass: "STOCK",
      sectorTag: "Bitcoin Treasury & Business Analytics",
      defaultPrice: 400,
      currency: "USD",
      flip: {
        cashBillions: 10,
        totalDebtBillions: 10,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 50,
        annualEmissionRatePercent: 1.5,
        emissionSustainable: true,
        financialNotes: "Review Strategy's treasury bitcoin, debt, cash flow, and dilution.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 5,
        leadershipNotes: "Review executive alignment and capital-allocation discipline.",
        leadershipPass: true,
        industryCategory: "Bitcoin Treasury & Analytics",
        tuesdayToWednesdayPass: true,
        industryNotes: "Review Strategy's role in enterprise software and bitcoin treasury exposure.",
        candidateMarketCapBillions: 100,
        competitors: [],
        dominantTier1MoatOverride: false,
        moatDescription: "Review Strategy's bitcoin treasury concentration and enterprise analytics moat.",
        profitableOrClearPath: true
      }
    },
    STRC: {
      ticker: "STRC",
      name: "Strategy",
      assetClass: "STOCK",
      sectorTag: "Variable-Rate Preferred Security",
      defaultPrice: 100,
      currency: "USD",
      flip: {
        cashBillions: 10,
        totalDebtBillions: 10,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 50,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "Review STRC issuer obligations, distributions, and redemption terms.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 5,
        leadershipNotes: "Review issuer governance and preferred-share distribution policy.",
        leadershipPass: true,
        industryCategory: "Preferred Securities",
        tuesdayToWednesdayPass: true,
        industryNotes: "Review STRC's role, dividends, and seniority within the issuer's capital structure.",
        candidateMarketCapBillions: 1,
        competitors: [],
        dominantTier1MoatOverride: false,
        moatDescription: "Review STRC's issuer support, distribution terms, and liquidity.",
        profitableOrClearPath: true
      }
    },
    SHAZ: {
      ticker: "SHAZ",
      name: "SHAZ",
      assetClass: "STOCK",
      sectorTag: "Listed Equity",
      defaultPrice: 1,
      currency: "USD",
      flip: {
        cashBillions: 1,
        totalDebtBillions: 1,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "Review SHAZ cash, debt, and free-cash-flow position.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 5,
        leadershipNotes: "Review SHAZ management ownership and execution.",
        leadershipPass: true,
        industryCategory: "Listed Equity",
        tuesdayToWednesdayPass: true,
        industryNotes: "Review SHAZ's industry and mission-critical position.",
        candidateMarketCapBillions: 1,
        competitors: [],
        dominantTier1MoatOverride: false,
        moatDescription: "Review SHAZ's competitive advantages and market position.",
        profitableOrClearPath: true
      }
    },
    MU: {
      ticker: "MU",
      name: "Micron Technology Inc.",
      assetClass: "STOCK",
      sectorTag: "HBM3E AI Memory, DRAM & Enterprise NAND Semiconductors",
      defaultPrice: 105.0,
      currency: "USD",
      flip: {
        cashBillions: 9.2,
        totalDebtBillions: 13.8,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "$9.2B cash & investments vs $13.8B debt; surging HBM3E AI data-center demand drives strong positive free cash flow.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 1.1,
        leadershipNotes: "CEO Sanjay Mehrotra (SanDisk co-founder) has executed Micron's pivot into high-margin HBM3E and AI server memory.",
        leadershipPass: true,
        industryCategory: "Semiconductors & Foundry",
        tuesdayToWednesdayPass: true,
        industryNotes: "One of only 3 global DRAM/HBM memory manufacturers supplying NVIDIA GPUs, hyperscalers, and global enterprise servers.",
        candidateMarketCapBillions: 115,
        competitors: [
          { name: "Samsung Electronics", ticker: "SSNLF", marketCapBillions: 265 },
          { name: "SK Hynix", ticker: "000660.KS", marketCapBillions: 125 },
          { name: "Western Digital", ticker: "WDC", marketCapBillions: 25 }
        ],
        dominantTier1MoatOverride: false,
        moatDescription: "Fails P: #3 global DRAM/HBM memory maker trailing Samsung Electronics ($265B) by 2.3x in cyclical memory markets.",
        profitableOrClearPath: true
      }
    },
    VRT: {
      ticker: "VRT",
      name: "Vertiv Holdings Co.",
      assetClass: "STOCK",
      sectorTag: "AI Data Center Liquid Cooling & Critical Power Infrastructure",
      defaultPrice: 125.0,
      currency: "USD",
      flip: {
        cashBillions: 1.5,
        totalDebtBillions: 2.9,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 0,
        annualEmissionRatePercent: 0,
        emissionSustainable: true,
        financialNotes: "$1.5B cash vs $2.9B debt with $1.1B+ annual free cash flow and <1.0x net leverage backed by multi-year AI backlog.",
        founderLedOrAligned: true,
        insiderOwnershipPercent: 1.8,
        leadershipNotes: "Executive Chair Dave Cote & CEO Giordano Albertazzi drove rapid margin expansion and direct NVIDIA reference-design alignment.",
        leadershipPass: true,
        industryCategory: "Energy & Grid Infrastructure",
        tuesdayToWednesdayPass: true,
        industryNotes: "Mission-critical thermal management, liquid cooling, and UPS power systems — AI data centers overheat and halt Wednesday without Vertiv.",
        candidateMarketCapBillions: 48,
        competitors: [
          { name: "Schneider Electric", ticker: "SBGSY", marketCapBillions: 145 },
          { name: "Eaton Corporation", ticker: "ETN", marketCapBillions: 135 },
          { name: "nVent Electric", ticker: "NVT", marketCapBillions: 12 }
        ],
        dominantTier1MoatOverride: true,
        moatDescription: "#1 pure-play AI data-center liquid cooling & thermal partner to NVIDIA with unmatched global field-service footprint.",
        profitableOrClearPath: true
      }
    }
  };

  function evaluateFlipScorecard(assetClass, flip) {
    var fPass = false;
    var fReason = "";
    var fPillar = null;
    if (assetClass === "CRYPTO") {
      var tvl = Number(flip.tvlOrTreasuryBillions) || 0;
      var emission = Number(flip.annualEmissionRatePercent) || 0;
      var tvlOk = tvl >= 5;
      var emissionOk = emission <= 4.0;
      var sustainableOk = !!flip.emissionSustainable;
      fPass = typeof flip.financialPassOverride === "boolean"
        ? flip.financialPassOverride
        : !!(sustainableOk && tvlOk && emissionOk);
      fReason = fPass
        ? "Sustainable network economics ($" + tvl.toFixed(1) + "B TVL/Reserve, " + emission.toFixed(2) + "% emission)"
        : "Unsustainable tokenomics ($" + tvl.toFixed(1) + "B TVL, " + emission.toFixed(2) + "% dilution)";
      var cryptoFChecks = [
        {
          label: "TVL / Reserve (>= $5.0B)",
          detail: "$" + tvl.toFixed(1) + "B vs. $5.0B min",
          pass: tvlOk
        },
        {
          label: "Annual Dilution (<= 4.00%)",
          detail: emission.toFixed(2) + "%/yr vs. 4.00% cap",
          pass: emissionOk
        },
        {
          label: "Tokenomic Sustainability",
          detail: sustainableOk ? "Sustainable issuance" : "High unlock / dilution",
          pass: sustainableOk
        }
      ];
      if (typeof flip.financialPassOverride === "boolean") {
        cryptoFChecks.push({
          label: "Scorecard Override",
          detail: flip.financialPassOverride ? "Explicit Pass" : "Explicit Fail",
          pass: flip.financialPassOverride
        });
      }
      fPillar = {
        letter: "F",
        title: "F: Financial Strength & Tokenomics",
        meaning: "Measures network reserve value (TVL/treasury) and whether annual supply emission is sustainable.",
        formula: "TVL/Reserve >= $5.0B AND Annual Emission <= 4.00% AND Sustainable Tokenomics",
        pass: fPass,
        reason: fReason,
        note: flip.financialNotes || "",
        checks: cryptoFChecks
      };
    } else {
      var cash = Number(flip.cashBillions) || 0;
      var debt = Number(flip.totalDebtBillions) || 0;
      var halfDebt = debt * 0.5;
      var fcfOk = !!flip.positiveFreeCashFlow;
      var debtRatioOk = cash >= halfDebt;
      var cashFloorOk = cash >= 15;
      var runwayOk = debtRatioOk || cashFloorOk;
      fPass = typeof flip.financialPassOverride === "boolean"
        ? flip.financialPassOverride
        : !!(fcfOk && runwayOk);
      fReason = fPass
        ? "Fortress balance sheet ($" + cash.toFixed(1) + "B cash vs $" + debt.toFixed(1) + "B debt, FCF+)"
        : "Weak survival runway ($" + cash.toFixed(1) + "B cash vs $" + debt.toFixed(1) + "B debt, " +
          (fcfOk ? "high leverage" : "negative FCF / cash burn") + ")";
      var runwayDetail = debtRatioOk
        ? "$" + cash.toFixed(1) + "B cash >= $" + halfDebt.toFixed(1) + "B (50% of $" + debt.toFixed(1) + "B debt)"
        : cashFloorOk
          ? "$" + cash.toFixed(1) + "B cash >= $15.0B floor (50% of $" + debt.toFixed(1) + "B debt is $" + halfDebt.toFixed(1) + "B)"
          : "$" + cash.toFixed(1) + "B cash < $" + halfDebt.toFixed(1) + "B (50% of $" + debt.toFixed(1) + "B debt) & < $15.0B";
      var stockFChecks = [
        {
          label: "Free Cash Flow (> 0)",
          detail: fcfOk ? "Positive (FCF+)" : "Negative (Cash burn)",
          pass: fcfOk
        },
        {
          label: "Liquidity Runway (need 1 of 2)",
          detail: runwayDetail,
          pass: runwayOk
        }
      ];
      if (typeof flip.financialPassOverride === "boolean") {
        stockFChecks.push({
          label: "Scorecard Override",
          detail: flip.financialPassOverride ? "Explicit Pass" : "Explicit Fail",
          pass: flip.financialPassOverride
        });
      }
      fPillar = {
        letter: "F",
        title: "F: Financial Strength (Balance Sheet & FCF)",
        meaning: "Checks balance-sheet survival runway (cash vs. debt) and positive free cash flow.",
        formula: "Positive FCF AND (Cash >= 50% of Total Debt OR Cash >= $15.0B)",
        pass: fPass,
        reason: fReason,
        note: flip.financialNotes || "",
        checks: stockFChecks
      };
    }

    var insider = Number(flip.insiderOwnershipPercent) || 0;
    var leadOk = !!flip.leadershipPass;
    var founderOk = !!flip.founderLedOrAligned;
    var insiderOk = insider >= 1.0;
    var skinOk = founderOk || insiderOk;
    var lPass = !!(leadOk && skinOk);
    var lReason = lPass
      ? (founderOk ? "Founder/Visionary-aligned" : "Aligned operators") + " (" + insider.toFixed(1) + "% skin in the game)"
      : "Weak leadership alignment / mercenary management (" + insider.toFixed(1) + "% insider ownership)";
    var lPillar = {
      letter: "L",
      title: "L: Leadership & Skin in the Game",
      meaning: "Evaluates executive stewardship, founder/visionary alignment, and insider equity ownership.",
      formula: "Leadership Pass AND (Founder/Visionary-Aligned OR Insider Ownership >= 1.0%)",
      pass: lPass,
      reason: lReason,
      note: flip.leadershipNotes || "",
      checks: [
        {
          label: "Leadership & Governance",
          detail: leadOk ? "Execution & stewardship pass" : "Governance / execution fail",
          pass: leadOk
        },
        {
          label: "Skin in the Game (need 1 of 2)",
          detail: (founderOk ? "Founder/visionary aligned" : "Non-founder") + " · " + insider.toFixed(1) + "% insider (min 1.0%)",
          pass: skinOk
        }
      ]
    };

    var tuesWedOk = !!flip.tuesdayToWednesdayPass;
    var category = String(flip.industryCategory || "Market Asset");
    var sectorOk = category !== "Discretionary / Non-Critical Consumer";
    var iPass = !!(tuesWedOk && sectorOk);
    var iReason = iPass
      ? "Passes Tuesday-to-Wednesday Test (" + category + ")"
      : "Fails Tuesday-to-Wednesday Test — world moves on Wednesday (" + category + ")";
    var iPillar = {
      letter: "I",
      title: "I: Industry (Tuesday-to-Wednesday Test)",
      meaning: "Checks if global commerce or infrastructure would feel the gap on Wednesday if this vanished on Tuesday.",
      formula: "Tuesday-to-Wednesday Pass AND Core Non-Discretionary Industry",
      pass: iPass,
      reason: iReason,
      note: category + (flip.industryNotes ? " — " + flip.industryNotes : ""),
      checks: [
        {
          label: "Tuesday-to-Wednesday Test",
          detail: tuesWedOk ? "Mission-critical (Pass)" : "Substitutable / world moves on (Fail)",
          pass: tuesWedOk
        },
        {
          label: "Industry Category",
          detail: category + (sectorOk ? "" : " (Discretionary excluded)"),
          pass: sectorOk
        }
      ]
    };

    var validCompetitors = (Array.isArray(flip.competitors) ? flip.competitors : []).filter(function (c) {
      return c && Number.isFinite(Number(c.marketCapBillions)) && Number(c.marketCapBillions) > 0;
    });
    var largestCompetitor = validCompetitors.length
      ? validCompetitors.slice().sort(function (a, b) { return b.marketCapBillions - a.marketCapBillions; })[0]
      : null;

    var candidateCap = Math.max(0.01, Number(flip.candidateMarketCapBillions) || 0.01);
    var competitorSizeRatio = largestCompetitor
      ? Number((largestCompetitor.marketCapBillions / candidateCap).toFixed(2))
      : 0;
    var isCompetitor10xLarger = competitorSizeRatio >= 10;
    var isNumberOneLeader = !largestCompetitor || candidateCap >= largestCompetitor.marketCapBillions;
    var leadsOrTier1Moat = isNumberOneLeader || (!!flip.dominantTier1MoatOverride && competitorSizeRatio < 3.5);
    var profitOk = !!flip.profitableOrClearPath;
    var pPass = !isCompetitor10xLarger && leadsOrTier1Moat && profitOk;

    var pReason = "";
    if (isCompetitor10xLarger && largestCompetitor) {
      pReason = "NOT #1 LEADER — Competitor " + largestCompetitor.ticker + " is " + competitorSizeRatio.toFixed(1) + "x larger ($" + largestCompetitor.marketCapBillions + "B vs $" + flip.candidateMarketCapBillions + "B)";
    } else if (!leadsOrTier1Moat && largestCompetitor) {
      pReason = "Lacks #1 Dominance — Trails " + largestCompetitor.ticker + " by " + competitorSizeRatio.toFixed(1) + "x without Tier-1 monopoly moat";
    } else if (!profitOk) {
      pReason = "Unproven unit economics — lacks profitability or clear path to profit";
    } else {
      pReason = isNumberOneLeader
        ? "#1 Sector Leader ($" + flip.candidateMarketCapBillions + "B cap) with profitable moat"
        : "Tier-1 Dominant Moat ($" + flip.candidateMarketCapBillions + "B cap) & profitable core";
    }

    var capStr = formatMarketCapBillions(candidateCap);
    var peerCapStr = largestCompetitor ? formatMarketCapBillions(largestCompetitor.marketCapBillions) : "";
    var pPillar = {
      letter: "P",
      title: "P: Position, Moat & Profitability",
      meaning: "Verifies #1 sector market-cap leadership (or Tier-1 moat < 3.5x peer), no 10x+ rival, and profitability.",
      formula: "Peer Ratio < 10.0x AND (#1 Leader OR Tier-1 Moat < 3.5x) AND Profitable",
      pass: pPass,
      reason: pReason,
      note: flip.moatDescription || "",
      checks: [
        {
          label: "10x Rival Disqualifier (< 10x)",
          detail: largestCompetitor
            ? largestCompetitor.ticker + " (" + peerCapStr + ") / " + capStr + " = " + competitorSizeRatio.toFixed(2) + "x"
            : capStr + " cap · no larger rival listed (0.00x)",
          pass: !isCompetitor10xLarger
        },
        {
          label: "Sector Rank / Moat",
          detail: isNumberOneLeader
            ? "#1 Leader (" + capStr + (largestCompetitor ? " >= " + largestCompetitor.ticker + " " + peerCapStr : "") + ")"
            : largestCompetitor
              ? "Trails " + largestCompetitor.ticker + " by " + competitorSizeRatio.toFixed(2) + "x" + (leadsOrTier1Moat ? " (Tier-1 moat < 3.5x)" : " (no #1 lead / moat)")
              : "Trails sector leader",
          pass: leadsOrTier1Moat
        },
        {
          label: "Profitability",
          detail: profitOk ? "Profitable / clear path" : "Unproven unit economics",
          pass: profitOk
        }
      ]
    };

    var disqualifyingLetters = [];
    if (!fPass) disqualifyingLetters.push("F");
    if (!lPass) disqualifyingLetters.push("L");
    if (!iPass) disqualifyingLetters.push("I");
    if (!pPass) disqualifyingLetters.push("P");

    var greenCount = [fPass, lPass, iPass, pPass].filter(Boolean).length;
    return {
      fPass: fPass,
      lPass: lPass,
      iPass: iPass,
      pPass: pPass,
      allGreen: greenCount === 4,
      greenCount: greenCount,
      largestCompetitor: largestCompetitor,
      competitorSizeRatio: competitorSizeRatio,
      isCompetitor10xLarger: isCompetitor10xLarger,
      isNumberOneLeader: isNumberOneLeader,
      disqualifyingLetters: disqualifyingLetters,
      fReason: fReason,
      lReason: lReason,
      iReason: iReason,
      pReason: pReason,
      pillars: [fPillar, lPillar, iPillar, pPillar]
    };
  }

  function formatMarketCapBillions(billions) {
    var val = number(billions);
    if (!Number.isFinite(val) || val <= 0) return "—";
    if (val >= 1000) {
      var trillions = val / 1000;
      return "$" + (trillions >= 10 ? trillions.toFixed(1) : trillions.toFixed(2)) + "T";
    }
    return "$" + (val >= 100 ? Math.round(val).toLocaleString() : Number(val.toFixed(1)).toLocaleString()) + "B";
  }

  function getFlipCardData(assetKey, marketData, portfolioEntries, liveQuoteOverride) {
    var upper = String(assetKey || "").trim().toUpperCase();
    var profile = FLIP_PROFILES[upper];
    var asset = ASSETS.filter(function (a) { return a.key === upper; })[0] || null;
    if (!profile && !asset) return null;

    var mData = marketData || {};
    var record = mData[upper] || {};
    var indicators = record.indicators || {};
    var cryptoCaps = mData.cryptoMarketCaps || {};

    var baseFlip = profile ? profile.flip : {
      cashBillions: 10,
      totalDebtBillions: 5,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 10,
      annualEmissionRatePercent: 1.5,
      emissionSustainable: true,
      financialNotes: "Review balance sheet survival runway.",
      founderLedOrAligned: true,
      insiderOwnershipPercent: 5,
      leadershipNotes: "Review leadership skin in the game.",
      leadershipPass: true,
      industryCategory: "AI & Compute Infrastructure",
      tuesdayToWednesdayPass: true,
      industryNotes: "Review Tuesday-to-Wednesday mission-critical status.",
      candidateMarketCapBillions: 50,
      competitors: [],
      dominantTier1MoatOverride: false,
      moatDescription: "Compare market cap against sector #1 leader.",
      profitableOrClearPath: true
    };

    var flip = Object.assign({}, baseFlip);
    if (record.marketCapBillions && Number.isFinite(record.marketCapBillions) && record.marketCapBillions > 0) {
      flip.candidateMarketCapBillions = record.marketCapBillions;
    } else if (cryptoCaps[upper] && Number.isFinite(cryptoCaps[upper]) && cryptoCaps[upper] > 0) {
      flip.candidateMarketCapBillions = cryptoCaps[upper];
    }

    flip.competitors = (Array.isArray(baseFlip.competitors) ? baseFlip.competitors : []).map(function (peer) {
      var peerTicker = String(peer.ticker || "").toUpperCase();
      var livePeerCap = cryptoCaps[peerTicker];
      return {
        name: peer.name,
        ticker: peer.ticker,
        marketCapBillions: Number.isFinite(livePeerCap) && livePeerCap > 0 ? livePeerCap : peer.marketCapBillions
      };
    });

    var assetClass = profile ? profile.assetClass : (asset && asset.type === "crypto" ? "CRYPTO" : "STOCK");
    var evaluation = evaluateFlipScorecard(assetClass, flip);

    var livePrice = liveQuoteOverride && Number.isFinite(number(liveQuoteOverride.price)) && number(liveQuoteOverride.price) > 0
      ? number(liveQuoteOverride.price)
      : (Number.isFinite(number(indicators.current)) && number(indicators.current) > 0
        ? number(indicators.current)
        : (profile ? profile.defaultPrice : null));

    var currency = (asset && asset.currency) || (profile && profile.currency) || "USD";
    var inPortfolio = Array.isArray(portfolioEntries) && portfolioEntries.some(function (entry) {
      return String(entry && entry.ticker || "").trim().toUpperCase() === upper && parseNumericField(entry.amountBought) > 0;
    });

    var slug = record.slug || (asset && asset.slug);
    var quoteUrl = slug
      ? "https://coinmarketcap.com/currencies/" + encodeURIComponent(slug) + "/"
      : (asset && asset.quoteUrl) || "";

    return {
      key: upper,
      ticker: profile ? profile.ticker : upper,
      name: (liveQuoteOverride && liveQuoteOverride.name) || (profile && profile.name) || (asset && asset.name) || upper,
      assetClass: assetClass,
      sectorTag: (profile && profile.sectorTag) || "Market Asset",
      currency: currency,
      currentPrice: livePrice,
      currentPriceText: formatPrice(livePrice, currency),
      marketCapBillions: flip.candidateMarketCapBillions,
      marketCapText: formatMarketCapBillions(flip.candidateMarketCapBillions),
      inPortfolio: inPortfolio,
      sourceLabel: (liveQuoteOverride && liveQuoteOverride.sourceLabel) || "Institutional F-L-I-P + Shortlist Snapshot",
      url: (asset && asset.url) || "",
      quoteUrl: quoteUrl,
      flip: flip,
      evaluation: evaluation
    };
  }

  function fetchFlipLiveQuote(assetKey, marketData) {
    var upper = String(assetKey || "").trim().toUpperCase();
    var asset = ASSETS.filter(function (a) { return a.key === upper; })[0];
    if (!asset) return Promise.resolve(null);

    if (asset.type === "crypto" && asset.symbol) {
      return cryptoLatestPrice(asset.symbol).then(function (price) {
        return {
          price: price,
          sourceLabel: "Institutional F-L-I-P + Live Binance Quote"
        };
      }).catch(function () {
        var existing = marketData && marketData[upper] && marketData[upper].indicators && marketData[upper].indicators.current;
        return Number.isFinite(existing) ? { price: existing, sourceLabel: "Institutional F-L-I-P + Shortlist Snapshot" } : null;
      });
    }

    if (asset.yahooSymbol) {
      var chartUrl = "https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(asset.yahooSymbol) + "?range=5d&interval=1d";
      var proxyUrl = "https://api.allorigins.win/raw?url=" + encodeURIComponent(chartUrl);
      return requestJson(proxyUrl).then(function (payload) {
        var meta = payload && payload.chart && Array.isArray(payload.chart.result) && payload.chart.result[0] && payload.chart.result[0].meta;
        var price = meta && number(meta.regularMarketPrice);
        if (!Number.isFinite(price) || price <= 0) throw new Error("Invalid Yahoo quote");
        return {
          price: price,
          sourceLabel: "Institutional F-L-I-P + Live Yahoo Finance Quote"
        };
      }).catch(function () {
        var existing = marketData && marketData[upper] && marketData[upper].indicators && marketData[upper].indicators.current;
        return Number.isFinite(existing) ? { price: existing, sourceLabel: "Institutional F-L-I-P + Shortlist Snapshot" } : null;
      });
    }

    var fallbackPrice = marketData && marketData[upper] && marketData[upper].indicators && marketData[upper].indicators.current;
    return Promise.resolve(
      Number.isFinite(fallbackPrice)
        ? { price: fallbackPrice, sourceLabel: "Institutional F-L-I-P + Moneyweb NAV" }
        : null
    );
  }

  var api = {
    ASSETS: ASSETS,
    COMMON_CRYPTO_NAMES: COMMON_CRYPTO_NAMES,
    CRYPTO_PREDICTION_PROFILES: CRYPTO_PREDICTION_PROFILES,
    FLIP_PROFILES: FLIP_PROFILES,
    MONEY_MARKET_BASELINES: MONEY_MARKET_BASELINES,
    PORTFOLIO_COOKIE_KEY: PORTFOLIO_COOKIE_KEY,
    PREDICTIONS_CACHE_KEY: PREDICTIONS_CACHE_KEY,
    STOCK_FNG: STOCK_FNG,
    TOP_CRYPTO_KEYS: TOP_CRYPTO_KEYS,
    USD_ZAR_CACHE_KEY: USD_ZAR_CACHE_KEY,
    assetIconText: assetIconText,
    build3dPieSvg: build3dPieSvg,
    buildMoneyMarketPayload: buildMoneyMarketPayload,
    calculateCryptoPrediction: calculateCryptoPrediction,
    calculatePredictionPortfolioTotals: calculatePredictionPortfolioTotals,
    calculatePredictionPortfolioValues: calculatePredictionPortfolioValues,
    calculateIndicators: calculateIndicators,
    cryptoLatestPrice: cryptoLatestPrice,
    currentDayKey: currentDayKey,
    currentPriceClass: currentPriceClass,
    displayPercent: displayPercent,
    evaluateFlipScorecard: evaluateFlipScorecard,
    evaluatePredictionsOnPriceCheck: evaluatePredictionsOnPriceCheck,
    fetchFlipLiveQuote: fetchFlipLiveQuote,
    fetchMarketSnapshot: fetchMarketSnapshot,
    fetchPortfolioPrices: fetchPortfolioPrices,
    fetchUsdZarOpeningRate: fetchUsdZarOpeningRate,
    formatMarketCapBillions: formatMarketCapBillions,
    formatPrice: formatPrice,
    getFearGreed: getFearGreed,
    getFlipCardData: getFlipCardData,
    getStockFearGreed: getStockFearGreed,
    ma200ValueClass: ma200ValueClass,
    normalizePortfolioEntry: normalizePortfolioEntry,
    parseMoneywebGraph: parseMoneywebGraph,
    parsePortfolioCsv: parsePortfolioCsv,
    parseStockFearGreed: parseStockFearGreed,
    parseStooqCsv: parseStooqCsv,
    parseUsdZarYahooOpen: parseUsdZarYahooOpen,
    parseYahooChart: parseYahooChart,
    percentBelowHigh: percentBelowHigh,
    percentClass: percentClass,
    readPortfolioCookie: readPortfolioCookie,
    readPredictionsSnapshot: readPredictionsSnapshot,
    readUsdZarDailyCache: readUsdZarDailyCache,
    resolveAssetFearGreed: resolveAssetFearGreed,
    resolveCoinName: resolveCoinName,
    savePredictionsSnapshot: savePredictionsSnapshot,
    saveUsdZarDailyCache: saveUsdZarDailyCache,
    sentiment: sentiment,
    serializePortfolioCsv: serializePortfolioCsv,
    stockFearGreedLabel: stockFearGreedLabel,
    summarizePortfolio: summarizePortfolio,
    writePortfolioCookie: writePortfolioCookie
  };

  root.InvestDummiesCore = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof document !== "undefined" && !document.querySelector("app-root")) {
    var refreshBtn = document.getElementById("refresh");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        root.forceRefresh = true;
        load().finally(function () { root.forceRefresh = false; });
      });
      load();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
