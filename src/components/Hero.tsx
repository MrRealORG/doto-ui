import { useEffect, useRef } from 'react';
import { useStore } from '../store';
import { ArrowUpRight } from 'lucide-react';
import { ICON_COUNT } from '../lib/icons';
import { WIDGET_COUNT } from '../lib/wcode';
import { COMPONENT_COUNT } from '../lib/ccode';
import CopyCommand from './CopyCommand';
import { INIT_CMD, CLI_VERSION, NPM_URL } from '../lib/install';
import { linkClick } from '../lib/router';

/* 5×7 dot-matrix glyphs — drawn by us, so no font loading or pixel sampling */
const FONT: Record<string, string[]> = {
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
};
const COLS = 23;              // text block width in cells ("DOTO" = 4×6−1)
const ROWS = 17;              // two lines + gap

interface P { cx: number; cy: number; x: number; y: number; vx: number; vy: number; acc: boolean }

function glyphs(text: string, col: number, row: number, acc: boolean, out: P[]) {
  let c = col;
  for (const ch of text) {
    FONT[ch]?.forEach((line, r) => [...line].forEach((v, k) => {
      if (v === '1') out.push({ cx: c + k, cy: row + r, x: 0, y: 0, vx: 0, vy: 0, acc });
    }));
    c += 6;
  }
}

interface Engine { recolor: (fg: string, ac: string) => void }

