import { useEffect, useRef } from 'react';
import type { KitMeta } from './registry';

/** Layered animated waves — three translucent bands drift at different speeds. */
export default function Waves() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, t = 0;

    const layers = [
      { amp: 12, freq: 1.4, speed: 0.6, y: 0.55, color: 'rgba(255,31,44,0.16)' },
      { amp: 9, freq: 1.9, speed: 0.9, y: 0.68, color: 'rgba(255,31,44,0.10)' },
      { amp: 6, freq: 2.4, speed: 1.3, y: 0.8, color: 'rgba(255,31,44,0.05)' },
    ];

    const resize = () => {
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h * dpr;
    };

    const draw = () => {
      if (!visible) { raf = 0; return; }
      raf = requestAnimationFrame(draw);
      t += 0.016;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const layer of layers) {
        ctx.beginPath();
        const baseY = h * layer.y;
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 6) {
          const y = baseY + Math.sin((x / w) * Math.PI * 2 * layer.freq + t * layer.speed * 2) * layer.amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = layer.color;
        ctx.fill();
      }
    };

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); });
    resize();
    const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
    start();
    const ro = new ResizeObserver(resize);
    io.observe(cv); ro.observe(cv);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-[150px] w-[300px] overflow-hidden rounded-[26px]"
        style={{ background: '#070708', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 20px 45px -20px rgba(0,0,0,0.85)' }}>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <span className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 font-dot text-[13px] uppercase tracking-[.2em] text-white/70">
          Layered Waves
        </span>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-[.2em] text-white/40">three drifting wave bands</span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'waves',
  title: 'Layered Waves',
  group: 'motion',
  desc: 'Three translucent wave bands drift at different speeds — a continuous animated background layer.',
  android: `@Composable
fun Waves() {
    // Wave canvas
}`,
  ios: `struct Waves: View {
    var body: some View {
        TimelineView(.animation) { _ in
            Canvas { ctx, _ in
                // draw stacked sine waves
            }
        }
    }
}`,
};
