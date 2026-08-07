'use client';

import { useQuotes } from '@/lib/quote-provider';
import { WATCHLIST } from '@/lib/mock-data';
import { formatPrice, formatPct, cn } from '@/lib/utils';

function Sparkline({ data, up }: { data: number[]; up: boolean }) {
  if (!data?.length) return null;
  const w = 50, h = 18;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ');
  const color = up ? '#26a69a' : '#ef5350';
  return (
    <svg width={w} height={h} className="shrink-0">
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Watchlist({ onSelect }: { onSelect?: (s: string) => void }) {
  const { quotes } = useQuotes();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-text">Watchlist</span>
        <button className="text-xs text-accent hover:underline">+ Add</button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-panel">
            <tr className="text-muted">
              <th className="px-3 py-1.5 text-left font-medium">Symbol</th>
              <th className="px-3 py-1.5 text-right font-medium">Last</th>
              <th className="px-3 py-1.5 text-center font-medium">24h</th>
              <th className="px-3 py-1.5 text-right font-medium">Trend</th>
            </tr>
          </thead>
          <tbody>
            {WATCHLIST.map((s) => {
              const q = quotes[s];
              if (!q) return (
                <tr key={s} className="border-b border-border/40">
                  <td className="px-3 py-1.5 font-semibold text-text">{s}</td>
                  <td colSpan={3} className="px-3 py-1.5 text-muted">—</td>
                </tr>
              );
              const up = q.changePct >= 0;
              return (
                <tr
                  key={s}
                  onClick={() => onSelect?.(s)}
                  className="cursor-pointer border-b border-border/40 transition-colors hover:bg-bg"
                >
                  <td className="px-3 py-1.5">
                    <div className="font-semibold text-text">{s}</div>
                    <div className="text-[10px] text-muted">{q.name}</div>
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono-nums text-text">{formatPrice(q.price)}</td>
                  <td className={cn('px-3 py-1.5 text-center font-mono-nums', up ? 'text-up' : 'text-down')}>
                    {formatPct(q.changePct)}
                  </td>
                  <td className="px-3 py-1.5">
                    <div className="flex justify-end">
                      <Sparkline data={Array.from({ length: 12 }, (_, i) => q.price * (1 + (Math.random() - 0.5) * 0.01 * (i / 12)))} up={up} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
