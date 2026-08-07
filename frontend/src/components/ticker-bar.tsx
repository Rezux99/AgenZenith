'use client';

import { useQuotes } from '@/lib/quote-provider';
import { TICKER_SYMBOLS } from '@/lib/mock-data';
import { formatPrice, formatPct, cn } from '@/lib/utils';

export function TickerBar() {
  const { quotes } = useQuotes();
  // duplicamos para loop continuo (marquee)
  const items = [...TICKER_SYMBOLS, ...TICKER_SYMBOLS];
  return (
    <div className="relative h-8 overflow-hidden border-t border-border bg-panel">
      <div className="flex whitespace-nowrap animate-marquee">
        {items.map((s, i) => {
          const q = quotes[s];
          if (!q) return <span key={i} className="px-4 text-xs text-muted">{s}</span>;
          const up = q.changePct >= 0;
          return (
            <span key={i} className="flex items-center gap-1.5 px-4 text-xs">
              <span className="font-semibold text-text">{s}</span>
              <span className="font-mono-nums text-muted">{formatPrice(q.price)}</span>
              <span className={cn('font-mono-nums', up ? 'text-up' : 'text-down')}>{formatPct(q.changePct)}</span>
              <span className="text-border">|</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
