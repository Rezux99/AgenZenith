'use client';

import { useState } from 'react';
import { TradingChart } from '@/components/charts/trading-chart';
import { useQuotes } from '@/lib/quote-provider';
import { formatPrice, formatPct, formatVol, cn } from '@/lib/utils';

const TABS = ['Stocks', 'Crypto', 'Indices'] as const;

export default function MarketsPage() {
  useQuotes();
  const [sym, setSym] = useState('BTC');
  return (
    <div className="p-3">
      <div className="mb-3 flex items-center gap-2">
        <h1 className="text-lg font-semibold text-text">Markets</h1>
        <div className="flex gap-1">
          {TABS.map((t, i) => (
            <button key={t} className={cn('rounded px-3 py-1 text-xs font-medium', i === 0 ? 'bg-accent/15 text-accent' : 'text-muted hover:text-text')}>{t}</button>
          ))}
        </div>
      </div>
      <div className="mb-3 flex gap-2">
        {['AAPL', 'MSFT', 'NVDA', 'TSLA', 'AMZN', 'BTC', 'ETH', 'SOL'].map((s) => (
          <button
            key={s}
            onClick={() => setSym(s)}
            className={cn('rounded px-3 py-1.5 text-xs font-semibold transition-colors', sym === s ? 'bg-accent text-white' : 'border border-border bg-panel text-text hover:border-accent/40')}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_280px]">
        <div className="rounded-lg border border-border bg-panel">
          <div className="border-b border-border p-3">
            <div className="flex items-baseline gap-3">
              <span className="text-xl font-bold text-text">{sym}</span>
              <span className="text-2xl font-mono-nums font-semibold text-text">{formatPrice(Math.random() * 100 + 50)}</span>
              <span className="font-mono-nums text-sm text-up">+2.34 (+1.22%)</span>
            </div>
          </div>
          <div className="p-2">
            <TradingChart symbol={sym} height={480} />
          </div>
        </div>
        <aside className="rounded-lg border border-border bg-panel p-3 text-xs">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-text">Order Book</div>
          <div className="space-y-0.5">
            {['ask', 'ask', 'ask', 'ask', 'bid', 'bid', 'bid', 'bid'].map((s, i) => {
              const isAsk = s === 'ask';
              const px = 100 - i * 0.05 * (isAsk ? 1 : -1);
              return (
                <div key={i} className="flex justify-between font-mono-nums" style={{ color: isAsk ? '#ef5350' : '#26a69a' }}>
                  <span>{formatPrice(px)}</span>
                  <span className="text-muted">{formatVol(Math.random() * 10000)}</span>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
