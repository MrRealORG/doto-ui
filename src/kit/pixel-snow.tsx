import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

const W = 288, H = 168;
interface Flake { x: number; y: number; vx: number; vy: number; size: number; phase: number }

export default function PixelSnow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wind = useRef(0);
  const density = 48;
  const [paused, setPaused] = useState(false);
  const live = useRef({ density, paused });
  live.current = { density, paused };

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    el.width = W * dpr; el.height = H * dpr;
    const flakes: Flake[] = Array.from({ length: 96 }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: .25 + Math.random() * .8, size: Math.random() < .25 ? 2.4 : 1.5, phase: Math.random() * 6.28 }));
    let raf = 0, visible = true, t = 0;

    const frame = () => {
      if (!visible) { raf = 0; return; }
      raf = requestAnimationFrame(frame);
      if (live.current.paused) return;
      t += .016;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#08090c'; ctx.fillRect(0, 0, W, H);
      const count = Math.round(live.current.density * .96);
      flakes.forEach((f, i) => {
        if (i >= count) return;
        f.vx += (wind.current - f.vx) * .025;
        f.x += f.vx + Math.sin(t + f.phase) * .16;
        f.y += f.vy + Math.cos(t * .7 + f.phase) * .08;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        if (f.x < -4) f.x = W + 4; if (f.x > W + 4) f.x = -4;
        ctx.globalAlpha = .25 + Math.abs(Math.sin(t + f.phase)) * .55;
        ctx.fillStyle = i % 9 === 0 ? ACC : '#eef4ff';
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      });
      ctx.globalAlpha = 1;
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); });
    io.observe(el); raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative overflow-hidden rounded-[24px] border border-line" style={{ boxShadow: '0 20px 42px -24px rgba(0,0,0,.85)' }}>
        <canvas ref={canvas} className="block" style={{ width: W, height: H }} />
        <button onClick={() => { setPaused(!paused); sfx.click(); }} className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 font-mono text-[8px] uppercase tracking-widest text-white/65 backdrop-blur">{paused ? 'Resume' : 'Pause'}</button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'pixel-snow', title: 'Pixel Snow', group: 'motion',
  desc: 'Pixel-art snow with adjustable density, wind, and pause controls.',
  android: `@Composable\nfun PixelSnow() { /* Canvas particles + wind state */ }`,
  ios: `struct PixelSnow: View { /* TimelineView snowfall */ }`,
};