export default function Hero() {
  const { theme, accent, setTab } = useStore();
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);

  /* engine — mounted once */
  useEffect(() => {
    const el = wrap.current!, cv = canvas.current!;
    const ctx = cv.getContext('2d', { alpha: true })!;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const col = { fg: '#f4f4f2', ac: '#ff1f2c' };

    const parts: P[] = [];
    glyphs('DOTO', 0, 0, false, parts);
    glyphs('UI', (COLS - 11) / 2, 10, true, parts);

    const gridLayer = document.createElement('canvas');
    const glowSprite = document.createElement('canvas');
    let w = 0, h = 0, dpr = 1, cell = 10, ox = 0, oy = 0;
    let raf = 0, running = false, visible = true, t0 = performance.now();
    const mouse = { x: 0, y: 0, on: false };

    const fade = (x: number, y: number) => {
      const nx = (x - w / 2) / (w * 0.52), ny = (y - h / 2) / (h * 0.62);
      const d = Math.sqrt(nx * nx + ny * ny);
      return Math.max(0, Math.min(1, 1.25 - d * 1.15));
    };

    const buildLayers = () => {
      gridLayer.width = w * dpr; gridLayer.height = h * dpr;
      const g = gridLayer.getContext('2d')!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = col.fg;
      const r = cell * 0.12;
      const c0 = -Math.ceil(ox / cell), c1 = Math.ceil((w - ox) / cell);
      const r0 = -Math.ceil(oy / cell), r1 = Math.ceil((h - oy) / cell);
      for (let rr = r0; rr < r1; rr++) for (let cc = c0; cc < c1; cc++) {
        const x = ox + cc * cell + cell / 2, y = oy + rr * cell + cell / 2;
        const a = fade(x, y);
        if (a <= 0.02) continue;
        g.globalAlpha = 0.13 * a;
        g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
      }
      const s = Math.ceil(cell * 3.2);
      glowSprite.width = glowSprite.height = s * dpr;
      const q = glowSprite.getContext('2d')!;
      q.setTransform(dpr, 0, 0, dpr, 0, 0);
      const grad = q.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grad.addColorStop(0, col.ac + 'aa'); grad.addColorStop(0.35, col.ac + '44'); grad.addColorStop(1, col.ac + '00');
      q.fillStyle = grad; q.fillRect(0, 0, s, s);
    };

    const resize = (scatter: boolean) => {
      w = Math.max(1, el.clientWidth); h = Math.max(1, el.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h * dpr;
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      cell = Math.min((w * 0.9) / COLS, (h * 0.86) / ROWS);
      ox = (w - cell * COLS) / 2; oy = (h - cell * ROWS) / 2;
      for (const p of parts) {
        const tx = ox + p.cx * cell + cell / 2, ty = oy + p.cy * cell + cell / 2;
        if (scatter && !reduce) {
          const a = Math.random() * 6.2832, d = (0.35 + Math.random() * 0.6) * Math.max(w, h) * 0.6;
          p.x = w / 2 + Math.cos(a) * d; p.y = h / 2 + Math.sin(a) * d; p.vx = p.vy = 0;
        } else if (scatter || reduce) { p.x = tx; p.y = ty; }
      }
      buildLayers();
    };

    const frame = (now: number) => {
      if (!visible) { running = false; return; }
      raf = requestAnimationFrame(frame);
      const t = (now - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.drawImage(gridLayer, 0, 0, w, h);

      const r = cell * 0.12;
      /* scanning column — a soft band sweeping the panel */
      const sweepX = reduce ? -9999 : ((t * 0.16) % 1.35) * (w + cell * 20) - cell * 10;
      if (!reduce) {
        ctx.fillStyle = col.fg;
        const ca = Math.floor((sweepX - ox) / cell) - 3, cb = ca + 6;
        const rr0 = -Math.ceil(oy / cell), rr1 = Math.ceil((h - oy) / cell);
        for (let cc = ca; cc <= cb; cc++) {
          const x = ox + cc * cell + cell / 2, k = 1 - Math.abs(x - sweepX) / (cell * 3.5);
          if (k <= 0) continue;
          for (let rr = rr0; rr < rr1; rr++) {
            const y = oy + rr * cell + cell / 2, a = fade(x, y) * k * 0.22;
            if (a < 0.02) continue;
            ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
          }
        }
      }
      /* cursor torch — idle dots light up red near the pointer */
      if (mouse.on) {
        const R = cell * 5;
        ctx.fillStyle = col.ac;
        const ca = Math.floor((mouse.x - R - ox) / cell), cb = Math.ceil((mouse.x + R - ox) / cell);
        const ra = Math.floor((mouse.y - R - oy) / cell), rb = Math.ceil((mouse.y + R - oy) / cell);
        for (let rr = ra; rr <= rb; rr++) for (let cc = ca; cc <= cb; cc++) {
          const x = ox + cc * cell + cell / 2, y = oy + rr * cell + cell / 2;
          const d = Math.hypot(x - mouse.x, y - mouse.y);
          if (d > R) continue;
          const k = 1 - d / R;
          ctx.globalAlpha = 0.15 + k * 0.75;
          ctx.beginPath(); ctx.arc(x, y, r + k * cell * 0.1, 0, 6.2832); ctx.fill();
        }
      }
      /* particles — spring home, flee the pointer */
      const spr = 0.08, damp = 0.8, rep = cell * 4.4;
      for (const p of parts) {
        const tx = ox + p.cx * cell + cell / 2, ty = oy + p.cy * cell + cell / 2;
        if (reduce) { p.x = tx; p.y = ty; continue; }
        p.vx = (p.vx + (tx - p.x) * spr) * damp;
        p.vy = (p.vy + (ty - p.y) * spr) * damp;
        if (mouse.on) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < rep * rep) { const d = Math.sqrt(d2) || 1, f = (1 - d / rep) * cell * 0.6; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
        }
        p.x += p.vx; p.y += p.vy;
      }
      /* glow under accent + swept dots (pre-rendered sprite, no canvas blur) */
      const gs = cell * 3.2;
      for (const p of parts) {
        const sw = Math.max(0, 1 - Math.abs(p.x - sweepX) / (cell * 3));
        if (!p.acc && sw < 0.05) continue;
        ctx.globalAlpha = p.acc ? 0.7 : sw * 0.5;
        ctx.drawImage(glowSprite, p.x - gs / 2, p.y - gs / 2, gs, gs);
      }
      /* lit dots — two batched fills */
      const pr = cell * 0.36;
      ctx.globalAlpha = 1;
      for (const acc of [false, true]) {
        ctx.fillStyle = acc ? col.ac : col.fg;
        ctx.beginPath();
        for (const p of parts) if (p.acc === acc) { ctx.moveTo(p.x + pr, p.y); ctx.arc(p.x, p.y, pr, 0, 6.2832); }
        ctx.fill();
      }
    };

    const start = () => { if (!running && visible) { running = true; raf = requestAnimationFrame(frame); } };
    const local = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const onMove = (e: PointerEvent) => { const m = local(e); mouse.x = m.x; mouse.y = m.y; mouse.on = true; };
    const onLeave = () => { mouse.on = false; };
    const onDown = (e: PointerEvent) => {
      const m = local(e);
      for (const p of parts) {
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1;
        const f = cell * 2.6 * Math.exp(-d / (cell * 9));
        p.vx += (dx / d) * f; p.vy += (dy / d) * f;
      }
    };

    const ro = new ResizeObserver(() => resize(false));
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); });
    resize(true);
    t0 = performance.now();
    start();
    ro.observe(el); io.observe(el);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);
    cv.addEventListener('pointercancel', onLeave);
    cv.addEventListener('pointerdown', onDown);
    engine.current = { recolor: (fg, ac) => { col.fg = fg; col.ac = ac; buildLayers(); } };
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
      cv.removeEventListener('pointercancel', onLeave);
      cv.removeEventListener('pointerdown', onDown);
      engine.current = null;
    };
  }, []);

  /* colours come straight from state — never from stale computed styles */
  useEffect(() => {
    engine.current?.recolor(theme === 'dark' ? '#f4f4f2' : '#111111', /^#[0-9a-f]{6}$/i.test(accent) ? accent : '#ff1f2c');
  }, [theme, accent]);

  return (
    <section className="relative pt-[62px]">
      {/* full-bleed photographic backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <img src="/images/hero-wide.jpg" alt="" className="h-full w-full object-cover opacity-[.13]" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, color-mix(in srgb, var(--bg) 78%, transparent), var(--bg) 82%)' }} />
      </div>

      <div className="relative mx-auto max-w-[1280px] px-5 pt-10 sm:px-8 sm:pt-14">
        <div className="flex items-center justify-between">
          <span className="lbl text-muted">Design system · v2</span>
          <span className="lbl hidden text-muted sm:inline">Web · Android · iOS</span>
        </div>

        <div ref={wrap} className="relative mt-4 h-[min(48vw,430px)] min-h-[220px] w-full">
          <canvas ref={canvas} className="absolute inset-0 cursor-crosshair [touch-action:pan-y]" role="img" aria-label="Doto UI in dot-matrix" />
        </div>

        <div className="mt-6 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="max-w-md text-[15px] leading-relaxed text-muted">
              Icons, widgets and components inspired by Nothing OS — dot-matrix, monochrome, one red accent — with
              iOS-grade motion. Live previews, plus code for React, Compose and SwiftUI.
            </p>
            <div className="mt-5 flex gap-6 font-mono text-[11px] text-muted">
              <span><span className="text-fg">{ICON_COUNT}</span> icons</span>
              <span><span className="text-fg">{WIDGET_COUNT}</span> widgets</span>
              <span><span className="text-fg">{COMPONENT_COUNT}</span> components</span>
            </div>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:items-end">
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="lbl text-muted">Install</span>
              <a href={NPM_URL} target="_blank" rel="noopener noreferrer"
                className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-muted transition-colors hover:border-accent/60 hover:text-fg">
                npm · doto-ui-cli@{CLI_VERSION}
              </a>
            </div>
            <CopyCommand cmd={INIT_CMD} label="Init command copied" className="w-full sm:w-[320px]" />
            <div className="flex items-center gap-2.5">
              <button onClick={() => setTab('components')}
                className="spring flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-[13px] font-semibold text-bg hover:bg-accent hover:text-[#0a0a0a] active:scale-95">
                Explore components <ArrowUpRight size={15} />
              </button>
              <a href="/docs" onClick={linkClick('/docs')}
                className="spring rounded-full px-5 py-3 text-[13px] font-medium text-muted hover:bg-soft hover:text-fg active:scale-95">
                Read the docs
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
