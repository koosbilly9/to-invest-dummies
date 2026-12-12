# Invest like a dummy

A static, single-page Angular market snapshot for BTC, ETH, XRP, the S&P 500, Nasdaq 100, Coronation Top 20, Google, Apple, Microsoft, Amazon, Nvidia, Coca-Cola, Meta, Nokia, Strategy/MicroStrategy, STRC, SHAZ, Micron, and Vertiv.

## Bun

Bun is the JavaScript runtime and package manager used for this project. It runs scripts from `package.json`, executes the tests, and replaces `npm` for the common project commands.

### Most-used commands

- `bun install` - Install dependencies from `package.json`.
- `bun run start` - Start the Angular development server.
- `bun test tests/*.test.mjs` - Run all application and Worker tests.
- `bun run build` - Build the Angular application and copy the deployable files to the project root.
- `bun x wrangler dev` - Run the Cloudflare Worker locally.
- `bun x wrangler deploy` - Deploy the Cloudflare Worker.
- `bun pm ls` - Show installed dependencies.
- `bun --version` - Print the installed Bun version.

## Data and indicators

- Crypto prices: CoinMarketCap (`BTC`, `ETH`, `XRP`, with Binance spot ticker fallback). Crypto history: Binance daily candles (`BTCUSDT`, `ETHUSDT`, `XRPUSDT`).
- Index & US stock history: Yahoo Finance (`^GSPC`, `^NDX`, `GOOGL`, `AAPL`, `MSFT`, `AMZN`, `NVDA`, `KO`, `META`, `NOK`, `MSTR`, `STRC`, `SHAZ`, `MU`, `VRT` chart API and history page fallback) and Stooq (`^spx`, `^ndx`, `googl.us`, `aapl.us`, `msft.us`, `amzn.us`, `nvda.us`, `ko.us`, `meta.us`, `nok.us`, `mstr.us`, `strc.us`, `shaz.us`, `mu.us`, `vrt.us` free daily CSV feed).
- Coronation Top 20 history: Moneyweb / ProfileData five-year daily unit trust NAV feed (`CNTF`, converted from South African cents per unit to `ZAR`).
- Global money vs. hard assets pie chart: `GET /api/money-market` on `cloudflare/worker.js` serves Global Fiat M2 (`$103.9T`), Gold (`$24.6T`), Silver (`$2.3T`), and live total cryptocurrency market cap from CoinGecko `/api/v3/global` (`$2.0T` fallback), cached for 1 hour via `caches.default` and rendered as a 3D stepped SVG pie chart.
- Fear/greed: Alternative.me's crypto index for crypto, and [FearGreedChart.com](https://feargreedchart.com/api-docs) (`GET /api/?action=all`) for stocks and stock indices (`S&P 500`, `Nasdaq 100`, and all `stock` rows).
- Oversold/overbought: RSI(14), under 30/over 70. Bull/bear: latest completed close above/below its 200-day simple moving average.
- Five-year high/low: highest daily candle high and lowest daily candle low over the available five-year history.
- MA200: the latest completed close's 200-day simple moving average. % below: the percentage current price is below the available five-year high.

## Build, deploy, and refresh

Run `bun run build` to compile the Angular single-page application (`src/app/app.component.ts`), which also preserves root static hosting compatibility. It uses the `to-invest-dummies` Worker in `cloudflare/worker.js` for market-data requests. From this project root, run `bun x wrangler deploy`, then reload the page or press **Refresh data**. The Worker has its own `CMC_RATE_LIMITER` binding and supports an optional `CMC_KEY` secret.

The Worker permits the GitHub Pages origin, local `http://localhost:4200` / `http://127.0.0.1:4200` dev origins (with a `/worker-api` proxy in `proxy.conf.json` for `bun run start`), and the opaque `null` origin used by local `file://` previews. It only returns public market data, and requests remain rate-limited; `null` is not an authentication mechanism. Market data is cached upstream and in each browser for one hour.

## Tests

Run `bun test tests/*.test.mjs`.
