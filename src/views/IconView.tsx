import { useMemo, useState } from 'react';
import { Search, Ghost } from 'lucide-react';
import { ALL, CATEGORIES, ICON_COUNT, motionFor } from '../lib/icons';
import { useStore } from '../store';

const DUR: Record<string, number> = {
  draw: 2.6, trace: 3.4, breathe: 3.2, heartbeat: 1.5, swing: 2.1, flicker: 2.6,
  flip: 2.6, spin: 2.2, steps: 2, pulse: 1.9, bounce: 1.7, nudge: 1.9,
};

import { Footer } from './Overview';

export default function IconView() {
  const s = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ALL.filter(
      (d) =>
        (cat === 'all' || d.cat === cat) &&
        (!needle || d.label.includes(needle) || d.name.toLowerCase().includes(needle) || d.catLabel.toLowerCase().includes(needle))
    );
  }, [q, cat]);

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 pb-24">
      {/* filter row */}
      <div className="pt-6 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="group flex items-center gap-2.5 rounded-full border border-line bg-panel/70 px-4 py-2.5 w-full lg:w-80 focus-within:border-accent/70 transition-colors">
          <Search size={15} className="text-muted group-focus-within:text-accent transition-colors" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${ICON_COUNT} glyphs...`}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted/60"
          />
          {q && (
            <button onClick={() => setQ('')} className="press text-muted hover:text-fg font-mono text-xs">✕</button>
          )}
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[{ id: 'all', label: 'All' }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.label }))].map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={`press shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                cat === c.id ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-fg hover:border-fg/40'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="hidden lg:block ml-auto lbl text-muted">
          {filtered.length} / {ICON_COUNT} SHOWN
        </div>
      </div>

      {/* grid */}
      {filtered.length === 0 ? (
        <div className="mt-20 flex flex-col items-center gap-4 text-center">
          <Ghost size={48} strokeWidth={1.2} className="a-swing text-muted" />
          <div className="font-dot text-xl text-muted">no glyphs found</div>
          <button onClick={() => { setQ(''); setCat('all'); }} className="press rounded-full border border-line px-4 py-2 text-xs text-muted hover:text-fg">
            Reset filters
          </button>
        </div>
      ) : (
        <div className="icons-wrap mt-6 grid gap-2.5 [grid-template-columns:repeat(auto-fill,minmax(104px,1fr))]" data-motion={s.motion} key={`${cat}-${q}`}>
          {filtered.map((d, i) => {
            const a = motionFor(d.anim, s.anim);
            const Icon = d.comp;
            return (
              <button
                key={d.name}
                onClick={() => s.openDrawer({ kind: 'icon', id: d.label })}
                className="icon-card press group relative flex aspect-[5/6] flex-col items-center justify-center gap-2.5 rounded-2xl border border-line bg-panel/50 backdrop-blur-sm hover:border-accent/50 hover:bg-soft pop-in"
                style={{ animationDelay: `${Math.min(i, 60) * 14}ms` }}
                title={`${d.name} · ${a}`}
              >
                <span className="absolute top-2 right-2 size-1 rounded-full bg-fg/20 group-hover:bg-accent transition-colors" />
                <span
                  className={`glyph a-${a} text-fg transition-colors duration-300 group-hover:text-accent ${s.dotted ? 'dotted dotted-thick' : ''}`}
                  style={{ ['--dur' as string]: `${(DUR[a] ?? 2.4) / s.speed}s`, ['--ad' as string]: `${(i % 48) * 0.06}s`, ['--dot-gap' as string]: s.dotGap, ['--dot-size' as string]: s.stroke * 1.7 }}
                >
                  <Icon size={s.size} strokeWidth={s.stroke} />
                </span>
                <span className="font-mono text-[9.5px] text-muted group-hover:text-fg transition-colors truncate max-w-full px-2">
                  {d.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
      <Footer />
    </div>
  );
}
