'use client';

import { Search, Bell, Settings, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';

function MarketClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const utc = now.toUTCString().slice(17, 25);
  // market open heuristic: NYSE 9:30–16:00 ET, weekday
  const etHour = (now.getUTCHours() - 5 + 24) % 24;
  const day = now.getUTCDay();
  const isWeekday = day >= 1 && day <= 5;
  const open = isWeekday && ((etHour === 9 && now.getUTCMinutes() >= 30) || (etHour >= 10 && etHour < 16));
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={`flex items-center gap-1 ${open ? 'text-up' : 'text-muted'}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${open ? 'bg-up' : 'bg-muted animate-pulse'}`} />
        {open ? 'MARKET OPEN' : 'MARKET CLOSED'}
      </span>
      <span className="font-mono-nums text-muted">{utc} UTC</span>
    </div>
  );
}

export function Topbar() {
  return (
    <header className="flex h-12 items-center justify-between border-b border-border bg-panel px-4">
      {/* left: logo + name */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold tracking-wide text-text">PORTAL</span>
        <span className="text-xs font-medium text-muted">FINANCIAL INTELLIGENCE</span>
      </div>

      {/* center: search */}
      <div className="flex w-full max-w-md items-center gap-2 rounded-md border border-border bg-bg px-3 py-1.5 text-sm text-muted transition-colors focus-within:border-accent">
        <Search size={16} />
        <input
          type="text"
          placeholder="Search symbol, company, news…"
          className="w-full bg-transparent text-text outline-none placeholder:text-muted"
        />
        <kbd className="rounded border border-border bg-panel px-1 text-[10px] text-muted">⌘K</kbd>
      </div>

      {/* right */}
      <div className="flex items-center gap-4">
        <MarketClock />
        <button className="text-muted hover:text-text"><Bell size={18} /></button>
        <button className="text-muted hover:text-text"><Settings size={18} /></button>
        <button className="flex items-center gap-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-accent to-up text-xs font-bold text-white">F</div>
          <ChevronDown size={14} className="text-muted" />
        </button>
      </div>
    </header>
  );
}
