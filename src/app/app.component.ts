import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  ViewEncapsulation,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

declare global {
  interface Window {
    InvestDummiesCore: any;
  }
}

const getCore = (): any =>
  (globalThis as any).InvestDummiesCore || (window as any).InvestDummiesCore;

export interface AssetConfig {
  key: string;
  name: string;
  type: 'crypto' | 'index' | 'fund' | 'stock';
  symbol?: string;
  ticker?: string;
  yahooSymbol?: string;
  stooqSymbol?: string;
  moneywebCode?: string;
  currency: string;
  url: string;
  slug?: string;
  quoteUrl?: string;
}

export interface AssetIndicators {
  current?: number | null;
  high?: number | null;
  low?: number | null;
  ma200?: number | null;
  rsi?: number | null;
  cycle?: 'Bull' | 'Bear' | null;
}

export interface AssetRecord {
  slug?: string;
  error?: string;
  indicators?: AssetIndicators;
}

export interface MoneyMarketItem {
  name: string;
  valueTrillions: number;
  sharePercent: number;
  color: string;
}

export interface MoneyMarketPayload {
  updatedAt: string;
  totalTrillions: number;
  assets: MoneyMarketItem[];
}

export interface AssetRowView {
  key: string;
  iconText: string;
  name: string;
  url: string;
  tickerHref: string;
  error: string;
  flipPass: boolean;
  flipScoreText: string;
  lowText: string;
  currentText: string;
  currentClass: string;
  percentBelowText: string;
  percentBelowClass: string;
  highText: string;
  ma200Text: string;
  ma200Class: string;
  showFearGreed: boolean;
  fearGreedValue: number | null;
  fearGreedLabel: string;
  cycleText: string;
  cycleClass: string;
}

export interface FlipCompetitorPeer {
  name: string;
  ticker: string;
  marketCapBillions: number;
}

export interface FlipPillarCheckView {
  label: string;
  detail: string;
  pass: boolean;
}

export interface FlipPillarView {
  letter: 'F' | 'L' | 'I' | 'P';
  title: string;
  meaning: string;
  formula: string;
  pass: boolean;
  reason: string;
  note: string;
  checks: FlipPillarCheckView[];
}

export interface FlipEvaluationView {
  fPass: boolean;
  lPass: boolean;
  iPass: boolean;
  pPass: boolean;
  allGreen: boolean;
  greenCount: number;
  largestCompetitor: FlipCompetitorPeer | null;
  competitorSizeRatio: number;
  isCompetitor10xLarger: boolean;
  isNumberOneLeader: boolean;
  disqualifyingLetters: string[];
  fReason: string;
  lReason: string;
  iReason: string;
  pReason: string;
  pillars: FlipPillarView[];
}

export interface FlipCardView {
  key: string;
  ticker: string;
  name: string;
  assetClass: 'CRYPTO' | 'STOCK' | 'INDEX' | 'FUND';
  sectorTag: string;
  currency: string;
  currentPrice: number | null;
  currentPriceText: string;
  marketCapBillions: number;
  marketCapText: string;
  inPortfolio: boolean;
  sourceLabel: string;
  url: string;
  quoteUrl: string;
  flip: {
    financialNotes: string;
    leadershipNotes: string;
    industryCategory: string;
    industryNotes: string;
    moatDescription: string;
    candidateMarketCapBillions: number;
  };
  evaluation: FlipEvaluationView;
}

export interface PortfolioEntry {
  id?: number;
  date: string;
  exchange: string;
  ticker: string;
  priceBought: number | string;
  amountBought: number | string;
}

export interface PortfolioSummaryRowView {
  name: string;
  ticker: string;
  iconText: string;
  isUnlisted: boolean;
  amountText: string;
  currentPriceText: string;
  currentValueText: string;
  exchangeRateText: string;
  randValueText: string;
}

export interface PredictionHorizonView {
  key: 'bear1y' | 'bear3y' | 'bear5y' | 'bull1y' | 'bull3y' | 'bull5y';
  toneClass: 'negative' | 'positive';
  priceText: string;
  pctText: string;
  portfolioUsdText: string;
  portfolioZarText: string;
}

export interface PredictionHorizonTotalView {
  key: PredictionHorizonView['key'];
  usdText: string;
  zarText: string;
}

export interface PredictionRowView {
  key: string;
  name: string;
  iconText: string;
  currentText: string;
  cycleText: string;
  cycleClass: string;
  hasPortfolioHolding: boolean;
  holdingAmountText: string;
  horizons: PredictionHorizonView[];
  deltaBadgeText: string;
  deltaSubText: string;
  deltaClass: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="page">
      <header>
        <div class="brand">
          <span class="mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M5 18V11m7 7V5m7 13v-9"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
              />
            </svg>
          </span>
          Invest simply
        </div>
        <div class="header-actions">
          <input
            #csvFileInput
            id="portfolio-csv-input"
            type="file"
            accept=".csv,text/csv"
            class="sr-only"
            (change)="onCsvFileSelected($event)"
          />
          <div class="upload-trigger-wrap">
            <button
              id="upload-csv-btn"
              type="button"
              class="btn-secondary"
              interestfor="csv-format-tooltip"
              aria-describedby="csv-format-tooltip"
              (mouseenter)="setTooltipOpen(true)"
              (mouseleave)="setTooltipOpen(false)"
              (focus)="setTooltipOpen(true)"
              (blur)="setTooltipOpen(false)"
              (keydown.escape)="setTooltipOpen(false)"
              (click)="setTooltipOpen(false); csvFileInput.click()"
            >
              Upload CSV
            </button>
            <div
              id="csv-format-tooltip"
              popover="hint"
              role="tooltip"
              class="csv-tooltip"
              [class.is-visible]="tooltipOpen()"
            >
              <div class="csv-tooltip-title">
                Expected CSV columns &amp; example:
              </div>
              <pre class="csv-tooltip-code">date, exchange, ticker, $ price bought, amount bought
2025-11-10, Binance, BTC, $68500.00, 0.25
2026-01-15, Coinbase, ETH, $2650.50, 2.5
2026-03-01, Kraken, SOL, $145.00, 12</pre>
            </div>
          </div>
          <button
            id="display-portfolio-btn"
            type="button"
            [disabled]="!hasPortfolio()"
            [attr.aria-expanded]="portfolioVisible()"
            (click)="togglePortfolio()"
          >
            {{ portfolioVisible() ? 'Hide portfolio' : 'Display portfolio' }}
          </button>
          <button
            id="download-csv-btn"
            type="button"
            [disabled]="!hasPortfolio()"
            (click)="exportPortfolioCsv()"
          >
            Download CSV
          </button>
          <button
            id="refresh"
            type="button"
            [disabled]="loading()"
            (click)="refresh(true)"
          >
            Refresh data
          </button>
        </div>
      </header>
      <main>
        <section class="hero">
          <div class="eyebrow">A plain-English market snapshot</div>
          <h1>Invest like a dummy</h1>
          <p>
            A few familiar assets, a handful of useful signals, and no
            complicated dashboard. Learn what the numbers say before you make
            your own decisions.
          </p>
          <div class="intro-note">
            <strong>Not advice.</strong> Indicators describe recent data; they
            do not predict what happens next.
          </div>
        </section>

        @if (portfolioNotice()) {
          <div class="portfolio-banner" id="portfolio-banner" role="status">
            <span>{{ portfolioNotice() }}</span>
          </div>
        }

