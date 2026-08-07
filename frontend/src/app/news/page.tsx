'use client';

import { useState, useMemo } from 'react';
import { getNews, type NewsItem } from '@/lib/mock-data';
import { cn, timeAgo } from '@/lib/utils';
import { Newspaper } from 'lucide-react';

const CATEGORIES = ['All', 'Markets', 'Crypto', 'Earnings', 'Economy', 'Tech'] as const;

export default function NewsPage() {
  const all = useMemo(() => getNews(), []);
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('All');
  const filtered = cat === 'All' ? all : all.filter((n) => n.category === cat);

  return (
    <div className="mx-auto max-w-5xl p-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Newspaper size={20} className="text-accent" />
          <h1 className="text-lg font-semibold text-text">Markets News</h1>
        </div>
        <div className="flex gap-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={cn(
                'rounded px-2.5 py-1 text-xs font-medium transition-colors',
                cat === c ? 'bg-accent text-white' : 'text-muted hover:bg-panel hover:text-text'
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((n: NewsItem) => (
          <a
            key={n.id}
            href={n.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-panel transition-colors hover:border-accent/40"
          >
            {/* imagen con gradiente fallback */}
            <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-border to-bg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={n.imgUrl}
                alt={n.headline}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                onError={(e) => {
                  const t = e.currentTarget;
                  t.style.display = 'none';
                  const fb = t.nextElementSibling as HTMLElement | null;
                  if (fb) fb.style.display = 'flex';
                }}
              />
              <div
                className="absolute inset-0 hidden"
                style={{
                  background: `linear-gradient(135deg, ${sentientColor(n.sentiment)}50, ${sentientColor(n.sentiment)}15)`,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span className="text-2xl font-bold text-white/30">{n.category}</span>
              </div>
              <span className={cn('absolute left-2 top-2 rounded bg-bg/80 px-1.5 py-0.5 text-[10px] font-semibold text-text/80 backdrop-blur')}>
                Traducido del inglés
              </span>
              <span className={cn('absolute right-2 top-2 rounded px-1.5 py-0.5 text-[10px] font-semibold', sentimentBadge(n.sentiment))}>
                {n.category}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-3">
              <h2 className="text-sm font-semibold leading-snug text-text group-hover:text-accent">{n.headline}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted line-clamp-2">{n.summary}</p>
              <div className="mt-auto flex items-center justify-between pt-2 text-[11px] text-muted">
                <span className="font-semibold text-text/70">{n.source}</span>
                <span>{timeAgo(n.ts)}</span>
              </div>
              <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                Leer artículo original →
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

function sentientColor(s: NewsItem['sentiment']): string {
  return s === 'pos' ? '#26a69a' : s === 'neg' ? '#ef5350' : '#2962ff';
}
function sentimentBadge(s: NewsItem['sentiment']): string {
  return s === 'pos' ? 'bg-up/20 text-up' : s === 'neg' ? 'bg-down/20 text-down' : 'bg-accent/20 text-accent';
}
