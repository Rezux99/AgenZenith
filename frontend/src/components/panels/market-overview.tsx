'use client';

import { useQuotes } from '@/lib/quote-provider';
import { getIndices } from '@/lib/mock-data';
import { formatPrice, formatPct, cn } from '@/lib/utils';
import { useMemo } from 'react';

function Spark({ data, up, w = 120, h = 36 }: { data: number[]; up: boolean; w?: number; h?: number }) {
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ');
  const color = up ? '#26a69a' : '#ef5350';
  const gid = `g-${color.slice(1)}`;
  return (
    <svg width={w} height={h} className="w-full">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill={`url(#${gid})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MarketOverview() {
  useQuotes(); // re-render on tick
  const indices = useMemo(() => getIndices(), []);
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {indices.map((idx) => {
        const up = idx.changePct >= 0;
        return (
          <div key={idx.symbol} className="rounded-lg border border-border bg-panel p-3 transition-colors hover:border-accent/40">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-text">{idx.symbol}</div>
                <div className="text-[10px] text-muted">{idx.name}</div>
              </div>
              <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-mono-nums', up ? 'bg-up/10 text-up' : 'bg-down/10 text-down')}>
                {formatPct(idx.changePct)}
              </span>
            </div>
            <div className="mt-2 text-lg font-mono-nums font-semibold text-text">{formatPrice(idx.price)}</div>
            <div className="mt-2">
              <Spark data={idx.spark} up={up} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
