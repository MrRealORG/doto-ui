import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

const W = 232, H = 288, GAP = 10;

interface Dot { x: number; y: number; target: number; cur: number }

function glyphN(s: number, ox: number, oy: number, out: Dot[]) {
  const rows = ['10001', '11001', '10101', '10011', '10001', '10001', '10001'];
  rows.forEach((row, r) => [...row].forEach((v, c) => {
    if (v === '1') for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      const px = ox + (c * s + a) * 7, py = oy + (r * s + b) * 7;
      if (px < W && py < H) out.push({ x: px, y: py, target: 1, cur: 0 });
    }
  }));
}

export default function DotCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'idle' | 'working' | 'done'>('idle');
  const [pct, setPct] = useState(0);
  const dots = useRef<Dot[]>([]);
  const pointer = useRef({ x: -999, y: -999 });
  const wave = useRef(-1);
  /* the render loop is mounted once, so it reads state through refs */
  const live = useRef({ phase, pct });
  live.current = { phase, pct };

  /* build dot field once */
  useEffect(() => {
    const d: Dot[] = [];
    // faint idle grid across the whole panel
    for (let y = 10; y < H - 8; y += GAP) for (let x = 10; x < W - 8; x += GAP) {
      d.push({ x, y, target: 0, cur: 0 });
    }
    // "N" glyph hidden inside, revealed on completion
    glyphN(2, 68, 82, d);
    dots.current = d;
  }, []);

  /* progress driver */
  useEffect(() => {
    if (phase !== 'working') return;
    const id = setInterval(() => {
      setPct((p) => {
        const n = p + 2;
        if (n >= 100) { setPhase('done'); sfx.pop(); wave.current = 0; return 100; }
        if (n % 12 === 0) sfx.tick();
        return n;
      });
    }, 55);
    return () => clearInterval(id);
  }, [phase]);

  /* render loop */
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    let raf = 0, visible = true, running = false;

    const readColors = () => {
      const cs = getComputedStyle(cv);
      return { fg: cs.color, ac: cs.getPropertyValue('--accent').trim() || '#ff1f2c' };
    };

    const draw = (now: number) => {
      if (!visible) { running = false; return; }
      raf = requestAnimationFrame(draw);
      const t = now / 1000;
      const { fg, ac } = readColors();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (wave.current >= 0) {
        wave.current += 2.6;
        if (wave.current > Math.hypot(W, H)) wave.current = -1;
      }
      const { phase, pct } = live.current;
      const reveal = phase === 'done' ? 1 : phase === 'working' ? pct / 100 : 0;
      const sweepY = phase === 'working' ? H - (H + 40) * (pct / 100) : -999;

      for (const p of dots.current) {
        /* base dimness */
        let a = 0.14, r = 1.2, col = fg;
        const isGlyph = p.target === 1;

        if (phase === 'working') {
          /* sweep band brightens rows it passes */
          const band = Math.abs(p.y - sweepY);
          if (band < 26) { a += (1 - band / 26) * 0.5; r += (1 - band / 26) * 0.9; }
        }
        if (isGlyph && reveal > 0) {
          /* glyph appears top-down with the progress */
          const edge = H * (1 - reveal);
          if (p.y > edge) { a = 0.35 + (p.y - edge) / (H - edge) * 0.5; col = ac; r = 1.8; }
        }
        if (phase === 'done' && isGlyph) { a = 0.95; col = ac; r = 2; }

        /* cursor lens */
        const md = Math.hypot(p.x - pointer.current.x, p.y - pointer.current.y);
        if (md < 58) { const k = 1 - md / 58; a = Math.min(1, a + k * 0.65); r += k * 2.2; col = ac; }

        /* completion shockwave */
        if (wave.current >= 0) {
          const wd = Math.abs(Math.hypot(p.x - W / 2, p.y - H / 2) - wave.current);
          if (wd < 22) { const k = 1 - wd / 22; a = Math.min(1, a + k * 0.8); r += k * 2.4; }
        }

        /* idle shimmer */
        if (phase === 'idle') {
          const sh = Math.sin(t * 1.6 + p.x * 0.02 + p.y * 0.03);
          a += Math.max(0, sh) * 0.1;
        }

        ctx.globalAlpha = a;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const start = () => { if (!running && visible) { running = true; raf = requestAnimationFrame(draw); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); });
    io.observe(cv); start();
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const kick = () => {
    sfx.shutter();
    setPct(0); setPhase('working'); wave.current = -1;
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative overflow-hidden rounded-[26px] border border-line"
        style={{ width: W, height: H, background: '#08080a', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.05), 0 24px 50px -26px rgba(0,0,0,.9)' }}>
        <canvas ref={ref} className="absolute inset-0 cursor-crosshair"
          style={{ width: W, height: H }}
          onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top }; }}
          onPointerLeave={() => { pointer.current = { x: -999, y: -999 }; }}
          onClick={kick} />

        {/* status rail */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-black/70 px-3 py-2 backdrop-blur-md">
          <span className="relative grid size-4 shrink-0 place-items-center">
            {phase === 'working' && <span className="absolute inset-0 animate-spin rounded-full border-2 border-accent border-t-transparent" />}
            {phase === 'idle' && <span className="size-1.5 rounded-full bg-fg/40" />}
            {phase === 'done' && <span className="size-2 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-white/90">
                {phase === 'idle' ? 'Waiting to generate' : phase === 'working' ? 'Generating pixels' : 'Matrix complete'}
              </span>
              <span className="font-mono text-[9px] text-accent tabular-nums">{pct}%</span>
            </div>
            <p className="truncate font-mono text-[8.5px] text-white/40">
              Pixel art, someone on a rooftop ledge…
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-1.5">
        <button onClick={kick} className="spring rounded-full px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[.18em]"
          style={{ background: 'color-mix(in srgb, var(--accent) 16%, transparent)', color: 'var(--accent)' }}>
          {phase === 'working' ? 'working…' : 'generate'}
        </button>
        <button onClick={() => { sfx.click(500); setPhase('idle'); setPct(0); wave.current = -1; }}
          className="spring rounded-full px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[.18em]"
          style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}>reset</button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'dot-canvas', title: 'Dot Matrix Canvas', group: 'motion',
  desc: 'Live canvas dot field — cursor lens, generation sweep, and a shockwave that resolves into a glyph.',
  android: `@Composable
fun DotCanvas() {
    val dots = remember { buildDotField() }
    var progress by remember { mutableFloatStateOf(0f) }
    Canvas(Modifier.size(232.dp, 288.dp).clip(RoundedCornerShape(26.dp))
        .pointerInput(Unit) { detectTapGestures { pos -> wave = pos } }) {
        dots.forEach { d ->
            val md = hypot(d.x - pointer.x, d.y - pointer.y)
            val swell = if (md < 58.dp.toPx()) (1 - md / 58.dp.toPx()) else 0f
            drawCircle(if (swell > 0) Accent else Color.White.copy(0.14f),
                1.2.dp.toPx() + swell * 2.2.dp.toPx(), Offset(d.x, d.y),
                alpha = 0.14f + swell * 0.65f)
        }
    }
}`,
  ios: `struct DotCanvas: View {
    @State private var pointer: CGPoint = .init(x: -999, y: -999)
    var body: some View {
        Canvas { ctx, size in
            for d in dots {
                let md = hypot(d.x - pointer.x, d.y - pointer.y)
                let k = md < 58 ? 1 - md / 58 : 0
                ctx.fill(Path(ellipseIn: CGRect(x: d.x - 1.2 - k * 2.2, y: d.y - 1.2 - k * 2.2,
                    width: 2.4 + k * 4.4, height: 2.4 + k * 4.4)),
                    with: .color((k > 0 ? .red : .white.opacity(0.14))))
            }
        }
        .frame(width: 232, height: 288)
        .gesture(DragGesture(minimumDistance: 0).onChanged { pointer = $0.location })
    }
}`,
};
