import type { ReactNode } from 'react';
import { Copy } from 'lucide-react';
import CodeBlock from '../../components/CodeBlock';
import { useStore } from '../../store';
import { linkClick } from '../../lib/router';

/* Doc typography — Doto display headings, Inter body, mono labels, one accent. */

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function H1({ kicker, children, lead }: { kicker?: string; children: ReactNode; lead?: ReactNode }) {
  return (
    <header className="mb-10">
      {kicker && <span className="lbl text-accent">{kicker}</span>}
      <h1 className="mt-3 font-dot text-[38px] leading-[1.02] sm:text-[52px]">{children}</h1>
      {lead && <p className="mt-4 max-w-[62ch] text-[15.5px] leading-relaxed text-muted">{lead}</p>}
    </header>
  );
}

export function H2({ children, id }: { children: string; id?: string }) {
  const a = id ?? slugify(children);
  return (
    <h2 id={a} className="group mt-14 mb-4 scroll-mt-24 border-t border-line pt-8 text-[21px] font-semibold tracking-[-0.015em]">
      <a href={`#${a}`} className="flex items-center gap-2.5">
        <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
        {children}
        <span className="font-mono text-[12px] text-muted opacity-0 transition-opacity group-hover:opacity-100">#</span>
      </a>
    </h2>
  );
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-8 mb-3 text-[15.5px] font-semibold tracking-[-0.01em]">{children}</h3>;
}

export function P({ children }: { children: ReactNode }) {
  return <p className="my-4 max-w-[68ch] text-[14.5px] leading-[1.75] text-fg/80">{children}</p>;
}

export function C({ children }: { children: ReactNode }) {
  return <code className="rounded-md border border-line bg-soft px-1.5 py-[1px] font-mono text-[12.5px] text-fg">{children}</code>;
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  const internal = href.startsWith('/');
  return (
    <a href={href} onClick={internal ? linkClick(href) : undefined} target={internal ? undefined : '_blank'} rel={internal ? undefined : 'noopener noreferrer'}
      className="text-fg underline decoration-accent/60 decoration-1 underline-offset-[3px] transition-colors hover:text-accent">
      {children}
    </a>
  );
}

export function Code({ code, title, lang }: { code: string; title?: string; lang?: string }) {
  const { copy } = useStore();
  return (
    <div className="my-5 min-w-0">
      {(title || lang) && (
        <div className="mb-1.5 flex items-center justify-between px-1">
          <span className="font-mono text-[11px] text-muted">{title}</span>
          {lang && <span className="lbl text-muted/70">{lang}</span>}
        </div>
      )}
      <div className="relative">
        <CodeBlock code={code} className="!text-[12px] pr-14" />
        <button onClick={() => copy(code, 'Copied')} aria-label="Copy code"
          className="press absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full border border-line bg-panel text-muted hover:bg-fg hover:text-bg">
          <Copy size={13} />
        </button>
      </div>
    </div>
  );
}

export function Callout({ tone = 'note', title, children }: { tone?: 'note' | 'warn'; title?: string; children: ReactNode }) {
  return (
    <div className={`my-6 rounded-2xl border p-4 sm:p-5 ${tone === 'warn' ? 'border-accent/40 bg-accent/[.06]' : 'border-line bg-panel/70'}`}>
      <div className="flex items-center gap-2">
        <span className={`size-1.5 rounded-full ${tone === 'warn' ? 'bg-accent' : 'bg-fg/60'}`} />
        <span className="lbl text-muted">{title ?? (tone === 'warn' ? 'Heads up' : 'Note')}</span>
      </div>
      <div className="mt-2 text-[13.5px] leading-relaxed text-fg/80 [&_p]:my-2">{children}</div>
    </div>
  );
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-6 overflow-x-auto rounded-2xl border border-line">
      <table className={`w-full ${head.length > 2 ? 'min-w-[520px]' : ''} border-collapse text-left text-[13px]`}>
        <thead>
          <tr className="bg-panel/80">
            {head.map((h) => <th key={h} className="px-4 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[.16em] text-muted">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line align-top">
              {r.map((c, j) => <td key={j} className={`px-4 py-3 leading-relaxed ${j === 0 ? 'whitespace-nowrap text-fg' : 'text-fg/75'}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Steps({ children }: { children: ReactNode[] }) {
  return (
    <ol className="my-6 space-y-0">
      {children.map((c, i) => (
        <li key={i} className="relative grid grid-cols-[34px_1fr] gap-3 pb-6 last:pb-0">
          <span className="relative z-[1] grid size-[30px] place-items-center rounded-full border border-line bg-bg font-dot text-[14px] text-accent">{i + 1}</span>
          {i < children.length - 1 && <span className="absolute left-[15px] top-[32px] bottom-0 w-px bg-line" aria-hidden />}
          <div className="min-w-0 pt-1">{c}</div>
        </li>
      ))}
    </ol>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="my-4 max-w-[68ch] space-y-2">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 text-[14.5px] leading-[1.7] text-fg/80">
          <span className="mt-[11px] size-1 shrink-0 rounded-full bg-accent" aria-hidden />
          <span className="min-w-0">{it}</span>
        </li>
      ))}
    </ul>
  );
}
