import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

interface Node { x: number; y: number; vx: number; vy: number; }

/** Drifting particle constellation — nodes link with lines and repel from the cursor. */
export default function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [count, setCount] = useState(60);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true;
    let nodes: Node[] = [];
    const mouse = { x: -999, y: -999, on: false };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h * dpr;
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
      }));
    };

    const draw = () => {
      if (!visible) { raf = 0; return; }
      raf = requestAnimationFrame(draw);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        if (mouse.on) {
          const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 90 && d > 0) { n.x += (dx / d) * 1.5; n.y += (dy / d) * 1.5; }
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 110) {
            ctx.strokeStyle = `rgba(255,31,44,${(1 - d / 110) * 0.35})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      ctx.fillStyle = 'var(--accent)';
      for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2); ctx.fill(); }
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
    };
    const onLeave = () => { mouse.on = false; };
    const ro = new ResizeObserver(() => { resize(); sfx.tick(); });
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); });
    resize();
    const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
    start();
    ro.observe(cv); io.observe(cv);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerleave', onLeave); };
  }, [count]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-[150px] w-[300px] cursor-crosshair overflow-hidden rounded-[26px]"
        style={{ background: '#070708', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 20px 45px -20px rgba(0,0,0,0.85)' }}>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[9px] uppercase tracking-widest text-white/40">density</span>
        <input type="range" min={20} max={110} value={count} onChange={(e) => setCount(+e.target.value)} className="w-32" />
        <span className="w-8 font-mono text-[10px] text-white/50">{count}</span>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'particles',
  title: 'Particle Constellation',
  group: 'motion',
  desc: 'A drifting particle network with proximity links and cursor repulsion — a live density-tunable canvas.',
  android: `@Composable
fun Particles() {
    // Constellation canvas
}`,
  ios: `struct Particles: View {
    var body: some View {
        TimelineView(.animation) { _ in
            Canvas { ctx, _ in
                // draw nodes + proximity lines
            }
        }
    }
}`,
};
