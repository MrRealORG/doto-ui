import Hero from '../components/Hero';
import DemoAnimation from '../components/DemoAnimation';
import { ALL, ICON_COUNT } from '../lib/icons';
import { WIDGET_COUNT } from '../lib/wcode';
import { COMPONENT_COUNT } from '../lib/ccode';
import { useStore } from '../store';
import type { Tab } from '../store';
import { ArrowUpRight } from 'lucide-react';
import GetStarted from '../components/GetStarted';
import { NPM_URL } from '../lib/install';
import { linkClick } from '../lib/router';

/* static glyph rivers: only the container transforms, so it costs ~nothing */
function Marquee({ from, dur, rev, dotted }: { from: number; dur: string; rev?: boolean; dotted?: boolean }) {
  const items = ALL.slice(from, from + 30);
  return (
    <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <div className={`mq ${rev ? 'rev' : ''} gap-3 px-1.5`} style={{ ['--mqdur' as string]: dur, willChange: 'transform' }}>
        {[...items, ...items].map((d, i) => {
          const Icon = d.comp;
          return (
            <span key={i} className={`grid size-12 shrink-0 place-items-center rounded-2xl border border-line text-fg/60 ${dotted ? 'dotted dotted-thick' : ''}`}
              style={dotted ? { ['--dot-gap' as string]: 3, ['--dot-size' as string]: 2.6 } : undefined}>
              <Icon size={18} strokeWidth={1.4} />
            </span>
          );
        })}
      </div>
    </div>
  );
}

const SECTIONS: { id: Tab; n: string; title: string; copy: string; count: number; unit: string }[] = [
  { id: 'icons', n: '01', title: 'Icons', copy: 'Animated glyphs with 14 motion modes and a dot-matrix render mode.', count: ICON_COUNT, unit: 'glyphs' },
  { id: 'widgets', n: '02', title: 'Widgets', copy: 'Home-screen widgets that actually run — clocks, rings, players, pads.', count: WIDGET_COUNT, unit: 'widgets' },
  { id: 'components', n: '03', title: 'Components', copy: 'iOS-style, dot-matrix controls with React, Compose and SwiftUI source.', count: COMPONENT_COUNT, unit: 'parts' },
];

export default function Overview() {
  const { setTab } = useStore();

  return (
    <div>
      <Hero />

      {/* SaaS demo animation */}
      <section className="mt-14 sm:mt-16">
        <DemoAnimation />
      </section>

      <section className="mt-14 space-y-3 sm:mt-16" aria-hidden>
        <Marquee from={0} dur="60s" />
        <Marquee from={140} dur="75s" rev dotted />
      </section>

      <GetStarted />

      {/* index */}
      <section className="mx-auto mt-16 max-w-[1280px] px-5 sm:mt-20 sm:px-8">
        <div className="mb-2 flex items-center justify-between">
          <span className="lbl text-muted">Index</span>
          <span className="lbl text-muted">{ICON_COUNT + WIDGET_COUNT + COMPONENT_COUNT} pieces</span>
        </div>
        <div className="border-t border-line">
          {SECTIONS.map((s) => (
            <button key={s.id} onClick={() => setTab(s.id)}
              className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-1 border-b border-line py-6 text-left sm:grid-cols-[72px_1fr_1.4fr_auto] sm:gap-x-8 sm:py-7">
              <span className="lbl text-muted">{s.n}</span>
              <span className="font-dot text-3xl transition-colors duration-300 group-hover:text-accent sm:text-5xl">{s.title}</span>
              <span className="order-last col-span-3 text-[13.5px] leading-relaxed text-muted sm:order-none sm:col-span-1 sm:max-w-sm">{s.copy}</span>
              <span className="flex items-center gap-3">
                <span className="hidden font-mono text-[11px] text-muted sm:inline"><span className="text-fg">{s.count}</span> {s.unit}</span>
                <span className="spring grid size-10 place-items-center rounded-full border border-line group-hover:border-accent group-hover:bg-accent group-hover:text-[#0a0a0a]">
                  <ArrowUpRight size={16} className="spring group-hover:rotate-45" />
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
export function Footer() {
  const { setTab } = useStore();
  return (
    <footer className="mx-auto mt-28 max-w-[1280px] px-5 pb-16 sm:px-8">
      <div className="flex flex-col items-start justify-between gap-8 border-t border-line/80 pt-12 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="relative flex size-2.5">
              <span className="absolute size-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="size-2.5 rounded-full bg-accent" />
            </span>
            <span className="font-dot text-2xl tracking-[.14em]">DOTO UI</span>
          </div>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">
            A dot-matrix design system inspired by Nothing OS. Animated glyphs, live interactive widgets, and iOS-grade liquid glass components.
          </p>
          <div className="mt-4 flex items-center gap-2 font-mono text-[10px] text-muted/60">
            <span>GLYPH OS</span>
            <span>·</span>
            <span>REACT 19</span>
            <span>·</span>
            <span>TAILWIND V4</span>
          </div>
        </div>

        {/* RealHackers Signature Pill */}
        <div className="flex flex-col items-start sm:items-end gap-3">
          <a
            href="https://realhackers.pages.dev/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Made by RealHackers"
            className="group relative flex items-center gap-3.5 rounded-full border border-line bg-surface/40 backdrop-blur-md py-3 pl-6 pr-3 transition-all duration-300 hover:border-accent hover:shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_25%,transparent)]"
          >
            <div className="flex flex-col text-left">
              <span className="font-mono text-[9px] uppercase tracking-[.24em] text-accent font-semibold">Engineered by</span>
              <span className="text-[14px] font-semibold text-fg tracking-tight group-hover:text-accent transition-colors">
                RealHackers
              </span>
            </div>
            <span className="spring grid size-9 place-items-center rounded-full bg-white/10 group-hover:bg-accent group-hover:text-[#0a0a0a] transition-all">
              <ArrowUpRight size={16} className="spring group-hover:rotate-45" />
            </span>
          </a>

          <span className="font-mono text-[10px] text-muted/50 tracking-wider">
            https://realhackers.pages.dev/
          </span>
        </div>
      </div>
      <div className="mt-10 flex flex-col gap-2 border-t border-line/60 pt-6 font-mono text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          Made by Ahmad Raza (MrReal) ·{' '}
          <a href="https://ahmadraza.cv" target="_blank" rel="noopener" className="text-fg hover:text-accent">ahmadraza.cv</a> ·{' '}
          <a href="https://github.com/MrRealORG/doto-ui" target="_blank" rel="noopener" className="text-fg hover:text-accent">GitHub</a> ·{' '}
          <a href={NPM_URL} target="_blank" rel="noopener" className="text-fg hover:text-accent">npm</a> ·{' '}
          <a href="/docs" onClick={linkClick('/docs')} className="text-fg hover:text-accent">Docs</a> ·{' '}
          <a href="/" onClick={linkClick('/', () => setTab('about'))} className="text-fg hover:text-accent">About</a>
          {' '}· MIT License
        </p>
        <p className="max-w-md text-[10px] leading-relaxed text-muted/60 sm:text-right">
          Doto UI is an independent project inspired by Nothing OS. It is not affiliated with, endorsed by, or sponsored by Nothing Technology Limited.
        </p>
      </div>
    </footer>
  );
}
