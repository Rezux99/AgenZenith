'use client';

import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getReports } from '@/lib/mock-data';
import { timeAgo } from '@/lib/utils';
import { FileText, Tag } from 'lucide-react';

export default function ReportsPage() {
  const reports = useMemo(() => getReports(), []);
  return (
    <div className="mx-auto max-w-4xl p-4">
      <div className="mb-4 flex items-center gap-2">
        <FileText size={20} className="text-accent" />
        <h1 className="text-lg font-semibold text-text">Informes y síntesis de IA</h1>
        <span className="rounded bg-accent/15 px-2 py-0.5 text-[10px] text-accent">Auto-generados</span>
      </div>

      <div className="space-y-4">
        {reports.map((r) => (
          <article key={r.id} className="overflow-hidden rounded-lg border border-border bg-panel">
            <div className="border-b border-border px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base font-semibold text-text">{r.title}</h2>
                <span className="shrink-0 text-xs text-muted">{timeAgo(r.ts)}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {r.tags.map((t) => (
                  <span key={t} className="flex items-center gap-1 rounded bg-bg px-1.5 py-0.5 text-[10px] text-muted">
                    <Tag size={9} /> {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="prose-headings:text-text prose-strong:text-text prose-a:text-accent prose-code:text-amber prose px-4 py-4 text-sm text-text/90 [&>*:first-child]:mt-0">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                h2: ({ node, ...props }) => <h2 className="mb-2 mt-4 text-base font-semibold text-text" {...props} />,
                h3: ({ node, ...props }) => <h3 className="mb-1 mt-3 text-sm font-semibold text-text" {...props} />,
                p: ({ node, ...props }) => <p className="mb-2 leading-relaxed text-text/85" {...props} />,
                li: ({ node, ...props }) => <li className="ml-4 list-disc text-text/85" {...props} />,
              }}>
                {r.summary_markdown}
              </ReactMarkdown>
            </div>
            <div className="border-t border-border bg-bg px-4 py-2 text-[11px] text-muted">
              <span className="font-semibold">Fuentes: </span>
              {r.sources.join(', ')}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
