import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, Menu, X, ArrowUpRight } from 'lucide-react';
import { PAGES } from './pages';
import ComponentDoc from './ComponentDoc';
import { H1, P, A } from './ui';
import { ITEMS, GROUP_LABEL, GITHUB_URL, NPM_URL, CLI_VERSION } from '../../lib/install';
import { linkClick, setMeta, navigate } from '../../lib/router';
import { GithubMark, NpmMark } from '../../components/BrandIcons';

const GROUP_ORDER = ['controls', 'inputs', 'cards', 'nav', 'feedback', 'lists', 'depth', 'motion', 'widget'];
const GROUPS = GROUP_ORDER.map((g) => ({ id: g, label: GROUP_LABEL[g] ?? g, items: ITEMS.filter((i) => i.group === g) })).filter((g) => g.items.length);

/* linear reading order for prev / next */
const ORDER: { href: string; title: string }[] = [
  ...PAGES.filter((p) => p.section !== 'Project').map((p) => ({ href: `/docs${p.slug ? '/' + p.slug : ''}`, title: p.title })),
  { href: '/docs/components', title: 'Components' },
  ...PAGES.filter((p) => p.section === 'Project').map((p) => ({ href: `/docs/${p.slug}`, title: p.title })),
];

interface Hit { href: string; title: string; sub: string; kind: 'page' | 'component' }
const INDEX: (Hit & { hay: string })[] = [
  ...PAGES.map((p) => ({ href: `/docs${p.slug ? '/' + p.slug : ''}`, title: p.title, sub: p.section, kind: 'page' as const, hay: `${p.title} ${p.description} ${p.keywords}`.toLowerCase() })),
  { href: '/docs/components', title: 'All components', sub: 'Components', kind: 'page', hay: 'components list all gallery index' },
  ...ITEMS.map((i) => ({ href: `/docs/components/${i.name}`, title: i.title, sub: i.name, kind: 'component' as const, hay: `${i.title} ${i.name} ${i.description} ${i.group} ${GROUP_LABEL[i.group ?? ''] ?? ''}`.toLowerCase() })),
];

function search(q: string): Hit[] {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return INDEX
    .map((h) => {
      if (!terms.every((t) => h.hay.includes(t))) return null;
      const t = h.title.toLowerCase();
      const score = terms.reduce((s, x) => s + (t.startsWith(x) ? 6 : t.includes(x) ? 3 : h.sub.includes(x) ? 2 : 1), 0) + (h.kind === 'page' ? 0.5 : 0);
      return { h, score };
    })
    .filter((x): x is { h: (typeof INDEX)[number]; score: number } => !!x)
    .sort((a, b) => b.score - a.score)
    .slice(0, 30)
    .map((x) => x.h);
}

