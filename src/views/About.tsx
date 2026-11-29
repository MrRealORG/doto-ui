import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Footer } from './Overview';
import { ICON_COUNT } from '../lib/icons';
import { WIDGET_COUNT } from '../lib/wcode';
import { COMPONENT_COUNT } from '../lib/ccode';
import { sfx, type SfxName } from '../lib/sfx';
import { useStore } from '../store';

const SOUNDS: [SfxName, string][] = [
  ['click', 'Every button and control tap'], ['tap', 'Softer UI press'],
  ['slide', 'Slider and scrub friction'], ['tick', 'Scroll detent ratchet'],
  ['pop', 'Chips and values settling'], ['on', 'Toggle on — bright two-note'],
  ['off', 'Toggle off — dim single'], ['success', 'Two-note confirmation chime'],
  ['chime', 'Three-tone fanfare'], ['error', 'Dull double thud'],
  ['del', 'Destructive delete'], ['send', 'Upward whoosh'],
  ['receive', 'Message received pop'], ['hold', 'Long-press reached hum'],
  ['bounce', 'Elastic settle'], ['whoosh', 'Tab and sheet transitions'],
  ['unlock', 'Rising unlock arpeggio'], ['startup', 'Device power-on'],
  ['shutter', 'Camera trigger — two transients'],
];

const STACK = [
  ['Engine', 'React 19', 'Concurrent renderer, zero runtime CSS-in-JS'],
  ['Motion', 'Canvas + CSS', 'Springs on transform/opacity only — compositor-safe'],
  ['Icons', 'Lucide', `${ICON_COUNT} vectors, no raster assets`],
  ['Type', 'Doto', 'Variable dot-matrix display face, ROND axis'],
  ['Audio', 'Web Audio API', 'Every sound synthesised live — zero files'],
  ['Build', 'Vite', 'Single-file output, TypeScript, Tailwind v4'],
];

const CHANGELOG = [
  ['v1.6', 'Now', '3D & Depth section — CSS 3D Cube Orbit, Isometric Stack, 3D Ring Carousel, Holographic Panel, Extruded 3D Text and Parallax Depth.'],
  ['v1.5', 'Previous', 'React Bits-inspired motion set: liquid ether, pixel snow, particle type and elastic slider. About copy and counts refreshed.'],
  ['v1.4', 'Previous', 'Canvas motion: Dot Matrix Canvas, Aurora Field, Pixel Dissolve, Signal Flow, Glitch Text and Spotlight Card.'],
  ['v1.3', 'Previous', 'Synthesized Web Audio sound engine, keyboard controls and cross-platform source drawer.'],
  ['v1.2', 'Previous', 'Liquid-glass surfaces, dot-matrix typography and a Nothing OS-inspired component redesign.'],
  ['v1.0', 'First', `${ICON_COUNT} animated glyphs, ${WIDGET_COUNT} widgets and ${COMPONENT_COUNT} components.`],
];

const playSound = (name: SfxName) => (sfx[name] as unknown as () => void)();

