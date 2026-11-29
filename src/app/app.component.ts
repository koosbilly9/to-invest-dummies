import {
  Component,
  OnInit,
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
  type: 'crypto' | 'index' | 'fund';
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
        <button
          id="refresh"
          type="button"
          [disabled]="loading()"
          (click)="refresh(true)"
        >
          Refresh data
        </button>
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
                      <td>
                        <div class="asset">
                          <span class="coin-icon">{{ row.iconText }}</span>
                          <div>
                            <div class="asset-name">
                              @if (row.url) {
                                <a
                                  [href]="row.url"
                                  target="_blank"
                                  rel="noopener"
                                  >{{ row.name }}</a
                                >
                              } @else {
                                {{ row.name }}
                              }
                            </div>
                            <div class="asset-sub">
                              @if (row.tickerHref) {
                                <a
                                  [href]="row.tickerHref"
                                  target="_blank"
                                  rel="noopener"
                                  >{{ row.key }}</a
                                >
                              } @else {
                                {{ row.key }}
                              }
                              @if (row.error) {
                                <div class="asset-sub">{{ row.error }}</div>
                              }
                            </div>
                          </div>
                        </div>
                      </td>
                      <td class="value">{{ row.lowText }}</td>
                      <td class="value" [class]="row.currentClass">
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
              Dy
            </span>
            <span>
              <i class="dot orange" aria-hidden="true"></i> Within 10% of 5y
              high
            </span>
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
        Binance. S&amp;P 500 and Nasdaq 100 history is from Yahoo Finance and
        Stooq. Coronation Top 20 (Class A, JSE code CNTF) five-year daily NAV
        history is sourced from Moneyweb / ProfileData. Global money market cap
        compares baseline Global Fiat M2 ($103.9T), Gold ($24.6T), and Silver
        ($2.3T) with live total cryptocurrency market cap from CoinGecko ($2.0T
        fallback). Fear/greed is Alternative.me’s crypto index and appears only
        for crypto. Five-year highs/lows use available daily history; MA 200 Dy
        is the 200-day simple moving average; % below compares current price
        with the five-year high. Feeds can be delayed or incomplete. This page
        is for education, not financial advice.
      </footer>
    </div>
  `,
})
export class AppComponent implements OnInit {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly core = getCore();

  readonly assets: AssetConfig[] = this.core.ASSETS as AssetConfig[];
  readonly loading = signal<boolean>(true);
  readonly hasLoaded = signal<boolean>(false);
  readonly notice = signal<string>('Fetching current prices and history…');
  readonly timestamp = signal<number | null>(null);
  readonly marketData = signal<Record<string, any>>({});
  readonly activeSlice = signal<string | null>(null);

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
    const fearGreed = data['fearGreed'];
    return this.assets.map((asset) => {
      const result: AssetRecord = data[asset.key] || {};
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

      return {
        key: asset.key,
        iconText: this.core.assetIconText(asset.key),
        name: asset.name,
        url: asset.url,
        tickerHref,
        error: result.error || '',
        lowText: this.core.formatPrice(indicators.low, asset.currency),
        currentText: this.core.formatPrice(indicators.current, asset.currency),
        currentClass: [
          'value',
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
        showFearGreed: asset.type === 'crypto' && !!fearGreed,
        fearGreedValue:
          asset.type === 'crypto' && fearGreed ? fearGreed.value : null,
        fearGreedLabel:
          asset.type === 'crypto' && fearGreed ? fearGreed.label : '',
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

  ngOnInit(): void {
    this.refresh(false);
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
    } catch (error: any) {
      this.notice.set(
        `Could not load market data: ${error?.message || String(error)}`
      );
      console.error('Market data request failed:', error);
    } finally {
      this.loading.set(false);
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

  private findSliceName(target: EventTarget | null): string | null {
    if (!(target instanceof Element)) {
      return null;
    }
    const sliceEl = target.closest('.pie3d-slice');
    return sliceEl ? sliceEl.getAttribute('data-slice-name') : null;
  }
}
