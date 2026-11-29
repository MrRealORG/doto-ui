import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

const W = 288, H = 166;
const PALETTES = [
  { name: 'Red shift', hues: [352, 18, 335] },
  { name: 'Ion blue', hues: [198, 218, 260] },
  { name: 'Neutral', hues: [0, 0, 0] },
];

interface Blob { x: number; y: number; phase: number; scale: number; hue: number; speed: number }

export default function LiquidEther() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: W * .5, y: H * .5, on: false, down: false });
  const live = useRef({ palette: 0, energy: .65, running: true });
  const [palette, setPalette] = useState(0);
  const energy = 65;
  const [running, setRunning] = useState(true);
  live.current = { palette, energy: energy / 100, running };

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.width = W * dpr; el.height = H * dpr;
    const blobs: Blob[] = [
      { x: W * .25, y: H * .45, phase: .2, scale: 1.05, hue: 0, speed: .77 },
      { x: W * .68, y: H * .34, phase: 2.4, scale: .84, hue: 1, speed: .61 },
      { x: W * .56, y: H * .76, phase: 4.1, scale: .96, hue: 2, speed: .52 },
    ];
    let raf = 0, visible = true, t = 0;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const render = () => {
      if (!visible) { raf = 0; return; }
      raf = requestAnimationFrame(render);
      if (!reduce && live.current.running) t += .008;
      const cfg = live.current;
      const colors = PALETTES[cfg.palette].hues;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#08080a'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'screen';
      blobs.forEach((b, i) => {
        const wanderX = Math.sin(t * b.speed + b.phase) * W * .14;
        const wanderY = Math.cos(t * b.speed * 1.3 + b.phase) * H * .18;
        const mx = pointer.current.on ? (pointer.current.x - W / 2) * .2 : 0;
        const my = pointer.current.on ? (pointer.current.y - H / 2) * .2 : 0;
        const x = W * (.3 + i * .19) + wanderX + mx;
        const y = H * (.42 + (i % 2) * .24) + wanderY + my;
        const radius = (56 + i * 12) * b.scale * (1 + cfg.energy * .28) * (pointer.current.down ? 1.15 : 1);
        const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
        g.addColorStop(0, `hsla(${colors[i]}, 83%, 58%, .35)`);
        g.addColorStop(.48, `hsla(${colors[i]}, 86%, 46%, .13)`);
        g.addColorStop(1, `hsla(${colors[i]}, 86%, 38%, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
      // Fine scanline finish, kept subtle so the canvas stays calm.
      ctx.fillStyle = 'rgba(255,255,255,.025)';
      for (let y = 1; y < H; y += 4) ctx.fillRect(0, y, W, 1);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(render);
    });
    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.current.x = ((e.clientX - r.left) / r.width) * W;
      pointer.current.y = ((e.clientY - r.top) / r.height) * H;
    };
    const down = (e: PointerEvent) => { local(e); pointer.current.on = true; pointer.current.down = true; sfx.pop(); };
    const move = (e: PointerEvent) => { local(e); pointer.current.on = true; };
    const up = () => { pointer.current.down = false; };
    const leave = () => { pointer.current.on = false; pointer.current.down = false; };
    io.observe(el); raf = requestAnimationFrame(render);
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', leave); el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', leave); el.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="overflow-hidden rounded-[24px] border border-line" style={{ boxShadow: '0 20px 42px -24px rgba(0,0,0,.85)' }}>
        <canvas ref={canvas} className="block cursor-crosshair touch-none" style={{ width: W, height: H }} aria-label="Liquid ether field" />
      </div>
      <div className="flex w-full items-center gap-1.5">
        {PALETTES.map((p, i) => <button key={p.name} onClick={() => { setPalette(i); sfx.tick(); }} className="rounded-full px-2.5 py-1 font-mono text-[8px] uppercase tracking-[.12em]" style={{ background: palette === i ? 'var(--fg)' : 'color-mix(in srgb, var(--fg) 8%, transparent)', color: palette === i ? 'var(--bg)' : undefined }}>{p.name}</button>)}
        <button onClick={() => { setRunning(!running); sfx.click(); }} className="ml-auto rounded-full px-2.5 py-1 font-mono text-[8px] uppercase tracking-[.12em]" style={{ background: 'color-mix(in srgb, var(--accent) 14%, transparent)', color: ACC }}>{running ? 'Pause' : 'Flow'}</button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'liquid-ether', title: 'Liquid Ether', group: 'motion',
  desc: 'Cursor-stirred liquid color field with three palettes and an energy control.',
  android: `@Composable\nfun LiquidEther() { /* Canvas radial fields */ }`,
  ios: `struct LiquidEther: View { /* TimelineView + radial gradients */ }`,
};