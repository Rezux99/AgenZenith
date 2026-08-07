'use client';

// Provider de datos live: intenta WS del gateway (:4000/stream); si no conecta en 1.5s, cae a mock random-walk.
// Componentes consumen via useQuotes() / useSymbol(symbol).

import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { Quote, step, getSnapshot, getAllSnapshots, TICKER_SYMBOLS } from './mock-data';

type QuoteMap = Record<string, Quote>;

type Ctx = {
  quotes: QuoteMap;
  loading: boolean;
  live: boolean; // true = WS conectado a backend real, false = mock simulado
};

const QuoteContext = createContext<Ctx>({ quotes: {}, loading: true, live: false });

export function useQuotes() {
  return useContext(QuoteContext);
}

export function useSymbol(symbol: string) {
  const { quotes, live } = useContext(QuoteContext);
  return { quote: quotes[symbol], live };
}

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [quotes, setQuotes] = useState<QuoteMap>({});
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const mockTimer = useRef<NodeJS.Timeout | null>(null);

  // init snapshots
  useEffect(() => {
    const init: QuoteMap = {};
    for (const s of TICKER_SYMBOLS) {
      const q = getSnapshot(s);
      if (q) init[s] = q;
    }
    setQuotes(init);
    setLoading(false);
  }, []);

  // intenta WS real con timeout
  useEffect(() => {
    let cancelled = false;
    const timeout = setTimeout(() => {
      if (cancelled) return;
      // fallback a mock streaming
      startMock();
    }, 1500);

    try {
      const ws = new WebSocket('ws://localhost:4000/stream');
      wsRef.current = ws;
      ws.onopen = () => {
        if (cancelled) { ws.close(); return; }
        clearTimeout(timeout);
        setLive(true);
        // subscribe a símbolos
        ws.send(JSON.stringify({ type: 'subscribe', symbols: TICKER_SYMBOLS }));
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.symbol && typeof msg.price === 'number') {
            setQuotes((prev) => ({ ...prev, [msg.symbol]: msg as Quote }));
          } else if (Array.isArray(msg)) {
            setQuotes((prev) => {
              const next = { ...prev };
              for (const q of msg) if (q.symbol) next[q.symbol] = q;
              return next;
            });
          }
        } catch { /* ignore */ }
      };
      ws.onclose = () => { if (!cancelled) startMock(); };
      ws.onerror = () => { ws.close(); };
    } catch {
      clearTimeout(timeout);
      startMock();
    }

    function startMock() {
      if (mockTimer.current) return;
      setLive(false);
      mockTimer.current = setInterval(() => {
        setQuotes((prev) => {
          const next = { ...prev };
          for (const s of TICKER_SYMBOLS) {
            next[s] = step(s);
          }
          return next;
        });
      }, 1000);
    }

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      if (mockTimer.current) { clearInterval(mockTimer.current); mockTimer.current = null; }
      if (wsRef.current) { try { wsRef.current.close(); } catch {} wsRef.current = null; }
    };
  }, []);

  return (
    <QuoteContext.Provider value={{ quotes, loading, live }}>
      {children}
    </QuoteContext.Provider>
  );
}

// Hook auxiliar para un único símbolo con valor actualizado
export function useQuote(symbol: string): Quote | undefined {
  const { quotes } = useContext(QuoteContext);
  return quotes[symbol];
}