function SideLink({ href, active, children, onGo }: { href: string; active: boolean; children: React.ReactNode; onGo?: () => void }) {
  return (
    <a href={href} onClick={linkClick(href, onGo)} aria-current={active ? 'page' : undefined}
      className={`relative flex items-center gap-2 rounded-lg py-1.5 pl-3 pr-2 text-[13px] transition-colors ${active ? 'bg-soft font-medium text-fg' : 'text-muted hover:text-fg'}`}>
      {active && <span className="absolute left-0 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />}
      <span className="truncate">{children}</span>
    </a>
  );
}

function Sidebar({ path, onGo, autoFocus }: { path: string; onGo?: () => void; autoFocus?: boolean }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => search(q), [q]);
  useEffect(() => { setSel(0); }, [q]);
  useEffect(() => {
    if (autoFocus) input.current?.focus();
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable="true"]');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [autoFocus]);
  const go = (href: string) => { navigate(href); setQ(''); onGo?.(); };
  const section = (name: string) => PAGES.filter((p) => p.section === name);

  return (
    <div className="flex h-full flex-col">
      <div className="relative">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search docs…" aria-label="Search docs"
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, hits.length - 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
            else if (e.key === 'Enter' && hits[sel]) go(hits[sel].href);
            else if (e.key === 'Escape') setQ('');
          }}
          className="w-full rounded-full border border-line bg-panel/80 py-2 pl-9 pr-12 text-[13px] text-fg placeholder:text-muted focus:border-accent/60 focus:outline-none" />
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">⌘K</kbd>
      </div>

      <div className="-mr-2 mt-5 flex-1 overflow-y-auto pr-2 pb-10 [scrollbar-width:thin]">
        {q ? (
          <div>
            <div className="lbl mb-2 px-3 text-muted">{hits.length ? `${hits.length} result${hits.length === 1 ? '' : 's'}` : 'No results'}</div>
            {hits.map((h, i) => (
              <a key={h.href} href={h.href} onClick={(e) => { e.preventDefault(); go(h.href); }} onMouseEnter={() => setSel(i)}
                className={`flex flex-col rounded-lg px-3 py-2 ${i === sel ? 'bg-soft' : ''}`}>
                <span className="text-[13px] text-fg">{h.title}</span>
                <span className="font-mono text-[10.5px] text-muted">{h.kind === 'component' ? `component · ${h.sub}` : h.sub}</span>
              </a>
            ))}
          </div>
        ) : (
          <nav className="space-y-6" aria-label="Docs">
            {(['Getting started', 'Guides'] as const).map((s) => (
              <div key={s}>
                <div className="lbl mb-1.5 px-3 text-muted/80">{s}</div>
                {section(s).map((p) => { const href = `/docs${p.slug ? '/' + p.slug : ''}`; return <SideLink key={href} href={href} active={path === href} onGo={onGo}>{p.title}</SideLink>; })}
              </div>
            ))}
            <div>
              <div className="lbl mb-1.5 px-3 text-muted/80">Project</div>
              {section('Project').map((p) => <SideLink key={p.slug} href={`/docs/${p.slug}`} active={path === `/docs/${p.slug}`} onGo={onGo}>{p.title}</SideLink>)}
            </div>
            <div>
              <div className="lbl mb-1.5 flex items-center justify-between px-3 text-muted/80"><span>Components</span><span className="font-mono tracking-normal">{ITEMS.length}</span></div>
              <SideLink href="/docs/components" active={path === '/docs/components'} onGo={onGo}>All components</SideLink>
              {GROUPS.map((g) => (
                <div key={g.id} className="mt-3">
                  <div className="px-3 pb-1 font-mono text-[10.5px] text-muted/60">{g.label}</div>
                  {g.items.map((i) => <SideLink key={i.name} href={`/docs/components/${i.name}`} active={path === `/docs/components/${i.name}`} onGo={onGo}>{i.title}</SideLink>)}
                </div>
              ))}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}

function ComponentsIndex() {
  return (
    <>
      <H1 kicker="Docs / Components" lead={`${ITEMS.length} components, each a single file you add with one command. Open one for a live preview, install command, files and usage.`}>Components</H1>
      {GROUPS.map((g) => (
        <section key={g.id} className="mt-12">
          <div className="mb-4 flex items-baseline justify-between border-b border-line pb-3">
            <h2 id={g.id} className="scroll-mt-24 text-[16px] font-semibold">{g.label}</h2>
            <span className="font-mono text-[10.5px] text-muted">{g.items.length}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {g.items.map((i) => (
              <a key={i.name} href={`/docs/components/${i.name}`} onClick={linkClick(`/docs/components/${i.name}`)}
                className="group flex min-w-0 flex-col gap-1 rounded-2xl border border-line bg-panel/50 p-4 transition-colors hover:border-accent/50">
                <span className="flex items-center justify-between gap-3">
                  <span className="truncate text-[14px] font-medium group-hover:text-accent">{i.title}</span>
                  <ArrowUpRight size={14} className="shrink-0 text-muted transition-transform group-hover:rotate-45 group-hover:text-accent" />
                </span>
                <span className="font-mono text-[10.5px] text-muted">{i.name}</span>
                <span className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-muted">{i.description}</span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

function resolve(path: string): { node: React.ReactNode; title: string; description: string } {
  const rest = path.replace(/^\/docs\/?/, '');
  if (rest === 'components') return { node: <ComponentsIndex />, title: 'Components', description: `All ${ITEMS.length} Doto UI components with live previews and install commands.` };
  if (rest.startsWith('components/')) {
    const name = rest.slice('components/'.length);
    const it = ITEMS.find((i) => i.name === name);
    return { node: <ComponentDoc key={name} name={name} />, title: it ? it.title : 'Component not found', description: it ? `${it.description} Install: npx doto-ui-cli add ${it.name}` : 'Doto UI component.' };
  }
  const page = PAGES.find((p) => p.slug === rest);
  if (page) { const R = page.render; return { node: <R />, title: page.title, description: page.description }; }
  return {
    node: (<><H1 kicker="Docs / 404">Page not found</H1><P>That docs page doesn't exist. Try the search, or start at the <A href="/docs">introduction</A>.</P></>),
    title: 'Not found', description: 'Doto UI documentation.',
  };
}

export default function Docs({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const { node, title, description } = resolve(path);
  const i = ORDER.findIndex((o) => o.href === path);
  const prev = i > 0 ? ORDER[i - 1] : null, next = i >= 0 && i < ORDER.length - 1 ? ORDER[i + 1] : null;

  useEffect(() => { setMeta(`${title} — Doto UI Docs`, description, path); }, [title, description, path]);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  useEffect(() => { // honour #anchors after route change
    const h = window.location.hash.slice(1);
    if (h) requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView());
  }, [path]);

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
      {/* mobile bar */}
      <div className="sticky top-[62px] z-30 -mx-5 flex items-center gap-3 border-b border-line bg-bg/95 px-5 py-2.5 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:hidden">
        <button onClick={() => setOpen(true)} className="press flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-muted hover:text-fg" aria-label="Open docs menu">
          <Menu size={14} /> Menu
        </button>
        <span className="min-w-0 truncate font-mono text-[11px] text-muted">Docs / <span className="text-fg">{title}</span></span>
      </div>

      <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[260px_minmax(0,1fr)_180px]">
        <aside className="sticky top-[62px] hidden h-[calc(100vh-62px)] pt-8 lg:block">
          <Sidebar path={path} />
        </aside>

        <article key={path} className="min-w-0 pb-24 pt-8 sm:pt-12 lg:pt-14 pop-in">
          {node}
          {(prev || next) && (
            <nav className="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
              {prev ? (
                <a href={prev.href} onClick={linkClick(prev.href)} className="group rounded-2xl border border-line p-4 hover:border-accent/50">
                  <span className="lbl text-muted">← Previous</span>
                  <div className="mt-1.5 text-[14px] font-medium group-hover:text-accent">{prev.title}</div>
                </a>
              ) : <span />}
              {next && (
                <a href={next.href} onClick={linkClick(next.href)} className="group rounded-2xl border border-line p-4 text-right hover:border-accent/50">
                  <span className="lbl text-muted">Next →</span>
                  <div className="mt-1.5 text-[14px] font-medium group-hover:text-accent">{next.title}</div>
                </a>
              )}
            </nav>
          )}
          <footer className="mt-16 flex flex-col gap-3 border-t border-line pt-6 font-mono text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>Doto UI · MIT · not affiliated with Nothing Technology Limited</span>
            <span className="flex items-center gap-4">
              <a href={`${GITHUB_URL}/edit/main/src/views/docs/pages.tsx`} target="_blank" rel="noopener noreferrer" className="hover:text-accent">Edit on GitHub</a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="hover:text-fg" aria-label="GitHub"><GithubMark size={14} /></a>
              <a href={NPM_URL} target="_blank" rel="noopener noreferrer" className="hover:text-fg" aria-label="npm"><NpmMark size={11} /></a>
            </span>
          </footer>
        </article>

        {/* right rail: quick facts */}
        <aside className="sticky top-[62px] hidden h-fit pt-14 xl:block">
          <div className="lbl mb-3 text-muted">Quick start</div>
          <div className="space-y-2 font-mono text-[11px] leading-relaxed text-muted">
            <div><span className="text-accent">$</span> npx doto-ui-cli init</div>
            <div><span className="text-accent">$</span> npx doto-ui-cli add &lt;name&gt;</div>
            <div><span className="text-accent">$</span> npx doto-ui-cli list</div>
          </div>
          <div className="mt-6 space-y-2 text-[12px]">
            <a href={NPM_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-muted hover:text-fg"><NpmMark size={10} /> v{CLI_VERSION}</a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-muted hover:text-fg"><GithubMark size={13} /> MrRealORG/doto-ui</a>
          </div>
        </aside>
      </div>

      {open && createPortal(
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-[320px] flex-col border-r border-line bg-bg p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-dot text-[17px] tracking-[.14em]">DOCS</span>
              <button onClick={() => setOpen(false)} className="press grid size-9 place-items-center rounded-full border border-line" aria-label="Close menu"><X size={15} /></button>
            </div>
            <div className="min-h-0 flex-1"><Sidebar path={path} onGo={() => setOpen(false)} /></div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
