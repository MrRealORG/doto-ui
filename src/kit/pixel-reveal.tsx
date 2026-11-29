import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

const W = 236, H = 168, CELL = 14;

interface P { c: number; r: number; born: number; life: number; hue: number }

export default function PixelReveal() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState(false);
  const parts = useRef<P[]>([]);
  const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL);

  const fire = () => {
    sfx.shutter();
    const next: P[] = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      // random stagger makes the dissolve read as organic, not a grid wipe
      next.push({ c, r, born: Math.random() * 520, life: 380 + Math.random() * 420, hue: Math.random() });
    }
    parts.current = next;
    setRunning(true);
  };

  useEffect(() => {
    if (!running) return;
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    const t0 = performance.now();
    let raf = 0;
    const total = 520 + 420 + 380;

    const draw = (now: number) => {
      const el = now - t0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#08080a';
      ctx.fillRect(0, 0, W, H);

      let alive = 0;
      for (const p of parts.current) {
        const local = el - p.born;
        if (local < 0) { alive++; continue; }
        const k = Math.min(1, local / p.life);       // 0 → 1
        if (k < 1) alive++;

        const x = p.c * CELL, y = p.r * CELL;
        const size = CELL - 2;
        const isAccent = p.hue > 0.86;

        if (k < 0.55) {
          /* phase 1: solid pixel shrinks */
          const s = size * (1 - k / 0.55);
          ctx.fillStyle = isAccent ? 'var(--accent)' : '#f4f4f2';
          ctx.globalAlpha = 1 - k / 0.55 * 0.4;
          ctx.fillRect(x + (size - s) / 2, y + (size - s) / 2, s, s);
        } else {
          /* phase 2: pixel breaks into 4 smaller squares flying apart */
          const kk = (k - 0.55) / 0.45;
          const spread = kk * CELL * 0.9;
          const half = size / 4;
          ctx.globalAlpha = 1 - kk;
          ctx.fillStyle = isAccent ? 'var(--accent)' : '#f4f4f2';
          for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
            ctx.fillRect(x + half + dx * spread - half / 2, y + half + dy * spread - half / 2, half, half);
          }
        }
      }
      ctx.globalAlpha = 1;
      if (alive > 0 && el < total + 400) raf = requestAnimationFrame(draw);
      else { setRunning(false); sfx.bounce(); }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  /* idle shimmer when not revealing */
  useEffect(() => {
    if (running) return;
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    let raf = 0, t = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      t += 0.02;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#08080a'; ctx.fillRect(0, 0, W, H);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const v = Math.sin(t + c * 0.4 + r * 0.35);
        if (v < 0.55) continue;
        ctx.globalAlpha = (v - 0.55) * 0.7;
        ctx.fillStyle = (c + r) % 7 === 0 ? 'var(--accent)' : '#f4f4f2';
        ctx.fillRect(c * CELL + 2, r * CELL + 2, CELL - 4, CELL - 4);
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="overflow-hidden rounded-[24px] border border-line"
        style={{ width: W, height: H, boxShadow: '0 22px 46px -26px rgba(0,0,0,.9)' }}>
        <canvas ref={canvas} className="block" style={{ width: W, height: H }} />
      </div>
      <button onClick={fire} disabled={running}
        className="spring rounded-full px-4 py-1.5 font-mono text-[9px] uppercase tracking-[.2em] disabled:opacity-40"
        style={{ background: 'color-mix(in srgb, var(--accent) 16%, transparent)', color: 'var(--accent)' }}>
        {running ? 'dissolving…' : 'pixel dissolve'}
      </button>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'pixel-reveal', title: 'Pixel Dissolve', group: 'motion',
  desc: 'A randomized pixel dissolve — squares shrink then shatter into four fragments flying apart.',
  android: `@Composable
fun PixelReveal() {
    val cells = remember { List(17 * 12) { it }.shuffled() }
    var on by remember { mutableStateOf(false) }
    Canvas(Modifier.size(236.dp, 168.dp).clip(RoundedCornerShape(24.dp))) {
        val cell = 14.dp.toPx()
        cells.forEachIndexed { i, _ ->
            val c = i % 17; val r = i / 17
            val k = ((i / cells.size.toFloat()) * 900).toLong()
            // phase 1 shrink, phase 2 split into 4 quads
            drawRect(Color.White.copy(0.8f), topLeft = Offset(c * cell + 2, r * cell + 2),
                size = Size(cell - 4, cell - 4))
        }
    }
}`,
  ios: `struct PixelReveal: View {
    let cols = 17, rows = 12
    @State private var on = false
    var body: some View {
        Canvas { ctx, size in
            let cw = size.width / CGFloat(cols), ch = size.height / CGFloat(rows)
            for r in 0..<rows { for c in 0..<cols {
                let delay = Double((r * cols + c) % (cols * rows)) * 0.02
                ctx.opacity = on ? 0.8 : 1
                ctx.fill(Path(CGRect(x: CGFloat(c) * cw + 2, y: CGFloat(r) * ch + 2,
                    width: cw - 4, height: ch - 4)),
                    with: .color(.white.opacity(0.8)))
            } }
        }
        .frame(width: 236, height: 168)
        .onTapGesture { withAnimation(.easeOut(duration: 0.9)) { on.toggle() } }
    }
}`,
};
