import { useEffect, useRef } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

interface Ring { x: number; y: number; r: number; life: number; }

/** Cursor ripple rings — click to pulse, move to trail expanding ripples. */
export default function Ripple() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true;
    let rings: Ring[] = [];

    const emit = (x: number, y: number) => { rings.push({ x, y, r: 0, life: 0 }); sfx.tick(); };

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
      rings = rings.filter((r) => r.life < 1);
      for (const r of rings) {
        r.r += 3.2; r.life += 0.012;
        const a = 1 - r.life;
        ctx.strokeStyle = `rgba(255,31,44,${a * 0.6})`;
        ctx.lineWidth = 1.5 * a;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const emitAccum = { last: 0 };
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const now = performance.now();
      if (now - emitAccum.last > 220) { emit(x, y); emitAccum.last = now; }
    };
    const onDown = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      emit(e.clientX - r.left, e.clientY - r.top);
    };
    const onLeave = () => { rings = []; };

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); });
    resize();
    const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
    start();
    const ro = new ResizeObserver(resize);
    io.observe(cv); ro.observe(cv);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-[150px] w-[300px] cursor-pointer overflow-hidden rounded-[26px]"
        style={{ background: '#070708', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 20px 45px -20px rgba(0,0,0,0.85)' }}>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <span className="pointer-events-none absolute bottom-2 right-3 font-mono text-[8px] uppercase tracking-widest text-white/30">
          click to pulse
        </span>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-[.2em] text-white/40">cursor ripple rings</span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'ripple',
  title: 'Ripple Pulse',
  group: 'motion',
  desc: 'Expanding ripple rings emitted from the cursor — click to pulse, move to trail ripples across the surface.',
  android: `@Composable
fun Ripple() {
    // Ripple ring canvas
}`,
  ios: `struct Ripple: View {
    var body: some View {
        TimelineView(.animation) { _ in
            Canvas { ctx, _ in
                // draw expanding rings
            }
        }
    }
}`,
};
