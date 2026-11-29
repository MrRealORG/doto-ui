import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { textCells } from './dotfont';
import type { KitMeta } from './registry';

const W = 288, H = 166;
interface Particle { x: number; y: number; vx: number; vy: number; tx: number; ty: number; red: boolean }

export default function ParticleType() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [text, setText] = useState('DOTO UI');
  const [formed, setFormed] = useState(true);
  const live = useRef({ text, formed }); live.current = { text, formed };
  const pointer = useRef({ x: -999, y: -999 });
  const particles = useRef<Particle[]>([]);

  useEffect(() => {
    const initial = textCells('DOTO UI').cells;
    const spacing = 13;
    particles.current = initial.map(([c, r], i) => ({
      x: 40 + c * spacing, y: 45 + r * spacing, tx: 40 + c * spacing, ty: 45 + r * spacing,
      vx: 0, vy: 0, red: i % 8 === 0,
    }));
  }, []);

  useEffect(() => {
    const cv = canvas.current!; const ctx = cv.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr;
    let raf = 0, visible = true, running = false, lastText = '';
    const regenerate = (value: string) => {
      const { cells } = textCells(value.toUpperCase().slice(0, 12));
      const spacing = Math.min(13, (W - 24) / Math.max(1, (value.length * 6)));
      const width = value.length * 6 * spacing, left = (W - width) / 2, top = (H - 7 * spacing) / 2;
      const old = particles.current;
      particles.current = cells.map(([c, r], i) => {
        const ox = old[i]?.x ?? (Math.random() * W), oy = old[i]?.y ?? (Math.random() * H);
        return { x: ox, y: oy, tx: left + (c + .5) * spacing, ty: top + (r + .5) * spacing, vx: 0, vy: 0, red: i % 9 === 0 };
      });
      lastText = value;
    };
    regenerate(live.current.text);
    const frame = () => {
      if (!visible) { running = false; return; } raf = requestAnimationFrame(frame);
      const { text, formed } = live.current; if (text !== lastText) regenerate(text);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#08080a'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < particles.current.length; i++) {
        const p = particles.current[i];
        const tx = formed ? p.tx : p.tx + Math.sin(i * 73) * 145, ty = formed ? p.ty : p.ty + Math.cos(i * 41) * 90;
        p.vx = (p.vx + (tx - p.x) * .065) * .81; p.vy = (p.vy + (ty - p.y) * .065) * .81;
        const d = Math.hypot(p.x - pointer.current.x, p.y - pointer.current.y);
        if (d < 47 && d > .1) { const f = (1 - d / 47) * 3.8; p.vx += ((p.x - pointer.current.x) / d) * f; p.vy += ((p.y - pointer.current.y) / d) * f; }
        p.x += p.vx; p.y += p.vy;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.red ? 2.3 : 1.7, 0, Math.PI * 2);
        ctx.fillStyle = p.red ? 'var(--accent)' : '#f3f3ef'; ctx.globalAlpha = Math.min(1, .72 + Math.hypot(p.vx, p.vy) * .12); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const start = () => { if (!running && visible) { running = true; raf = requestAnimationFrame(frame); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }); io.observe(cv); start();
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); pointer.current = { x: (e.clientX-r.left)*W/r.width, y: (e.clientY-r.top)*H/r.height }; };
    const leave = () => { pointer.current = { x: -999, y: -999 }; };
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); io.disconnect(); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerleave', leave); };
  }, []);

  const cycle = () => { setFormed((v) => !v); sfx.whoosh(); };
  return (
    <div className="flex w-[288px] flex-col items-center gap-3">
      <canvas ref={canvas} className="block h-[166px] w-[288px] cursor-crosshair overflow-hidden rounded-[24px] border border-line" aria-label="Particle text canvas" />
      <div className="flex w-full items-center gap-2">
        <input value={text} maxLength={12} onChange={(e) => setText(e.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, ''))} aria-label="Particle text" className="min-w-0 flex-1 rounded-full border border-line bg-transparent px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest outline-none focus:border-accent" />
        <button onClick={cycle} className="rounded-full px-3 py-1.5 font-mono text-[9px] uppercase tracking-widest" style={{ background: 'color-mix(in srgb, var(--accent) 16%, transparent)', color: 'var(--accent)' }}>{formed ? 'Scatter' : 'Assemble'}</button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'particle-type', title: 'Particle Type', group: 'motion',
  desc: 'Editable dot-matrix text assembles from a particle cloud; cursor repels the dots, click to scatter.',
  android: `@Composable\nfun ParticleType(text: String) { /* Canvas spring particles -> glyph cells */ }`,
  ios: `struct ParticleType: View { /* Canvas particles assemble into dotfont path */ }`,
};