        @if (portfolioVisible() && hasPortfolio()) {
          <section
            class="board portfolio-board"
            id="portfolio-board"
            aria-labelledby="portfolio-heading"
          >
            <div class="board-head">
              <div>
                <h2 id="portfolio-heading">Crypto portfolio</h2>
                <div class="asset-sub">
                  Saved in browser cookie · Unlisted tickers fetch live prices
                  for this portfolio view only
                </div>
              </div>
              <div
                class="tabs-list"
                role="tablist"
                focusgroup="tablist nomemory"
                aria-label="Portfolio views"
              >
                <button
                  type="button"
                  role="tab"
                  id="portfolio-tab-summary"
                  class="tab-btn"
                  [attr.aria-selected]="activePortfolioTab() === 'summary'"
                  [attr.focusgroupstart]="
                    activePortfolioTab() === 'summary' ? '' : null
                  "
                  (click)="selectPortfolioTab('summary')"
                >
                  Summary
                </button>
                <button
                  type="button"
                  role="tab"
                  id="portfolio-tab-edit"
                  class="tab-btn"
                  [attr.aria-selected]="activePortfolioTab() === 'edit'"
                  [attr.focusgroupstart]="
                    activePortfolioTab() === 'edit' ? '' : null
                  "
                  (click)="selectPortfolioTab('edit')"
                >
                  CSV values ({{ savedPortfolio().length }})
                </button>
              </div>
            </div>

            <div class="tabpanels-stack">
              <div
                role="tabpanel"
                id="portfolio-panel-summary"
                aria-labelledby="portfolio-tab-summary"
                [attr.tabindex]="activePortfolioTab() === 'summary' ? 0 : null"
                [hidden]="activePortfolioTab() !== 'summary'"
              >
                <div class="tabpanel-body">
                  <div
                    class="table-scroll"
                    tabindex="0"
                    role="region"
                    aria-label="Portfolio summary by coin"
                  >
                    <table class="portfolio-table">
                      <thead>
                        <tr>
                          <th scope="col">Coin name</th>
                          <th scope="col">Current price</th>
                          <th scope="col">Ticker</th>
                          <th scope="col">Amount</th>
                          <th scope="col">Current value</th>
                          <th scope="col">Exchange rate</th>
                          <th scope="col">Rand value</th>
                        </tr>
                      </thead>
                      <tbody id="portfolio-summary-rows">
                        @for (
                          item of portfolioSummaryView().rows;
                          track item.ticker
                        ) {
                          <tr>
                            <td>
                              <div class="asset">
                                <span class="coin-icon">{{
                                  item.iconText
                                }}</span>
                                <div>
                                  <div class="asset-name">{{ item.name }}</div>
                                  @if (item.isUnlisted) {
                                    <div class="asset-sub">
                                      Portfolio-only live quote
                                    </div>
                                  }
                                </div>
                              </div>
                            </td>
                            <td class="value">{{ item.currentPriceText }}</td>
                            <td class="value">{{ item.ticker }}</td>
                            <td class="value">{{ item.amountText }}</td>
                            <td class="value portfolio-val">
                              {{ item.currentValueText }}
                            </td>
                            <td class="value">{{ item.exchangeRateText }}</td>
                            <td class="value portfolio-val">
                              {{ item.randValueText }}
                            </td>
                          </tr>
                        }
                      </tbody>
                      <tfoot>
                        <tr class="portfolio-total-row">
                          <th scope="row" colspan="4">Total current value</th>
                          <td class="value portfolio-val" id="portfolio-total">
                            {{ portfolioSummaryView().totalCurrentValueText }}
                          </td>
                          <td class="value">
                            {{ portfolioSummaryView().usdZarRateText }}
                          </td>
                          <td
                            class="value portfolio-val"
                            id="portfolio-total-zar"
                          >
                            {{ portfolioSummaryView().totalRandValueText }}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>

              <div
                role="tabpanel"
                id="portfolio-panel-edit"
                aria-labelledby="portfolio-tab-edit"
                [hidden]="activePortfolioTab() !== 'edit'"
              >
                <div class="tabpanel-body">
                  <div
                    class="table-scroll"
                    role="region"
                    aria-label="Editable portfolio CSV rows"
                  >
                    <table class="portfolio-table portfolio-edit-table">
                      <thead>
                        <tr>
                          <th scope="col">Date</th>
                          <th scope="col">Exchange</th>
                          <th scope="col">Ticker</th>
                          <th scope="col">$ Price bought</th>
                          <th scope="col">Amount bought</th>
                          <th scope="col">Action</th>
                        </tr>
                      </thead>
                      <tbody id="portfolio-edit-rows">
                        @for (
                          row of editablePortfolio();
                          track row.id ?? $index;
                          let i = $index
                        ) {
                          <tr>
                            <td>
                              <input
                                type="text"
                                class="table-input"
                                [attr.aria-label]="'Date for row ' + (i + 1)"
                                [value]="row.date"
                                (input)="updateEditableRow(i, 'date', $event)"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                class="table-input"
                                [attr.aria-label]="
                                  'Exchange for row ' + (i + 1)
                                "
                                [value]="row.exchange"
                                (input)="
                                  updateEditableRow(i, 'exchange', $event)
                                "
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                class="table-input table-input-ticker"
                                [attr.aria-label]="'Ticker for row ' + (i + 1)"
                                [value]="row.ticker"
                                (input)="updateEditableRow(i, 'ticker', $event)"
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                step="any"
                                min="0"
                                class="table-input table-input-num"
                                [attr.aria-label]="
                                  'USD price bought for row ' + (i + 1)
                                "
                                [value]="row.priceBought"
                                (input)="
                                  updateEditableRow(i, 'priceBought', $event)
                                "
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                step="any"
                                min="0"
                                class="table-input table-input-num"
                                [attr.aria-label]="
                                  'Amount bought for row ' + (i + 1)
                                "
                                [value]="row.amountBought"
                                (input)="
                                  updateEditableRow(i, 'amountBought', $event)
                                "
                              />
                            </td>
                            <td>
                              <button
                                type="button"
                                class="btn-small btn-danger"
                                [attr.aria-label]="'Remove row ' + (i + 1)"
                                (click)="removeEditableRow(i)"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                  <div class="portfolio-edit-actions">
                    <div class="edit-actions-left">
                      <button
                        type="button"
                        id="add-portfolio-row-btn"
                        (click)="addEditableRow()"
                      >
                        + Add row
                      </button>
                    </div>
                    <div class="edit-actions-right">
                      <button
                        type="button"
                        id="save-portfolio-btn"
                        class="btn-primary"
                        (click)="saveEditedPortfolio()"
                      >
                        Save to cookie
                      </button>
                      <button
                        type="button"
                        id="export-portfolio-btn"
                        (click)="exportPortfolioCsv()"
                      >
                        Export to CSV
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        }

        <section class="board" aria-labelledby="market-heading">
          <div class="board-head">
            <h2 id="market-heading">The short list</h2>
            <div class="updated" id="updated" role="status">
              {{ updatedText() }}
            </div>
          </div>
          <div
            class="table-scroll"
            tabindex="0"
            role="region"
            aria-labelledby="market-heading"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Asset</th>
                  <th scope="col">5y low</th>
                  <th scope="col">Current price</th>
                  <th scope="col">% &lt; 5y high</th>
                  <th scope="col">5y high</th>
                  <th scope="col">MA 200 Dy</th>
                  <th scope="col">Fear / greed</th>
                  <th scope="col">Cycle</th>
                </tr>
              </thead>
              <tbody id="assets">
                @if (!hasLoaded()) {
                  <tr>
                    <td colspan="8" class="message">
                      Loading prices and indicators…
                    </td>
                  </tr>
                } @else {
                  @for (row of assetRows(); track row.key) {
                    <tr>
                      <td
                        class="asset-flip-cell"
                        [class.flip-cell-pass]="row.flipPass"
                        [class.flip-cell-fail]="!row.flipPass"
                      >
                        <button
                          type="button"
                          class="asset-flip-trigger"
                          [attr.aria-label]="
                            'Open F-L-I-P scorecard for ' +
                            row.name +
                            ' (' +
                            row.flipScoreText +
                            ')'
                          "
                          [title]="
                            'Click to view F-L-I-P scorecard (' +
                            row.flipScoreText +
                            ')'
                          "
                          (click)="openFlipCard(row.key)"
                        >
                          <div class="asset">
                            <span
                              class="coin-icon"
                              [class.flip-pass]="row.flipPass"
                              [class.flip-fail]="!row.flipPass"
                              >{{ row.iconText }}</span
                            >
                            <div>
                              <div class="asset-name">{{ row.name }}</div>
                              <div class="asset-sub">
                                {{ row.key }}
                                @if (row.error) {
                                  <div class="asset-sub">{{ row.error }}</div>
                                }
                              </div>
                            </div>
                          </div>
                        </button>
                      </td>
                      <td class="value">{{ row.lowText }}</td>
                      <td class="value current-price" [class]="row.currentClass">
                        {{ row.currentText }}
                      </td>
                      <td class="value" [class]="row.percentBelowClass">
                        {{ row.percentBelowText }}
                      </td>
                      <td class="value">{{ row.highText }}</td>
                      <td class="value" [class]="row.ma200Class">
                        {{ row.ma200Text }}
                      </td>
                      <td>
                        @if (row.showFearGreed) {
                          <span class="value">{{ row.fearGreedValue }}</span>
                          <div class="asset-sub">{{ row.fearGreedLabel }}</div>
                        } @else {
                          —
                        }
                      </td>
                      <td [class]="row.cycleClass">{{ row.cycleText }}</td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>
          <div class="message" id="notice" role="status">{{ notice() }}</div>
          <div class="legend" aria-label="Indicator definitions">
            <span>
              <i class="dot" aria-hidden="true"></i> Current price below MA 200
              Dy / F-L-I-P qualified (4/4)
            </span>
            <span>
              <i class="dot red" aria-hidden="true"></i> F-L-I-P disqualified
              (&lt;4/4) — click asset badge to inspect
            </span>
            <span>
              <i class="dot orange" aria-hidden="true"></i> Within 10% of 5y
              high
            </span>
          </div>
        </section>

        <section
          class="board"
          id="predictions-board"
          aria-labelledby="predictions-heading"
        >
          <div class="board-head">
            <div>
              <h2 id="predictions-heading">
                Top 3 crypto bear &amp; bull price predictions
              </h2>
              <div class="asset-sub">
                1-year, 3-year, and 5-year quantile &amp; cycle-channel
                projections anchored to live price, MA 200 Dy, and 5-year
                volatility
              </div>
            </div>
            <div class="updated" id="predictions-updated" role="status">
              {{ predictionsStatusText() }}
            </div>
          </div>
          <div
            class="table-scroll"
            tabindex="0"
            role="region"
            aria-labelledby="predictions-heading"
          >
            <table class="predictions-table">
              <thead>
                <tr>
                  <th scope="col">Asset</th>
                  <th scope="col">1Y Bear</th>
                  <th scope="col">3Y Bear</th>
                  <th scope="col">5Y Bear</th>
                  <th scope="col">1Y Bull</th>
                  <th scope="col">3Y Bull</th>
                  <th scope="col">5Y Bull</th>
                  <th scope="col">Worker Check &Delta;</th>
                </tr>
              </thead>
              <tbody id="predictions-rows">
                @if (!hasLoaded()) {
                  <tr>
                    <td colspan="8" class="message">
                      Calculating 1Y, 3Y, and 5Y bear &amp; bull predictions…
                    </td>
                  </tr>
                } @else {
                  @for (pred of predictionRows(); track pred.key) {
                    <tr>
                      <th scope="row" class="row-header">
                        <div class="asset">
                          <span class="coin-icon">{{ pred.iconText }}</span>
                          <div>
                            <div class="asset-name">{{ pred.name }}</div>
                            <div class="asset-sub">
                              {{ pred.key }} · Now {{ pred.currentText }} ·
                              <span [class]="pred.cycleClass">{{
                                pred.cycleText
                              }}</span>
                            </div>
                            @if (pred.hasPortfolioHolding) {
                              <div class="asset-sub">
                                Portfolio: {{ pred.holdingAmountText }}
                                {{ pred.key }}
                              </div>
                            }
                          </div>
                        </div>
                      </th>
                      @for (h of pred.horizons; track h.key) {
                        <td class="value">
                          <div class="pred-price" [class]="h.toneClass">
                            {{ h.priceText }}
                          </div>
                          <div class="asset-sub">{{ h.pctText }}</div>
                          @if (pred.hasPortfolioHolding) {
                            <div class="pred-portfolio">
                              <div class="pred-portfolio-usd">
                                {{ h.portfolioUsdText }}
                              </div>
                              <div class="pred-portfolio-zar">
                                {{ h.portfolioZarText }}
                              </div>
                            </div>
                          }
                        </td>
                      }
                      <td class="value">
                        <span class="sentiment" [class]="pred.deltaClass">
                          {{ pred.deltaBadgeText }}
                        </span>
                        @if (pred.deltaSubText) {
                          <div class="asset-sub">{{ pred.deltaSubText }}</div>
                        }
                      </td>
                    </tr>
                  }
                }
              </tbody>
              @if (hasLoaded() && predictionPortfolioTotals(); as totals) {
                <tfoot id="predictions-totals">
                  <tr class="portfolio-total-row predictions-total-row">
                    <th scope="row">Total portfolio</th>
                    @for (total of totals; track total.key) {
                      <td class="value">
                        <div class="pred-total-usd">{{ total.usdText }}</div>
                        <div class="pred-total-zar">{{ total.zarText }}</div>
                      </td>
                    }
                    <td class="value">—</td>
                  </tr>
                </tfoot>
              }
            </table>
          </div>
          <div class="legend" aria-label="Prediction model notes">
            <span>
              <i class="dot red" aria-hidden="true"></i> Bear targets:
              historical downside drawdown &amp; 5y support quantiles
            </span>
            <span>
              <i class="dot" aria-hidden="true"></i> Bull targets: historical
              log-drift &amp; cycle expansion quantiles
            </span>
            @if (hasPortfolio()) {
              <span>
                <i class="dot portfolio-dot" aria-hidden="true"></i> Portfolio
                values: loaded holding at each target price (USD &amp; ZAR)
              </span>
            }
          </div>
        </section>

        <section class="board" aria-labelledby="money-market-heading">
          <div class="board-head">
            <div>
              <h2 id="money-market-heading">Global money vs. hard assets</h2>
              <div class="asset-sub">
                3D stepped breakdown of estimated global market cap in USD
                trillions (M2 fiat, gold, silver, and all crypto)
              </div>
            </div>
            <div class="updated" id="money-market-updated" role="status">
              {{ moneyMarketUpdatedText() }}
            </div>
          </div>
          <div class="money-stage">
            <div class="pie3d-wrap">
              <svg
                class="pie3d-svg"
                id="money-market-chart"
                viewBox="0 0 900 450"
                role="img"
                aria-label="3D stepped pie chart of global money market cap"
                [innerHTML]="pieSvgHtml()"
                (mouseover)="onChartPointerOver($event)"
                (mouseout)="onChartPointerOut($event)"
                (focusin)="onChartFocusIn($event)"
                (focusout)="onChartFocusOut()"
              ></svg>
            </div>
            <ul
              class="money-list"
              id="money-market-list"
              aria-label="Global money market cap breakdown"
            >
              @for (item of moneyMarket().assets; track item.name) {
                <li
                  class="money-item"
                  [attr.data-asset-name]="item.name"
                  [class.is-active]="activeSlice() === item.name"
                >
                  <div class="money-label">
                    <span
                      class="swatch"
                      [style.background]="item.color"
                    ></span>
                    {{ item.name }}
                  </div>
                  <div class="money-metrics">
                    <div class="money-val">
                      \${{ item.valueTrillions.toFixed(2) }}T
                    </div>
                    <div class="money-share">
                      {{ item.sharePercent.toFixed(2) }}% of total
                    </div>
                  </div>
                </li>
              }
            </ul>
          </div>
        </section>
      </main>
      <footer>
        Cryptocurrency prices are from CoinMarketCap; crypto history is from
        Binance. S&amp;P 500, Nasdaq 100, and US stock (Google, Apple,
        Microsoft, Amazon, Nvidia, Coca-Cola, Meta, Micron, Vertiv) history is from Yahoo Finance and
        Stooq. Coronation Top 20 (Class A, JSE code CNTF) five-year daily NAV
        history is sourced from Moneyweb / ProfileData. Global money market cap
        compares baseline Global Fiat M2 ($103.9T), Gold ($24.6T), and Silver
        ($2.3T) with live total cryptocurrency market cap from CoinGecko ($2.0T
        fallback). Fear/greed uses Alternative.me’s crypto index for crypto and
        <a href="https://feargreedchart.com" target="_blank" rel="noopener"
          >FearGreedChart.com</a
        >’s stock market index for stocks and stock indices. Five-year
        highs/lows use available daily history; MA 200 Dy is the 200-day simple moving average; % below compares current price
        with the five-year high. Feeds can be delayed or incomplete. This page
        is for education, not financial advice.
      </footer>

      <dialog
        #flipDialog
        id="flip-card-dialog"
        class="flip-dialog"
        closedby="any"
        aria-labelledby="flip-dialog-title"
        (close)="onFlipDialogClose()"
      >
        @if (selectedFlipCard(); as card) {
          <article
            class="flip-card"
            [class.flip-card-qualified]="card.evaluation.allGreen"
            [class.flip-card-disqualified]="!card.evaluation.allGreen"
          >
            <div class="flip-card-top">
              <div class="flip-card-identity">
                <div class="flip-card-title-row">
                  <h1 id="flip-dialog-title" class="flip-card-ticker">
                    {{ card.ticker }}
                  </h1>
                  <span
                    class="flip-class-pill"
                    [class.is-crypto]="card.assetClass === 'CRYPTO'"
                    [class.is-stock]="card.assetClass === 'STOCK'"
                    [class.is-index]="card.assetClass === 'INDEX'"
                    [class.is-fund]="card.assetClass === 'FUND'"
                  >
                    {{ card.assetClass }}
                  </span>
                  @if (card.inPortfolio) {
                    <span class="flip-portfolio-pill">IN PORTFOLIO</span>
                  }
                </div>
                <div class="flip-card-name">{{ card.name }}</div>
                <div class="flip-card-sector">{{ card.sectorTag }}</div>
              </div>

              <div class="flip-card-price-col">
                <div class="flip-card-price-row">
                  <div class="flip-card-price">{{ card.currentPriceText }}</div>
                  <form method="dialog" class="flip-inline-form">
                    <button
                      type="submit"
                      value="close"
                      class="flip-icon-close"
                      aria-label="Close F-L-I-P scorecard"
                    >
                      &times;
                    </button>
                  </form>
                </div>
                <div class="flip-card-cap">Cap: {{ card.marketCapText }}</div>
                @if (flipQuoteLoading()) {
                  <div class="flip-card-syncing">Refreshing live quote…</div>
                }
              </div>
            </div>

            <div class="flip-lights-bar">
              <div class="flip-lights" aria-label="F-L-I-P pillar scores">
                @for (pillar of card.evaluation.pillars; track pillar.letter) {
                  @let lightPopId =
                    'flip-light-calc-' + pillar.letter.toLowerCase();
                  <button
                    #lightTrigger
                    type="button"
                    class="flip-light"
                    [class.is-pass]="pillar.pass"
                    [class.is-fail]="!pillar.pass"
                    [style.anchor-name]="'--' + lightPopId"
                    [attr.interestfor]="lightPopId"
                    [attr.popovertarget]="lightPopId"
                    popovertargetaction="show"
                    [attr.aria-label]="pillar.title"
                    [attr.aria-expanded]="openFlipPopoverId() === lightPopId"
                    (mouseenter)="showFlipCalcPopover(lightPopId, lightTrigger)"
                    (mouseleave)="scheduleHideFlipCalcPopover(lightPopId)"
                    (focus)="showFlipCalcPopover(lightPopId, lightTrigger)"
                    (blur)="scheduleHideFlipCalcPopover(lightPopId)"
                    (keydown.escape)="onFlipTriggerEscape($event, lightPopId)"
                  >
                    {{ pillar.letter }}
                  </button>
                  <div
                    [id]="lightPopId"
                    popover="hint"
                    role="tooltip"
                    class="flip-calc-popover"
                    [class.is-pass]="pillar.pass"
                    [class.is-fail]="!pillar.pass"
                    [class.is-visible]="fallbackFlipPopoverId() === lightPopId"
                    [style.position-anchor]="'--' + lightPopId"
                    (beforetoggle)="onFlipPopoverBeforeToggle($event)"
                    (toggle)="onFlipPopoverToggle($event, lightPopId, lightTrigger)"
                    (mouseenter)="cancelHideFlipCalcPopover()"
                    (mouseleave)="scheduleHideFlipCalcPopover(lightPopId)"
                  >
                    <div class="flip-calc-header">
                      <div class="flip-calc-title-row">
                        <span class="flip-calc-title">{{ pillar.title }}</span>
                        <span
                          class="flip-calc-verdict-pill"
                          [class.is-pass]="pillar.pass"
                          [class.is-fail]="!pillar.pass"
                        >
                          {{ pillar.pass ? 'GREEN · PASS' : 'RED · FAIL' }}
                        </span>
                      </div>
                      <p class="flip-calc-meaning">{{ pillar.meaning }}</p>
                    </div>
                    <div class="flip-calc-body">
                      <div class="flip-calc-rule">
                        <span class="flip-calc-rule-label">Rule for Green</span>
                        <code class="flip-calc-formula">{{ pillar.formula }}</code>
                      </div>
                      <ul class="flip-calc-checks">
                        @for (chk of pillar.checks; track chk.label) {
                          <li
                            class="flip-calc-check"
                            [class.is-pass]="chk.pass"
                            [class.is-fail]="!chk.pass"
                          >
                            <span class="flip-calc-icon" aria-hidden="true">{{
                              chk.pass ? '✓' : '✕'
                            }}</span>
                            <div class="flip-calc-check-copy">
                              <span class="flip-calc-check-label">{{
                                chk.label
                              }}</span>
                              <span class="flip-calc-check-detail">{{
                                chk.detail
                              }}</span>
                            </div>
                          </li>
                        }
                      </ul>
                      <div
                        class="flip-calc-summary"
                        [class.is-pass]="pillar.pass"
                        [class.is-fail]="!pillar.pass"
                      >
                        {{ pillar.reason }}
                      </div>
                    </div>
                  </div>
                }
              </div>

              @if (card.evaluation.allGreen) {
                <span class="flip-status-badge is-qualified">
                  BUY LIST QUALIFIED
                </span>
              } @else {
                <span class="flip-status-badge is-disqualified">
                  DISQUALIFIED ({{
                    card.evaluation.disqualifyingLetters.join(', ')
                  }})
                </span>
              }
            </div>

            @if (
              card.evaluation.isCompetitor10xLarger &&
              card.evaluation.largestCompetitor
            ) {
              <div class="flip-peer-alert" role="alert">
                <div class="flip-peer-alert-title">
                  NOT #1 LEADER — Competitor is 10x+ Larger
                </div>
                <p class="flip-peer-alert-copy">
                  {{ card.evaluation.largestCompetitor.ticker }} ({{
                    formatMarketCap(
                      card.evaluation.largestCompetitor.marketCapBillions
                    )
                  }}) is
                  <strong>{{ card.evaluation.competitorSizeRatio }}x larger</strong>
                  than {{ card.ticker }} ({{ card.marketCapText }}).
                </p>
              </div>
            } @else if (card.evaluation.largestCompetitor) {
              <div class="flip-peer-bar">
                <span>
                  Top Peer:
                  <strong>{{ card.evaluation.largestCompetitor.ticker }}</strong>
                  ({{
                    formatMarketCap(
                      card.evaluation.largestCompetitor.marketCapBillions
                    )
                  }})
                </span>
                <span
                  class="flip-peer-rank"
                  [class.is-leader]="card.evaluation.pPass"
                  [class.is-trailing]="!card.evaluation.pPass"
                >
                  {{
                    card.evaluation.isNumberOneLeader
                      ? '#1 Sector Leader'
                      : 'Peer Ratio: ' +
                        card.evaluation.competitorSizeRatio +
                        'x'
                  }}
                </span>
              </div>
            }

            <ul class="flip-notes-list">
              @for (pillar of card.evaluation.pillars; track pillar.letter) {
                @let notePopId =
                  'flip-note-calc-' + pillar.letter.toLowerCase();
                <li class="flip-note-item">
                  <button
                    #noteTrigger
                    type="button"
                    class="flip-note-trigger"
                    [class.is-pass]="pillar.pass"
                    [class.is-fail]="!pillar.pass"
                    [style.anchor-name]="'--' + notePopId"
                    [attr.interestfor]="notePopId"
                    [attr.popovertarget]="notePopId"
                    popovertargetaction="show"
                    [attr.aria-expanded]="openFlipPopoverId() === notePopId"
                    (mouseenter)="showFlipCalcPopover(notePopId, noteTrigger)"
                    (mouseleave)="scheduleHideFlipCalcPopover(notePopId)"
                    (focus)="showFlipCalcPopover(notePopId, noteTrigger)"
                    (blur)="scheduleHideFlipCalcPopover(notePopId)"
                    (keydown.escape)="onFlipTriggerEscape($event, notePopId)"
                  >
                    <span
                      class="flip-note-letter"
                      [class.is-pass]="pillar.pass"
                      [class.is-fail]="!pillar.pass"
                      >{{ pillar.letter }}:</span
                    >
                    <span class="flip-note-text">{{ pillar.note }}</span>
                  </button>
                  <div
                    [id]="notePopId"
                    popover="hint"
                    role="tooltip"
                    class="flip-calc-popover"
                    [class.is-pass]="pillar.pass"
                    [class.is-fail]="!pillar.pass"
                    [class.is-visible]="fallbackFlipPopoverId() === notePopId"
                    [style.position-anchor]="'--' + notePopId"
                    (beforetoggle)="onFlipPopoverBeforeToggle($event)"
                    (toggle)="onFlipPopoverToggle($event, notePopId, noteTrigger)"
                    (mouseenter)="cancelHideFlipCalcPopover()"
                    (mouseleave)="scheduleHideFlipCalcPopover(notePopId)"
                  >
                    <div class="flip-calc-header">
                      <div class="flip-calc-title-row">
                        <span class="flip-calc-title">{{ pillar.title }}</span>
                        <span
                          class="flip-calc-verdict-pill"
                          [class.is-pass]="pillar.pass"
                          [class.is-fail]="!pillar.pass"
                        >
                          {{ pillar.pass ? 'GREEN · PASS' : 'RED · FAIL' }}
                        </span>
                      </div>
                      <p class="flip-calc-meaning">{{ pillar.meaning }}</p>
                    </div>
                    <div class="flip-calc-body">
                      <div class="flip-calc-rule">
                        <span class="flip-calc-rule-label">Rule for Green</span>
                        <code class="flip-calc-formula">{{ pillar.formula }}</code>
                      </div>
                      <ul class="flip-calc-checks">
                        @for (chk of pillar.checks; track chk.label) {
                          <li
                            class="flip-calc-check"
                            [class.is-pass]="chk.pass"
                            [class.is-fail]="!chk.pass"
                          >
                            <span class="flip-calc-icon" aria-hidden="true">{{
                              chk.pass ? '✓' : '✕'
                            }}</span>
                            <div class="flip-calc-check-copy">
                              <span class="flip-calc-check-label">{{
                                chk.label
                              }}</span>
                              <span class="flip-calc-check-detail">{{
                                chk.detail
                              }}</span>
                            </div>
                          </li>
                        }
                      </ul>
                      <div
                        class="flip-calc-summary"
                        [class.is-pass]="pillar.pass"
                        [class.is-fail]="!pillar.pass"
                      >
                        {{ pillar.reason }}
                      </div>
                    </div>
                  </div>
                </li>
              }
            </ul>

            <div class="flip-card-footer">
              <div class="flip-footer-links">
                @if (card.url) {
                  <a
                    class="flip-link-btn"
                    [href]="card.url"
                    target="_blank"
                    rel="noopener"
                    >Website &#8599;</a
                  >
                }
                @if (card.quoteUrl) {
                  <a
                    class="flip-link-btn"
                    [href]="card.quoteUrl"
                    target="_blank"
                    rel="noopener"
                    >Market Quote &#8599;</a
                  >
                }
                <span class="flip-source-note">{{ card.sourceLabel }}</span>
              </div>
              <form method="dialog" class="flip-inline-form">
                <button
                  type="submit"
                  value="close"
                  class="flip-close-btn"
                  autofocus
                >
                  Close
                </button>
              </form>
            </div>
          </article>
        }
      </dialog>
    </div>
  `,
})
export class AppComponent implements OnInit, AfterViewInit {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly core = getCore();
  private nextRowId = 1;
  private flipLookupSeq = 0;

  @ViewChild('flipDialog') flipDialogRef?: ElementRef<HTMLDialogElement>;

  readonly assets: AssetConfig[] = this.core.ASSETS as AssetConfig[];
  readonly loading = signal<boolean>(true);
  readonly hasLoaded = signal<boolean>(false);
  readonly notice = signal<string>('Fetching current prices and history…');
  readonly timestamp = signal<number | null>(null);
  readonly marketData = signal<Record<string, any>>({});
  readonly activeSlice = signal<string | null>(null);

  // F-L-I-P modal state
  readonly selectedFlipKey = signal<string | null>(null);
  readonly flipLiveQuotes = signal<
    Record<string, { price: number; sourceLabel: string }>
  >({});
  readonly flipQuoteLoading = signal<boolean>(false);
  readonly openFlipPopoverId = signal<string | null>(null);
  readonly fallbackFlipPopoverId = signal<string | null>(null);
  private flipPopoverHideTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly hasNativeInterestInvokers =
    typeof HTMLButtonElement !== 'undefined' &&
    'interestForElement' in HTMLButtonElement.prototype;
  private readonly supportsHintPopover = (() => {
    if (typeof document === 'undefined') return false;
    const probe = document.createElement('div');
    probe.setAttribute('popover', 'hint');
    return (probe as any).popover === 'hint';
  })();

  // Portfolio state
  readonly savedPortfolio = signal<PortfolioEntry[]>([]);
  readonly editablePortfolio = signal<PortfolioEntry[]>([]);
  readonly extraPortfolioPrices = signal<Record<string, number>>({});
  readonly usdZarOpeningRate = signal<number | null>(null);
  readonly portfolioVisible = signal<boolean>(false);
  readonly activePortfolioTab = signal<'summary' | 'edit'>('summary');
  readonly portfolioNotice = signal<string>('');
  readonly tooltipOpen = signal<boolean>(false);

  readonly hasPortfolio = computed(() => this.savedPortfolio().length > 0);

  readonly portfolioSummaryView = computed<{
    rows: PortfolioSummaryRowView[];
    totalCurrentValueText: string;
    totalRandValueText: string;
    usdZarRateText: string;
  }>(() => {
    const entries = this.savedPortfolio();
    const mData = this.marketData();
    const extraPrices = this.extraPortfolioPrices();
    const usdZar = this.usdZarOpeningRate();
    const summary = this.core.summarizePortfolio(
      entries,
      mData,
      extraPrices,
      this.assets,
      usdZar
    );
    const shortListKeys = new Set(
      this.assets.map((a) => a.key.toUpperCase())
    );
    const exchangeRateText = Number.isFinite(summary.usdZarRate)
      ? this.core.formatPrice(summary.usdZarRate, 'ZAR')
      : '—';
    const rows: PortfolioSummaryRowView[] = summary.rows.map((row: any) => ({
      name: row.name,
      ticker: row.ticker,
      iconText: row.iconText,
      isUnlisted: !shortListKeys.has(String(row.ticker).toUpperCase()),
      amountText: Number(row.amount).toLocaleString(undefined, {
        maximumFractionDigits: 8,
      }),
      currentPriceText: Number.isFinite(row.currentPrice)
        ? this.core.formatPrice(row.currentPrice, 'USD')
        : '—',
      currentValueText: Number.isFinite(row.currentValue)
        ? this.core.formatPrice(row.currentValue, 'USD')
        : '—',
      exchangeRateText,
      randValueText: Number.isFinite(row.randValue)
        ? this.core.formatPrice(row.randValue, 'ZAR')
        : '—',
    }));
    return {
      rows,
      totalCurrentValueText: Number.isFinite(summary.totalCurrentValue)
        ? this.core.formatPrice(summary.totalCurrentValue, 'USD')
        : '—',
      totalRandValueText: Number.isFinite(summary.totalRandValue)
        ? this.core.formatPrice(summary.totalRandValue, 'ZAR')
        : '—',
      usdZarRateText: exchangeRateText,
    };
  });

  readonly updatedText = computed(() => {
    if (!this.hasLoaded()) {
      return 'Loading market data…';
    }
    const ts = this.timestamp();
    return ts
      ? `Updated ${new Date(ts).toLocaleString()}`
      : 'Some feeds may be unavailable';
  });

  readonly assetRows = computed<AssetRowView[]>(() => {
    const data = this.marketData();
    return this.assets.map((asset) => {
      const result: AssetRecord = data[asset.key] || {};
      const assetFearGreed =
        typeof this.core.resolveAssetFearGreed === 'function'
          ? this.core.resolveAssetFearGreed(asset, data)
          : asset.type === 'crypto'
            ? data['fearGreed'] || null
            : asset.type === 'stock' || asset.type === 'index'
              ? data['stockFearGreed'] || null
              : null;
      const indicators: AssetIndicators = result.indicators || {};
      const cycle = indicators.cycle || null;
      const cycleClass =
        cycle === 'Bull' ? 'positive' : cycle === 'Bear' ? 'negative' : '';
      const percentBelow = this.core.percentBelowHigh(
        indicators.current,
        indicators.high
      );
      const slug = result.slug || asset.slug;
      const tickerHref = slug
        ? `https://coinmarketcap.com/currencies/${encodeURIComponent(slug)}/`
        : asset.quoteUrl || '';
      const flipCard =
        typeof this.core.getFlipCardData === 'function'
          ? this.core.getFlipCardData(asset.key, data, this.savedPortfolio())
          : null;
      const flipPass = !!(flipCard && flipCard.evaluation?.allGreen);
      const flipScoreText = flipCard?.evaluation
        ? `${flipCard.evaluation.greenCount}/4 ${flipPass ? 'Qualified' : 'Disqualified'}`
        : 'Scorecard';

      return {
        key: asset.key,
        iconText: this.core.assetIconText(asset.key),
        name: asset.name,
        url: asset.url,
        tickerHref,
        error: result.error || '',
        flipPass,
        flipScoreText,
        lowText: this.core.formatPrice(indicators.low, asset.currency),
        currentText: this.core.formatPrice(indicators.current, asset.currency),
        currentClass: [
          'value',
          'current-price',
          this.core.currentPriceClass(indicators.current, indicators.ma200),
        ]
          .filter(Boolean)
          .join(' '),
        percentBelowText: this.core.displayPercent(percentBelow),
        percentBelowClass: ['value', this.core.percentClass(percentBelow)]
          .filter(Boolean)
          .join(' '),
        highText: this.core.formatPrice(indicators.high, asset.currency),
        ma200Text: this.core.formatPrice(indicators.ma200, asset.currency),
        ma200Class: [
          'value',
          this.core.ma200ValueClass(indicators.current, indicators.ma200),
        ]
          .filter(Boolean)
          .join(' '),
        showFearGreed: !!assetFearGreed,
        fearGreedValue: assetFearGreed ? assetFearGreed.value : null,
        fearGreedLabel: assetFearGreed ? assetFearGreed.label : '',
        cycleText: cycle || '—',
        cycleClass,
      };
    });
  });

  readonly moneyMarket = computed<MoneyMarketPayload>(() => {
    const data = this.marketData();
    const mm = data['moneyMarket'];
    if (mm && Array.isArray(mm.assets)) {
      return mm as MoneyMarketPayload;
    }
    return this.core.buildMoneyMarketPayload(
      this.core.MONEY_MARKET_BASELINES.cryptoFallback,
      Date.now()
    ) as MoneyMarketPayload;
  });

  readonly moneyMarketUpdatedText = computed(() => {
    if (!this.hasLoaded()) {
      return 'Loading global money breakdown…';
    }
    return `Total $${Number(this.moneyMarket().totalTrillions).toFixed(2)}T`;
  });

  readonly pieSvgHtml = computed<SafeHtml>(() => {
    const svgMarkup = this.core.build3dPieSvg(this.moneyMarket());
    return this.sanitizer.bypassSecurityTrustHtml(svgMarkup);
  });

  readonly predictionsPayload = computed<any>(() => {
    const data = this.marketData();
    if (data && data['predictions'] && Array.isArray(data['predictions'].rows)) {
      return data['predictions'];
    }
    if (typeof this.core.evaluatePredictionsOnPriceCheck === 'function') {
      return this.core.evaluatePredictionsOnPriceCheck(data, {
        isCachedRead: true,
      });
    }
    return { rows: [], changedCount: 0, checkedAt: null };
  });

  readonly predictionsStatusText = computed(() => {
    if (!this.hasLoaded()) {
      return 'Checking Worker price targets…';
    }
    const payload = this.predictionsPayload();
    const changed = Number(payload?.changedCount || 0);
    if (changed > 0) {
      return `${changed} crypto target${changed === 1 ? '' : 's'} shifted on latest Worker check`;
    }
    return 'Synced with latest Worker price check';
  });

  readonly predictionRows = computed<PredictionRowView[]>(() => {
    const payload = this.predictionsPayload();
    const rows = Array.isArray(payload?.rows) ? payload.rows : [];
    const entries = this.savedPortfolio();
    const usdZar = this.usdZarOpeningRate();
    const formatSignedPct = (pct: number) =>
      !Number.isFinite(pct)
        ? '—'
        : `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
    const horizonSpecs: Array<{
      key: PredictionHorizonView['key'];
      pctKey: string;
      toneClass: 'negative' | 'positive';
    }> = [
      { key: 'bear1y', pctKey: 'bear1yPct', toneClass: 'negative' },
      { key: 'bear3y', pctKey: 'bear3yPct', toneClass: 'negative' },
      { key: 'bear5y', pctKey: 'bear5yPct', toneClass: 'negative' },
      { key: 'bull1y', pctKey: 'bull1yPct', toneClass: 'positive' },
      { key: 'bull3y', pctKey: 'bull3yPct', toneClass: 'positive' },
      { key: 'bull5y', pctKey: 'bull5yPct', toneClass: 'positive' },
    ];

    return rows.map((row: any) => {
      const diff = row.lastDiff || {};
      let deltaBadgeText = 'No change';
      let deltaClass = 'pill-neutral';
      let deltaSubText = 'Unchanged since last check';

      if (diff.isInitial) {
        deltaBadgeText = 'Baseline set';
        deltaClass = 'pill-neutral';
        deltaSubText = 'Tracking next Worker check';
      } else if (diff.changed) {
        const up = diff.priceDeltaPct >= 0;
        const sign = up ? '+' : '';
        deltaBadgeText = `${up ? '▲' : '▼'} ${sign}${Number(diff.priceDeltaPct).toFixed(2)}%`;
        deltaClass = up ? 'pill-positive' : 'pill-negative';
        const bull1yShift = Number(diff.bull1yDelta);
        const shiftText = Number.isFinite(bull1yShift)
          ? `1Y Bull ${bull1yShift >= 0 ? '+' : '-'}${this.core.formatPrice(Math.abs(bull1yShift), 'USD')}`
          : '';
        deltaSubText = diff.cycleChanged
          ? `Cycle flipped ${diff.previousCycle} → ${row.cycle}`
          : shiftText;
      }

      const portfolioValues =
        entries.length > 0 &&
        typeof this.core.calculatePredictionPortfolioValues === 'function'
          ? this.core.calculatePredictionPortfolioValues(row, entries, usdZar)
          : null;
      const hasPortfolioHolding = !!portfolioValues;
      const holdingAmountText = hasPortfolioHolding
        ? Number(portfolioValues.amount).toLocaleString(undefined, {
            maximumFractionDigits: 8,
          })
        : '';
      const horizons: PredictionHorizonView[] = horizonSpecs.map((spec) => {
        const pv = portfolioValues ? portfolioValues[spec.key] : null;
        return {
          key: spec.key,
          toneClass: spec.toneClass,
          priceText: this.core.formatPrice(row[spec.key], 'USD'),
          pctText: formatSignedPct(row[spec.pctKey]),
          portfolioUsdText:
            pv && Number.isFinite(pv.usd)
              ? this.core.formatPrice(pv.usd, 'USD')
              : '—',
          portfolioZarText:
            pv && Number.isFinite(pv.zar)
              ? this.core.formatPrice(pv.zar, 'ZAR')
              : '—',
        };
      });

      return {
        key: row.key,
        name: row.name,
        iconText: this.core.assetIconText(row.key),
        currentText: this.core.formatPrice(row.current, 'USD'),
        cycleText: row.cycle || '—',
        cycleClass:
          row.cycle === 'Bull'
            ? 'positive'
            : row.cycle === 'Bear'
              ? 'negative'
              : '',
        hasPortfolioHolding,
        holdingAmountText,
        horizons,
        deltaBadgeText,
        deltaSubText,
        deltaClass,
      };
    });
  });

  readonly predictionPortfolioTotals = computed<
    PredictionHorizonTotalView[] | null
  >(() => {
    const payload = this.predictionsPayload();
    const rows = Array.isArray(payload?.rows) ? payload.rows : [];
    const entries = this.savedPortfolio();
    const usdZar = this.usdZarOpeningRate();
    if (
      !rows.length ||
      !entries.length ||
      typeof this.core.calculatePredictionPortfolioTotals !== 'function'
    ) {
      return null;
    }
    const totals = this.core.calculatePredictionPortfolioTotals(
      rows,
      entries,
      usdZar
    );
    if (!totals) return null;
    const keys: PredictionHorizonView['key'][] = [
      'bear1y',
      'bear3y',
      'bear5y',
      'bull1y',
      'bull3y',
      'bull5y',
    ];
    return keys.map((key) => ({
      key,
      usdText:
        totals[key] && Number.isFinite(totals[key].usd)
          ? this.core.formatPrice(totals[key].usd, 'USD')
          : '—',
      zarText:
        totals[key] && Number.isFinite(totals[key].zar)
          ? this.core.formatPrice(totals[key].zar, 'ZAR')
          : '—',
    }));
  });

  readonly selectedFlipCard = computed<FlipCardView | null>(() => {
    const key = this.selectedFlipKey();
    if (!key || typeof this.core.getFlipCardData !== 'function') {
      return null;
    }
    const override = this.flipLiveQuotes()[key] || null;
    return this.core.getFlipCardData(
      key,
      this.marketData(),
      this.savedPortfolio(),
      override
    ) as FlipCardView | null;
  });

  ngOnInit(): void {
    const cachedRate = this.core.readUsdZarDailyCache();
    if (Number.isFinite(cachedRate)) {
      this.usdZarOpeningRate.set(cachedRate);
    }
    const cookieEntries = this.core.readPortfolioCookie();
    if (Array.isArray(cookieEntries) && cookieEntries.length > 0) {
      this.savedPortfolio.set(cookieEntries);
      this.editablePortfolio.set(this.cloneEntries(cookieEntries));
    }
    this.ensureUsdZarOpeningRate();
    this.refresh(false);
  }

  ngAfterViewInit(): void {
    const dialog = this.flipDialogRef?.nativeElement;
    if (!dialog || typeof HTMLDialogElement === 'undefined') return;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          dialog.close();
        }
      });
    }
  }

  openFlipCard(assetKey: string): void {
    const key = String(assetKey || '').trim().toUpperCase();
    if (!key) return;
    this.selectedFlipKey.set(key);
    this.cdr.detectChanges();
    const dialog = this.flipDialogRef?.nativeElement;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    if (typeof this.core.fetchFlipLiveQuote === 'function') {
      const seq = ++this.flipLookupSeq;
      this.flipQuoteLoading.set(true);
      this.core
        .fetchFlipLiveQuote(key, this.marketData())
        .then((quote: { price: number; sourceLabel: string } | null) => {
          if (seq !== this.flipLookupSeq) return;
          if (quote && Number.isFinite(quote.price) && quote.price > 0) {
            this.flipLiveQuotes.update((prev) => ({ ...prev, [key]: quote }));
          }
        })
        .catch(() => {
          // Keep snapshot quote on transient live lookup failure
        })
        .finally(() => {
          if (seq === this.flipLookupSeq) {
            this.flipQuoteLoading.set(false);
          }
        });
    }
  }

  onFlipDialogClose(): void {
    this.hideAllFlipCalcPopovers();
    const dialog = this.flipDialogRef?.nativeElement;
    if (dialog) {
      dialog.returnValue = '';
    }
    this.flipLookupSeq++;
    this.flipQuoteLoading.set(false);
    this.selectedFlipKey.set(null);
  }

  onFlipPopoverBeforeToggle(event: Event): void {
    const toggleEvt = event as any;
    const target = event.target as HTMLElement | null;
    if (
      !this.supportsHintPopover &&
      target &&
      toggleEvt?.newState === 'open' &&
      target.getAttribute('popover') === 'hint'
    ) {
      (target as any).popover = 'auto';
    }
  }

  onFlipPopoverToggle(
    event: Event,
    popoverId: string,
    triggerEl: HTMLElement
  ): void {
    const toggleEvt = event as any;
    const target = event.target as HTMLElement | null;
    if (toggleEvt?.newState === 'open') {
      this.openFlipPopoverId.set(popoverId);
      if (target && triggerEl) {
        this.positionFlipPopoverFallback(target, triggerEl);
      }
    } else if (this.openFlipPopoverId() === popoverId) {
      this.openFlipPopoverId.set(null);
    }
  }

  showFlipCalcPopover(popoverId: string, triggerEl: HTMLElement): void {
    this.cancelHideFlipCalcPopover();
    if (this.hasNativeInterestInvokers) return;
    if (typeof document === 'undefined') return;

    const currentOpenId = this.openFlipPopoverId();
    if (currentOpenId && currentOpenId !== popoverId) {
      this.hideFlipCalcPopoverById(currentOpenId);
    }

    const popEl = document.getElementById(popoverId);
    if (!popEl) return;

    if (typeof (popEl as any).showPopover === 'function') {
      try {
        if (!popEl.matches(':popover-open')) {
          (popEl as any).showPopover({ source: triggerEl });
        }
        this.openFlipPopoverId.set(popoverId);
        this.positionFlipPopoverFallback(popEl, triggerEl);
        return;
      } catch {
        try {
          if (!popEl.matches(':popover-open')) {
            (popEl as any).showPopover();
          }
          this.openFlipPopoverId.set(popoverId);
          this.positionFlipPopoverFallback(popEl, triggerEl);
          return;
        } catch {
          // Fall back to class-based visibility if Popover API throws
        }
      }
    }

    this.fallbackFlipPopoverId.set(popoverId);
    this.openFlipPopoverId.set(popoverId);
    this.positionFlipPopoverFallback(popEl, triggerEl);
  }

  cancelHideFlipCalcPopover(): void {
    if (this.flipPopoverHideTimer !== null) {
      clearTimeout(this.flipPopoverHideTimer);
      this.flipPopoverHideTimer = null;
    }
  }

  scheduleHideFlipCalcPopover(popoverId: string): void {
    if (this.hasNativeInterestInvokers) return;
    this.cancelHideFlipCalcPopover();
    this.flipPopoverHideTimer = setTimeout(() => {
      this.flipPopoverHideTimer = null;
      this.hideFlipCalcPopoverById(popoverId);
    }, 130);
  }

  onFlipTriggerEscape(event: Event, popoverId: string): void {
    if (
      this.openFlipPopoverId() === popoverId ||
      this.fallbackFlipPopoverId() === popoverId
    ) {
      event.preventDefault();
      event.stopPropagation();
      this.hideFlipCalcPopoverById(popoverId);
    }
  }

  private hideFlipCalcPopoverById(popoverId: string): void {
    if (typeof document !== 'undefined') {
      const popEl = document.getElementById(popoverId);
      if (popEl && typeof (popEl as any).hidePopover === 'function') {
        try {
          if (popEl.matches(':popover-open')) {
            (popEl as any).hidePopover();
          }
        } catch {
          // Ignore if already closed
        }
      }
    }
    if (this.fallbackFlipPopoverId() === popoverId) {
      this.fallbackFlipPopoverId.set(null);
    }
    if (this.openFlipPopoverId() === popoverId) {
      this.openFlipPopoverId.set(null);
    }
  }

  private hideAllFlipCalcPopovers(): void {
    this.cancelHideFlipCalcPopover();
    const openId = this.openFlipPopoverId();
    if (openId) {
      this.hideFlipCalcPopoverById(openId);
    }
    this.fallbackFlipPopoverId.set(null);
    this.openFlipPopoverId.set(null);
  }

  private positionFlipPopoverFallback(
    popEl: HTMLElement,
    triggerEl: HTMLElement
  ): void {
    if (
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('position-area', 'block-start')
    ) {
      return;
    }
    if (typeof window === 'undefined') return;
    const triggerRect = triggerEl.getBoundingClientRect();
    const popWidth = popEl.offsetWidth || 360;
    const popHeight = popEl.offsetHeight || 220;
    const margin = 12;
    const gap = 8;

    let top = triggerRect.top - popHeight - gap;
    if (top < margin) {
      top = Math.min(
        triggerRect.bottom + gap,
        Math.max(margin, window.innerHeight - popHeight - margin)
      );
    }
    const left = Math.max(
      margin,
      Math.min(triggerRect.left, window.innerWidth - popWidth - margin)
    );
    popEl.style.setProperty('--flip-pop-top', `${Math.round(top)}px`);
    popEl.style.setProperty('--flip-pop-left', `${Math.round(left)}px`);
  }

  formatMarketCap(billions: number): string {
    return typeof this.core.formatMarketCapBillions === 'function'
      ? this.core.formatMarketCapBillions(billions)
      : `$${billions}B`;
  }

  async refresh(forceRefresh: boolean): Promise<void> {
    this.loading.set(true);
    this.notice.set('Fetching current prices and history…');
    try {
      const snapshot = await this.core.fetchMarketSnapshot(forceRefresh);
      this.marketData.set(snapshot.data);
      this.timestamp.set(snapshot.timestamp);
      this.hasLoaded.set(true);
      this.notice.set(snapshot.notice);
      await this.refreshExtraPortfolioPrices(this.savedPortfolio());
    } catch (error: any) {
      this.notice.set(
        `Could not load market data: ${error?.message || String(error)}`
      );
      console.error('Market data request failed:', error);
    } finally {
      this.loading.set(false);
    }
  }

  setTooltipOpen(open: boolean): void {
    this.tooltipOpen.set(open);
  }

  togglePortfolio(): void {
    if (!this.hasPortfolio()) return;
    this.portfolioVisible.update((v) => !v);
  }

  selectPortfolioTab(tab: 'summary' | 'edit'): void {
    this.activePortfolioTab.set(tab);
  }

  async onCsvFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: PortfolioEntry[] = this.core.parsePortfolioCsv(text);
      this.core.writePortfolioCookie(parsed);
      this.savedPortfolio.set(parsed);
      this.editablePortfolio.set(this.cloneEntries(parsed));
      this.portfolioVisible.set(true);
      this.activePortfolioTab.set('summary');
      this.portfolioNotice.set(
        `Uploaded ${parsed.length} portfolio row${parsed.length === 1 ? '' : 's'} and saved to cookie.`
      );
      await this.refreshExtraPortfolioPrices(parsed);
    } catch (error: any) {
      this.portfolioNotice.set(
        `Could not import CSV: ${error?.message || String(error)}`
      );
    } finally {
      if (input) {
        input.value = '';
      }
    }
  }

  updateEditableRow(
    index: number,
    field: keyof PortfolioEntry,
    event: Event
  ): void {
    const target = event.target as HTMLInputElement | null;
    if (!target) return;
    const rawValue = target.value;
    this.editablePortfolio.update((rows) =>
      rows.map((row, idx) =>
        idx === index
          ? {
              ...row,
              [field]:
                field === 'ticker' ? rawValue.toUpperCase() : rawValue,
            }
          : row
      )
    );
  }

  addEditableRow(): void {
    const today = new Date().toISOString().slice(0, 10);
    this.editablePortfolio.update((rows) => [
      ...rows,
      {
        id: this.nextRowId++,
        date: today,
        exchange: 'Binance',
        ticker: 'BTC',
        priceBought: 0,
        amountBought: 1,
      },
    ]);
  }

  removeEditableRow(index: number): void {
    const updatedRows = this.editablePortfolio().filter(
      (_, idx) => idx !== index
    );
    this.editablePortfolio.set(updatedRows);

    if (!updatedRows.length) {
      this.core.writePortfolioCookie([]);
      this.savedPortfolio.set([]);
      this.portfolioVisible.set(false);
      this.portfolioNotice.set(
        'Removed last portfolio row and cleared cookie.'
      );
      return;
    }

    try {
      const validated: PortfolioEntry[] = updatedRows.map((row, idx) =>
        this.core.normalizePortfolioEntry(row, idx + 1)
      );
      this.core.writePortfolioCookie(validated);
      this.savedPortfolio.set(validated);
      this.portfolioNotice.set(
        `Removed row ${index + 1} and saved ${validated.length} remaining row${validated.length === 1 ? '' : 's'} to cookie.`
      );
    } catch {
      this.portfolioNotice.set(
        `Removed row ${index + 1}. Click "Save to cookie" once remaining rows are valid.`
      );
    }
  }

  async saveEditedPortfolio(): Promise<void> {
    try {
      const rawRows = this.editablePortfolio();
      if (!rawRows.length) {
        this.core.writePortfolioCookie([]);
        this.savedPortfolio.set([]);
        this.portfolioVisible.set(false);
        this.portfolioNotice.set('Cleared portfolio from cookie.');
        return;
      }
      const validated: PortfolioEntry[] = rawRows.map((row, index) =>
        this.core.normalizePortfolioEntry(row, index + 1)
      );
      this.core.writePortfolioCookie(validated);
      this.savedPortfolio.set(validated);
      this.editablePortfolio.set(this.cloneEntries(validated));
      this.portfolioNotice.set(
        `Saved ${validated.length} edited row${validated.length === 1 ? '' : 's'} to cookie.`
      );
      await this.refreshExtraPortfolioPrices(validated);
    } catch (error: any) {
      this.portfolioNotice.set(
        `Could not save portfolio: ${error?.message || String(error)}`
      );
    }
  }

  exportPortfolioCsv(): void {
    try {
      const cookieEntries = this.core.readPortfolioCookie();
      const sourceEntries =
        Array.isArray(cookieEntries) && cookieEntries.length > 0
          ? cookieEntries
          : this.savedPortfolio();
      if (!sourceEntries.length) {
        this.portfolioNotice.set('No portfolio data in cookie to export.');
        return;
      }
      const csvContent = this.core.serializePortfolioCsv(sourceEntries);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'crypto-portfolio.csv';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      this.portfolioNotice.set(
        `Exported ${sourceEntries.length} portfolio row${sourceEntries.length === 1 ? '' : 's'} from cookie to crypto-portfolio.csv.`
      );
    } catch (error: any) {
      this.portfolioNotice.set(
        `Could not export CSV: ${error?.message || String(error)}`
      );
    }
  }

  onChartPointerOver(event: Event): void {
    const slice = this.findSliceName(event.target);
    if (slice) {
      this.activeSlice.set(slice);
    }
  }

  onChartPointerOut(event: MouseEvent): void {
    const relatedSlice = this.findSliceName(event.relatedTarget);
    this.activeSlice.set(relatedSlice);
  }

  onChartFocusIn(event: FocusEvent): void {
    const slice = this.findSliceName(event.target);
    if (slice) {
      this.activeSlice.set(slice);
    }
  }

  onChartFocusOut(): void {
    this.activeSlice.set(null);
  }

  private async ensureUsdZarOpeningRate(): Promise<void> {
    try {
      const rate = await this.core.fetchUsdZarOpeningRate();
      if (Number.isFinite(rate) && rate > 0) {
        this.usdZarOpeningRate.set(rate);
      }
    } catch (error) {
      console.warn('Could not fetch daily USD/ZAR opening rate:', error);
    }
  }

  private async refreshExtraPortfolioPrices(
    entries: PortfolioEntry[]
  ): Promise<void> {
    await this.ensureUsdZarOpeningRate();
    if (!entries.length) return;
    try {
      const prices = await this.core.fetchPortfolioPrices(
        entries,
        this.marketData()
      );
      if (prices && typeof prices === 'object') {
        this.extraPortfolioPrices.update((prev) => ({ ...prev, ...prices }));
      }
    } catch (error) {
      console.warn('Could not fetch unlisted portfolio prices:', error);
    }
  }

  private cloneEntries(entries: PortfolioEntry[]): PortfolioEntry[] {
    return entries.map((e) => ({ ...e, id: this.nextRowId++ }));
  }

  private findSliceName(target: EventTarget | null): string | null {
    if (!(target instanceof Element)) {
      return null;
    }
    const sliceEl = target.closest('.pie3d-slice');
    return sliceEl ? sliceEl.getAttribute('data-slice-name') : null;
  }
}
