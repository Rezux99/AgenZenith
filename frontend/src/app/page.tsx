'use client';

import { useState } from 'react';
import { TradingChart } from '@/components/charts/trading-chart';
import { Watchlist } from '@/components/panels/watchlist';
import { MarketOverview } from '@/components/panels/market-overview';
import { TopMovers } from '@/components/panels/top-movers';
import { useQuotes } from '@/lib/quote-provider';
import { formatPrice, formatPct, formatVol, cn } from '@/lib/utils';

const CHART_SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'TSLA', 'BTC', 'ETH'];

export default function DashboardPage() {
  const [symbol, setSymbol] = useState('AAPL');
  const { quotes, live } = useQuotes();
  const q = quotes[symbol];
  const up = q ? q.changePct >= 0 : true;

  return (
    <div className="flex flex-col gap-3 p-3">
      {/* Top: indices overview */}
      <MarketOverview />

      {/* Main grid: chart + watchlist */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_300px]">
        {/* Chart panel */}
        <div className="flex flex-col rounded-lg border border-border bg-panel">
          {/* header del chart */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
            <div className="flex items-center gap-3">
              {CHART_SYMBOLS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSymbol(s)}
                  className={cn(
                    'rounded px-2 py-1 text-xs font-semibold transition-colors',
                    symbol === s ? 'bg-accent text-white' : 'text-muted hover:bg-bg hover:text-text'
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            {q && (
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-mono-nums font-semibold text-text">{formatPrice(q.price)}</span>
                <span className={cn('font-mono-nums text-sm', up ? 'text-up' : 'text-down')}>
                  {up ? '+' : ''}{q.change.toFixed(2)} ({formatPct(q.changePct)})
                </span>
                <span className="text-xs text-muted">Vol {formatVol(q.vol)}</span>
                {live && <span className="rounded bg-up/10 px-1.5 py-0.5 text-[10px] text-up">LIVE</span>}
              </div>
            )}
          </div>
          {/* OHLC strip */}
          {q && (
            <div className="flex gap-4 border-b border-border px-3 py-1.5 text-[11px] text-muted">
              <span>O <b className="font-mono-nums text-text">{formatPrice(q.low24 - 0.5)}</b></span>
              <span>H <b className="font-mono-nums text-up">{formatPrice(q.high24)}</b></span>
              <span>L <b className="font-mono-nums text-down">{formatPrice(q.low24)}</b></span>
              <span>C <b className="font-mono-nums text-text">{formatPrice(q.price)}</b></span>
              <span>Vol <b className="font-mono-nums text-text">{formatVol(q.vol)}</b></span>
            </div>
          )}
          {/* time range tabs */}
          <div className="flex items-center gap-1 border-b border-border px-3 py-1.5 text-xs">
            {['1m', '5m', '15m', '1h', '4h', '1D', '1W'].map((tf, i) => (
              <button
                key={tf}
                className={cn(
                  'rounded px-2 py-0.5 font-medium transition-colors',
                  i === 1 ? 'bg-accent/15 text-accent' : 'text-muted hover:text-text'
                )}
              >
                {tf}
              </button>
            ))}
            <div className="ml-auto flex gap-1">
              <span className="rounded bg-bg px-1.5 py-0.5 text-[10px] text-muted">Candles</span>
              <span className="rounded bg-bg px-1.5 py-0.5 text-[10px] text-muted">Indicators</span>
            </div>
          </div>
          <div className="p-2">
            <TradingChart symbol={symbol} height={420} />
          </div>
        </div>

        {/* Watchlist */}
        <div className="rounded-lg border border-border bg-panel">
          <Watchlist onSelect={setSymbol} />
        </div>
      </div>

      {/* Top movers */}
      <TopMovers />
    </div>
  );
}
