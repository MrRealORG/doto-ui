import { useEffect, useRef } from 'react';
import type { KitMeta } from './registry';

const W = 248, H = 158;

interface Strand { phase: number; amp: number; speed: number; hue: number; y: number }

export default function FlowLines() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;

    const strands: Strand[] = Array.from({ length: 9 }, (_, i) => ({
      phase: (i / 9) * Math.PI * 2,
      amp: 8 + (i % 3) * 6,
      speed: 0.7 + i * 0.09,
      hue: i % 3 === 0 ? 350 : i % 3 === 1 ? 265 : 200,
      y: H * (0.2 + (i / 8) * 0.6),
    }));

    let raf = 0, visible = true, running = false, t = 0;

    const draw = () => {
      if (!visible) { running = false; return; }
      raf = requestAnimationFrame(draw);
      t += 0.012;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'lighter';
      for (const s of strands) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 4) {
          const n = x / W;
          /* layered sines give the strand a woven, organic sway */
          const y = s.y
            + Math.sin(t * s.speed + s.phase + n * 5) * s.amp
            + Math.sin(t * s.speed * 1.7 + n * 2.4) * s.amp * 0.35;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `hsla(${s.hue}, 90%, 62%, 0.5)`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        /* travelling bright node along each strand */
        const nx = ((t * s.speed * 0.25 + s.phase) % 1) * W;
        const nn = nx / W;
        const ny = s.y
          + Math.sin(t * s.speed + s.phase + nn * 5) * s.amp
          + Math.sin(t * s.speed * 1.7 + nn * 2.4) * s.amp * 0.35;
        const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, 14);
        g.addColorStop(0, `hsla(${s.hue}, 95%, 75%, 0.9)`);
        g.addColorStop(1, 'hsla(0,0%,0%,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(nx, ny, 14, 0, 6.2832); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    };
    const start = () => { if (!running && visible) { running = true; raf = requestAnimationFrame(draw); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); });
    io.observe(cv); start();
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative overflow-hidden rounded-[26px] border border-line"
        style={{ width: W, height: H, background: '#070708', boxShadow: '0 22px 46px -26px rgba(0,0,0,.9)' }}>
        <canvas ref={ref} className="absolute inset-0" style={{ width: W, height: H }} />
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="font-mono text-[9px] uppercase tracking-[.28em] text-white/60">signal flow</span>
        </div>
      </div>
      <span className="font-mono text-[9px] uppercase tracking-[.22em] opacity-40">9 woven strands · travelling nodes</span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'flow-lines', title: 'Signal Flow', group: 'motion',
  desc: 'Nine woven sine strands with a bright node travelling along each — additive blended canvas.',
  android: `@Composable
fun FlowLines() {
    val strands = remember { List(9) { Strand(it) } }
    Canvas(Modifier.size(248.dp, 158.dp).clip(RoundedCornerShape(26.dp)).background(Color(0xFF070708))) {
        strands.forEach { s ->
            val path = Path()
            for (x in 0..248 step 4) {
                val n = x / 248f
                val y = s.y + sin(t * s.speed + s.phase + n * 5f) * s.amp
                    + sin(t * s.speed * 1.7f + n * 2.4f) * s.amp * 0.35f
                if (x == 0) path.moveTo(0f, y) else path.lineTo(x.toFloat(), y)
            }
            drawPath(path, Color.hsl(s.hue, 0.9f, 0.62f).copy(0.5f), style = Stroke(2f))
        }
    }
}`,
  ios: `struct FlowLines: View {
    var body: some View {
        TimelineView(.animation) { ctx in
            let t = ctx.date.timeIntervalSinceReferenceDate
            Canvas { c, size in
                for i in 0..<9 {
                    var p = Path()
                    for x in stride(from: 0.0, through: size.width, by: 4) {
                        let n = x / size.width
                        let y = size.height * (0.2 + Double(i) / 8 * 0.6)
                            + sin(t * (0.7 + Double(i) * 0.09) + Double(i) + n * 5) * 10
                        if x == 0 { p.move(to: CGPoint(x: 0, y: y)) } else { p.addLine(to: CGPoint(x: x, y: y)) }
                    }
                    c.stroke(p, with: .color(.white.opacity(0.5)), lineWidth: 1.4)
                }
            }
        }
        .frame(width: 248, height: 158)
    }
}`,
};
