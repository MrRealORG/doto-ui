import { useEffect, useRef } from 'react';
import type { KitMeta } from './registry';

interface Spark { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; }

/** Cursor-driven sparkle burst — twinkles emit and fade out in the Nothing red. */
export default function Sparkles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true;
    let sparks: Spark[] = [];
    const mouse = { x: -999, y: -999, on: false };
    const spawn = () => {
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = Math.random() * 1.4 + 0.3;
        sparks.push({
          x: mouse.x + (Math.random() - 0.5) * 20,
          y: mouse.y + (Math.random() - 0.5) * 20,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 0.4,
          life: 0,
          max: 30 + Math.random() * 30,
          size: Math.random() * 2 + 1,
        });
      }
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h * dpr;
    };
    const draw = () => {
      if (!visible) { raf = 0; return; }
      raf = requestAnimationFrame(draw);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (mouse.on && Math.random() < 0.7) spawn();
      sparks = sparks.filter((s) => s.life < s.max);
      for (const s of sparks) {
        s.life++;
        s.x += s.vx; s.y += s.vy; s.vy -= 0.008;
        const fade = 1 - s.life / s.max;
        ctx.globalAlpha = fade;
        ctx.fillStyle = 'var(--accent)';
        const r = s.size * (0.4 + fade * 0.9);
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.shadowColor = 'var(--accent)';
        ctx.shadowBlur = 6;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
    };
    const onLeave = () => { mouse.on = false; };
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) draw(); });
    resize();
    const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
    start();
    ro.observe(cv); io.observe(cv);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-[150px] w-[300px] cursor-crosshair overflow-hidden rounded-[26px]"
        style={{ background: '#070708', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 20px 45px -20px rgba(0,0,0,0.85)' }}>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <span className="pointer-events-none absolute bottom-2 right-3 font-mono text-[8px] uppercase tracking-widest text-white/30">
          move the cursor
        </span>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-[.2em] text-white/40">
        Sparkle emission canvas
      </span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'sparkles',
  title: 'Sparkle Emission',
  group: 'motion',
  desc: 'Cursor-driven sparkle particles that emit, drift and fade — a live canvas with additive glow.',
  android: `@Composable
fun Sparkles() {
    // Canvas with particle emission
}`,
  ios: `struct Sparkles: View {
    var body: some View {
        TimelineView(.animation) { _ in
            Canvas { ctx, _ in
                // emit + fade sparkles
            }
        }
    }
}`,
};
