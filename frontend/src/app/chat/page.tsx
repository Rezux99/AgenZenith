'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Globe, Sparkles, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

type Msg = { role: 'user' | 'assistant'; content: string; sources?: string[]; searching?: boolean };

const SAMPLE_PROMPTS = [
  "Summarize today's Fed decision impact on tech stocks",
  "What's driving Bitcoin above $67K?",
  "Compare NVDA vs AMD AI chip guidance",
];

const MOCK_REPLIES: Record<string, { reply: string; sources: string[] }> = {
  default: {
    reply: "Síntesis elaborada a partir de los datos de mercado en tiempo real y del análisis de noticias recientes:\n\n**Puntos clave**\n- El sentimiento de riesgo sigue constructivo, con el S&P 500 cerca de máximos históricos\n- El ciclo de capex de IA sigue intacto: hyperscalers elevan previsiones (NVDA, MSFT, META)\n- Las criptomonedas se benefician de entradas estructurales de ETFs (~$1.200M semanales)\n\n**Qué vigilar**\n- Próximas actas del FOMC para confirmar la senda de recortes\n- Resultados del Q3 del resto del S&P 500 (84% ya reportados)\n- PCE subyacente del viernes como referencia de inflación\n\n*Nota: respuesta generada por el motor de lenguaje `deepseek-v4-flash-free` en modo simulado. Puedo conectarme a búsqueda web en vivo y a un LLM real cuando configures las claves de API en el backend.*",
    sources: ['https://www.bloomberg.com/markets', 'https://www.reuters.com/markets/', 'https://www.coingecko.com'],
  },
};

export default function ChatPage() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  async function ask(text: string) {
    if (!text.trim() || busy) return;
    setInput('');
    setBusy(true);
    setMsgs((m) => [...m, { role: 'user', content: text }, { role: 'assistant', content: '', searching: true }]);
    // Simula búsqueda web + latencia LLM
    await new Promise((r) => setTimeout(r, 1400 + Math.random() * 800));
    const reply = MOCK_REPLIES.default;
    setMsgs((m) => {
      const copy = [...m];
      copy[copy.length - 1] = { role: 'assistant', content: reply.reply, sources: reply.sources };
      return copy;
    });
    setBusy(false);
  }

  return (
    <div className="flex h-[calc(100vh-7rem)]">
      {/* sidebar conversaciones */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-panel md:flex">
        <div className="border-b border-border p-3">
          <button className="flex w-full items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent/90">
            <Plus size={16} /> New Analysis
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 text-xs">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">Recent</div>
          {['Fed Rate-Cut Impact', 'BTC ETF Flows', 'NVDA Q3 Earnings'].map((t, i) => (
            <button key={i} className={cn('flex w-full items-center gap-2 rounded px-2 py-2 text-left text-text/80 transition-colors hover:bg-bg', i === 0 && 'bg-bg text-text')}>
              <MessageSquare size={12} className="text-muted" />
              <span className="truncate">{t}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* panel chat */}
      <div className="flex flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-border px-4 py-2">
          <Sparkles size={16} className="text-accent" />
          <span className="text-sm font-semibold text-text">AI Analysis Assistant</span>
          <span className="rounded bg-amber/15 px-1.5 py-0.5 text-[10px] text-amber">motor: deepseek-v4-flash-free</span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {msgs.length === 0 ? (
            <div className="mx-auto mt-12 max-w-xl text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-up text-white">
                <Sparkles size={28} />
              </div>
              <h2 className="mb-1 text-lg font-semibold text-text">Financial Intelligence Chat</h2>
              <p className="mb-6 text-sm text-muted">Ask about markets, news synthesis, or request a custom report.</p>
              <div className="space-y-2">
                {SAMPLE_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => ask(p)}
                    className="w-full rounded-lg border border-border bg-panel px-3 py-2.5 text-left text-sm text-text/85 transition-colors hover:border-accent/50 hover:bg-bg"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-4">
              {msgs.map((m, i) => (
                <div key={i} className={cn('flex gap-3', m.role === 'user' && 'flex-row-reverse')}>
                  <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white', m.role === 'user' ? 'bg-gradient-to-br from-accent to-up' : 'bg-border')}>
                    {m.role === 'user' ? 'F' : 'AI'}
                  </div>
                  <div className={cn('max-w-[80%] rounded-lg px-3 py-2 text-sm', m.role === 'user' ? 'bg-accent text-white' : 'bg-panel text-text/90')}>
                    {m.searching ? (
                      <div className="flex items-center gap-2 text-muted">
                        <Globe size={14} className="animate-pulse" />
                        <span className="text-xs">Searching the web…</span>
                        <span className="flex gap-0.5">
                          <span className="h-1 w-1 animate-bounce rounded-full bg-muted" style={{ animationDelay: '0ms' }} />
                          <span className="h-1 w-1 animate-bounce rounded-full bg-muted" style={{ animationDelay: '150ms' }} />
                          <span className="h-1 w-1 animate-bounce rounded-full bg-muted" style={{ animationDelay: '300ms' }} />
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                        {m.sources && m.sources.length > 0 && (
                          <div className="mt-2 border-t border-border/50 pt-1.5">
                            <div className="mb-1 text-[10px] font-semibold uppercase text-muted">Fuentes</div>
                            <div className="flex flex-wrap gap-1.5">
                              {m.sources.map((s, j) => (
                                <a key={j} href={s} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded bg-bg px-1.5 py-0.5 text-[11px] text-accent hover:underline">
                                  <Globe size={9} /> {s.replace(/^https?:\/\/(www\.)?/, '')}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* input */}
        <div className="border-t border-border p-3">
          <form
            onSubmit={(e) => { e.preventDefault(); ask(input); }}
            className="mx-auto flex max-w-2xl items-end gap-2 rounded-lg border border-border bg-panel px-3 py-2 focus-within:border-accent"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input); } }}
              placeholder="Ask about markets, news, or request analysis…"
              rows={1}
              className="flex-1 resize-none bg-transparent text-sm text-text outline-none placeholder:text-muted"
            />
            <button type="submit" disabled={busy || !input.trim()} className="rounded-md bg-accent p-2 text-white transition-colors hover:bg-accent/90 disabled:opacity-40">
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
