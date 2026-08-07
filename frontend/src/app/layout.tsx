import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/sidebar';
import { Topbar } from '@/components/topbar';
import { TickerBar } from '@/components/ticker-bar';
import { QuoteProvider } from '@/lib/quote-provider';

export const metadata: Metadata = {
  title: 'Portal — Financial Intelligence',
  description: 'Real-time financial intelligence portal with live markets, news synthesis, and AI analysis.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg text-text antialiased">
        <QuoteProvider>
          <div className="flex h-screen flex-col overflow-hidden">
            <div className="flex flex-1 overflow-hidden">
              <Sidebar />
              <div className="flex flex-1 flex-col overflow-hidden">
                <Topbar />
                <main className="flex-1 overflow-y-auto">{children}</main>
                <TickerBar />
              </div>
            </div>
          </div>
        </QuoteProvider>
      </body>
    </html>
  );
}