export default function About() {
  useStore();
  const [speed, setSpeed] = useState(700);
  const [weight, setWeight] = useState(800);

  return (
    <div className="mx-auto max-w-[1280px] px-5 pb-28 sm:px-8">
      {/* hero */}
      <div className="pt-12">
        <span className="lbl text-muted">About</span>
        <div className="mt-3 flex items-center gap-3">
          <h2 className="font-dot text-[44px] leading-none sm:text-[64px]">DOTO<span className="text-accent">·</span>UI</h2>
          <span className="rounded-full border border-accent/50 px-2.5 py-1 font-mono text-[10px] tracking-[.14em] text-accent">v1.6</span>
        </div>
        <div className="mt-4 flex gap-1.5" aria-hidden>
          {Array.from({ length: 22 }).map((_, i) => (
            <span key={i} className="size-1 rounded-full bg-fg/30"
              style={{ animation: `k-breathe 2.6s ease-in-out ${i * 0.12}s infinite`, background: i % 7 === 3 ? 'var(--accent)' : undefined }} />
          ))}
        </div>
        <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted">
          A dot-matrix design system inspired by Nothing OS — monochrome, one red accent.
          Every component is live, every icon is animated, and every interaction has a synthesised sound.
        </p>
      </div>

      {/* numbers */}
      <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-3">
        {[
          [String(ICON_COUNT), 'Icons', 'animated glyphs, 14 motion modes, dot-matrix render'],
          [String(WIDGET_COUNT), 'Widgets', 'live tiles — clocks, rings, graphs, canvases'],
          [String(COMPONENT_COUNT), 'Components', 'controls, cards, motion, lists — with source'],
        ].map(([n, l, d]) => (
          <div key={l} className="bg-bg p-6">
            <div className="font-dot text-4xl leading-none text-accent">{n}</div>
            <div className="mt-2 text-[14px] font-semibold">{l}</div>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{d}</p>
          </div>
        ))}
      </div>

      {/* sound grid */}
      <section className="mt-16">
        <span className="lbl text-muted">Sound</span>
        <h3 className="mt-3 font-dot text-2xl">{SOUNDS.length} synthesised sounds</h3>
        <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">
          Rendered live from oscillators and filtered noise — no audio files, no network. Tap any tile to hear it.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SOUNDS.map(([k, d]) => (
            <button key={k} data-sfx onClick={() => playSound(k)}
              className="group rounded-2xl border border-line p-3 text-left transition-all hover:border-accent hover:bg-accent/5 active:scale-[.97]">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold capitalize transition-colors group-hover:text-accent">{k}</span>
                <span className="size-1.5 rounded-full bg-fg/20 transition-colors group-hover:bg-accent" />
              </div>
              <p className="mt-1 text-[11px] leading-snug text-muted">{d}</p>
            </button>
          ))}
        </div>
      </section>

      {/* doto specimen */}
      <section className="mt-16">
        <span className="lbl text-muted">Typeface</span>
        <h3 className="mt-3 font-dot text-2xl">Doto, live</h3>
        <div className="mt-6 overflow-hidden rounded-[28px] border border-line">
          <div className="stage grid min-h-[150px] place-items-center px-5 py-8">
            <span className="select-none text-center leading-none"
              style={{ fontFamily: 'Doto, monospace', fontWeight: weight, fontVariationSettings: `"ROND" 70`, fontSize: 'clamp(36px, 8vw, 84px)' }}>
              DOTO UI
            </span>
          </div>
          <div className="flex flex-col gap-4 border-t border-line p-4 sm:flex-row sm:items-center sm:gap-8">
            <label className="flex flex-1 items-center gap-3">
              <span className="lbl w-14 shrink-0 text-muted">Weight</span>
              <input type="range" min={100} max={900} step={100} value={weight} onChange={(e) => setWeight(+e.target.value)} className="w-full" />
              <span className="w-8 shrink-0 font-mono text-[11px] text-muted">{weight}</span>
            </label>
            <label className="flex flex-1 items-center gap-3">
              <span className="lbl w-14 shrink-0 text-muted">Tempo</span>
              <input type="range" min={200} max={1400} step={100} value={speed} onChange={(e) => setSpeed(+e.target.value)} className="w-full" />
              <span className="w-10 shrink-0 font-mono text-[11px] text-muted">{speed}ms</span>
            </label>
          </div>
        </div>
      </section>

      {/* stack */}
      <section className="mt-16">
        <span className="lbl text-muted">Stack</span>
        <h3 className="mt-3 font-dot text-2xl">Built with</h3>
        <div className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {STACK.map(([name, tech, desc]) => (
            <div key={name} className="bg-bg p-5">
              <div className="flex items-baseline justify-between">
                <span className="text-[14px] font-medium">{name}</span>
                <span className="lbl text-accent !text-[9px]">{tech}</span>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* changelog */}
      <section className="mt-16">
        <span className="lbl text-muted">Changelog</span>
        <h3 className="mt-3 font-dot text-2xl">Release notes</h3>
        <div className="mt-6 space-y-px overflow-hidden rounded-3xl border border-line">
          {CHANGELOG.map(([v, when, what], i) => (
            <div key={v} className="grid gap-1.5 p-5 sm:grid-cols-[64px_76px_1fr] sm:items-baseline sm:gap-4"
              style={{ background: i % 2 ? 'color-mix(in srgb, var(--fg) 2%, transparent)' : undefined }}>
              <span className="font-dot text-lg" style={{ color: i === 0 ? 'var(--accent)' : undefined }}>{v}</span>
              <span className="font-mono text-[10px] uppercase tracking-[.16em] text-muted">{when}</span>
              <p className="text-[13px] leading-relaxed text-muted">{what}</p>
            </div>
          ))}
        </div>
      </section>

      {/* creator */}
      <section className="mt-16">
        <span className="lbl text-muted">Creator</span>
        <div className="mt-6 flex flex-col items-start justify-between gap-6 rounded-[28px] border border-line p-7 sm:flex-row sm:items-center sm:p-9">
          <div className="flex items-center gap-5">
            <div className="grid size-16 shrink-0 place-items-center rounded-full"
              style={{ background: 'var(--surface)', boxShadow: 'inset 0 0 0 .5px var(--hair), var(--drop)' }}>
              <span className="grid grid-cols-3 gap-[3px]">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span key={i} className="size-2 rounded-full"
                    style={{ background: i === 4 ? 'var(--accent)' : 'var(--fg)', opacity: i === 4 ? 1 : 0.7, animation: `k-breathe 2.6s ease-in-out ${i * 0.15}s infinite` }} />
                ))}
              </span>
            </div>
            <div>
              <div className="font-dot text-2xl">RealHackers</div>
              <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-muted">
                Designed, built and maintained this entire system — every glyph, spring and sound.
              </p>
            </div>
          </div>
          <a href="https://realhackers.pages.dev/" target="_blank" rel="noopener noreferrer"
            className="spring flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-[13px] font-semibold text-bg hover:bg-accent hover:text-[#0a0a0a]">
            Visit the site <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
