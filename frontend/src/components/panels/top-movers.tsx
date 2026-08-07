'use client';

import { useQuotes } from '@/lib/quote-provider';
import { getMovers, SEEDS } from '@/lib/mock-data';
import { formatPrice, formatPct, cn } from '@/lib/utils';
import { useMemo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function TopMovers() {
  useQuotes();
  const { gainers, losers } = useMemo(() => getMovers(), []);
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="rounded-lg border border-border bg-panel">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <TrendingUp size={14} className="text-up" />
          <span className="text-xs font-semibold uppercase tracking-wide text-text">Top Gainers</span>
        </div>
        <table className="w-full text-xs">
          <tbody>
            {gainers.map((q) => (
              <tr key={q.symbol} className="border-b border-border/40 hover:bg-bg">
                <td className="px-3 py-1.5">
                  <span className="font-semibold text-text">{q.symbol}</span>
                  <span className="ml-2 text-[10px] text-muted">{SEEDS[q.symbol]?.name}</span>
                </td>
                <td className="px-3 py-1.5 text-right font-mono-nums text-text">{formatPrice(q.price)}</td>
                <td className="px-3 py-1.5 text-right font-mono-nums text-up">{formatPct(q.changePct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="rounded-lg border border-border bg-panel">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <TrendingDown size={14} className="text-down" />
          <span className="text-xs font-semibold uppercase tracking-wide text-text">Top Losers</span>
        </div>
        <table className="w-full text-xs">
          <tbody>
            {losers.map((q) => (
              <tr key={q.symbol} className="border-b border-border/40 hover:bg-bg">
                <td className="px-3 py-1.5">
                  <span className="font-semibold text-text">{q.symbol}</span>
                  <span className="ml-2 text-[10px] text-muted">{SEEDS[q.symbol]?.name}</span>
                </td>
                <td className="px-3 py-1.5 text-right font-mono-nums text-text">{formatPrice(q.price)}</td>
                <td className="px-3 py-1.5 text-right font-mono-nums text-down">{formatPct(q.changePct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
