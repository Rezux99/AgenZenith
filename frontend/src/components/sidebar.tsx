'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, LineChart, Newspaper, FileText, MessageSquare, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/markets', label: 'Markets', icon: LineChart },
  { href: '/news', label: 'News', icon: Newspaper },
  { href: '/reports', label: 'Reports', icon: FileText },
  { href: '/chat', label: 'Chat', icon: MessageSquare },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="flex w-[68px] shrink-0 flex-col items-center border-r border-border bg-panel py-3">
      <Link href="/" className="mb-6 flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-white font-bold">
        P
      </Link>
      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                'group relative flex h-11 w-11 flex-col items-center justify-center rounded-lg transition-colors',
                active ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-panel hover:text-text'
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              <span className="mt-0.5 text-[9px] font-medium tracking-tight">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
