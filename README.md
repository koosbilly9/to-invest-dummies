# Invest like a dummy

A static, single-page Angular market snapshot for BTC, ETH, XRP, SOL, the S&P 500, Nasdaq 100, Coronation Top 20, Google, Apple, Microsoft, Amazon, Nvidia, and Coca-Cola.

## Data and indicators

- Crypto prices: CoinMarketCap (`BTC`, `ETH`, `XRP`, `SOL`, with Binance spot ticker fallback). Crypto history: Binance daily candles (`BTCUSDT`, `ETHUSDT`, `XRPUSDT`, `SOLUSDT`).
- Index & US stock history: Yahoo Finance (`^GSPC`, `^NDX`, `GOOGL`, `AAPL`, `MSFT`, `AMZN`, `NVDA`, `KO` chart API and history page fallback) and Stooq (`^spx`, `^ndx`, `googl.us`, `aapl.us`, `msft.us`, `amzn.us`, `nvda.us`, `ko.us` free daily CSV feed).
- Coronation Top 20 history: Moneyweb / ProfileData five-year daily unit trust NAV feed (`CNTF`, converted from South African cents per unit to `ZAR`).
- Global money vs. hard assets pie chart: `GET /api/money-market` on `cloudflare/worker.js` serves Global Fiat M2 (`$103.9T`), Gold (`$24.6T`), Silver (`$2.3T`), and live total cryptocurrency market cap from CoinGecko `/api/v3/global` (`$2.0T` fallback), cached for 1 hour via `caches.default` and rendered as a 3D stepped SVG pie chart.
- Fear/greed: Alternative.me's crypto index, shown for crypto only.
- Oversold/overbought: RSI(14), under 30/over 70. Bull/bear: latest completed close above/below its 200-day simple moving average.
- Five-year high/low: highest daily candle high and lowest daily candle low over the available five-year history.
- MA200: the latest completed close's 200-day simple moving average. % below: the percentage current price is below the available five-year high.

## Build, deploy, and refresh

Run `bun run build` to compile the Angular single-page application (`src/app/app.component.ts`), which also preserves root static hosting compatibility. It uses the `to-invest-dummies` Worker in `cloudflare/worker.js` for market-data requests. From this project root, run `bun x wrangler deploy`, then reload the page or press **Refresh data**. The Worker has its own `CMC_RATE_LIMITER` binding and supports an optional `CMC_KEY` secret.

The Worker permits the GitHub Pages origin, local `http://localhost:4200` / `http://127.0.0.1:4200` dev origins (with a `/worker-api` proxy in `proxy.conf.json` for `bun run start`), and the opaque `null` origin used by local `file://` previews. It only returns public market data, and requests remain rate-limited; `null` is not an authentication mechanism. Market data is cached upstream and in each browser for one hour.

## Tests

Run `bun test tests/*.test.mjs`.
