import { useEffect, useRef } from 'react';
import type { KitMeta } from './registry';

interface Blob { x: number; y: number; vx: number; vy: number; r: number; hue: number }

export default function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    const W = 268, H = 180;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;

    const blobs: Blob[] = Array.from({ length: 4 }, (_, i) => ({
      x: W * (0.2 + i * 0.22), y: H * (0.35 + (i % 2) * 0.3),
      vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.4,
      r: 55 + i * 16, hue: [350, 265, 190, 20][i],
    }));

    let raf = 0, visible = true, running = false, t = 0;

    const draw = () => {
      if (!visible) { running = false; return; }
      raf = requestAnimationFrame(draw);
      t += 0.006;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* dark base */
      ctx.fillStyle = '#070708';
      ctx.fillRect(0, 0, W, H);

      /* additive light blobs — soft-light compositing keeps it velvety */
      ctx.globalCompositeOperation = 'lighter';
      for (const b of blobs) {
        /* organic lissajous drift */
        b.x += b.vx + Math.sin(t * 1.3 + b.hue) * 0.35;
        b.y += b.vy + Math.cos(t * 1.1 + b.hue * 0.7) * 0.28;
        if (b.x < -b.r) b.x = W + b.r; if (b.x > W + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = H + b.r; if (b.y > H + b.r) b.y = -b.r;

        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, `hsla(${b.hue}, 88%, 58%, 0.5)`);
        g.addColorStop(0.45, `hsla(${b.hue}, 88%, 48%, 0.16)`);
        g.addColorStop(1, 'hsla(0,0%,0%,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';

      /* scanline grain for the Nothing hardware feel */
      ctx.globalAlpha = 0.05;
      ctx.fillStyle = '#fff';
      for (let y = (t * 40) % 3; y < H; y += 3) ctx.fillRect(0, y, W, 0.6);
      ctx.globalAlpha = 1;
    };
    const start = () => { if (!running && visible) { running = true; raf = requestAnimationFrame(draw); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); });
    io.observe(cv); start();
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative overflow-hidden rounded-[26px] border border-line"
        style={{ width: 268, height: 180, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.05), 0 24px 50px -26px rgba(0,0,0,.9)' }}>
        <canvas ref={ref} className="absolute inset-0" style={{ width: 268, height: 180 }} />
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="font-dot text-[26px] tracking-[.14em] text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,.8)]">AURORA</span>
        </div>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-[.22em] opacity-40">4 additive light fields · 60fps canvas</span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'aurora', title: 'Aurora Field', group: 'motion',
  desc: 'Four additive light blobs drifting on lissajous paths, composited over a scanline grain.',
  android: `@Composable
fun Aurora() {
    val trans = rememberInfiniteTransition()
    Box(Modifier.size(268.dp, 180.dp).clip(RoundedCornerShape(26.dp)).background(Color(0xFF070708))) {
        listOf(350f, 265f, 190f, 20f).forEachIndexed { i, hue ->
            val x by trans.animateFloat(0f, 1f, infiniteRepeatable(tween(9000 + i * 2200, easing = LinearEasing)))
            val cx = size.width * (0.2f + i * 0.22f) + sin(x * 6.28f) * 40f
            val cy = size.height * (0.35f + (i % 2) * 0.3f) + cos(x * 6.28f) * 30f
            Box(Modifier.offset { IntOffset(cx.roundToInt() - 70, cy.roundToInt() - 70) }
                .size(140.dp).background(
                    Brush.radialGradient(listOf(Color.hsl(hue, 0.88f, 0.58f).copy(0.5f), Color.Transparent)))) }
    }
}`,
  ios: `struct Aurora: View {
    var body: some View {
        TimelineView(.animation) { ctx in
            let t = ctx.date.timeIntervalSinceReferenceDate
            ZStack {
                Color(white: 0.03)
                ForEach(Array([350.0, 265, 190, 20].enumerated()), id: \\.offset) { i, hue in
                    Circle().fill(Color(hue: hue / 360, saturation: 0.88, brightness: 0.58).opacity(0.5))
                        .frame(width: 140).blur(radius: 30)
                        .position(x: 134 + (0.2 + Double(i) * 0.22) * 268 + sin(t * 1.3 + hue) * 40,
                                  y: 90 + cos(t * 1.1 + hue * 0.7) * 28)
                }
            }
        }
        .frame(width: 268, height: 180).clipped()
    }
}`,
};
