import { useEffect, useRef } from 'react';
import { glyph } from './dotfont';
import type { KitMeta } from './registry';

const COLS = 30, ROWS = 18, CELL = 9, R = 64;

export default function DotLens() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!;
    const W = COLS * CELL, H = ROWS * CELL, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;

    /* hidden picture: the letter N, scaled ×2 and centred */
    const pic = new Set<number>();
    glyph('N').forEach((row, r) => {
      for (let k = 0; k < 5; k++) if ((row >> (4 - k)) & 1)
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) pic.add((r * 2 + 2 + a) * COLS + (k * 2 + 10 + b));
    });

    const base = document.createElement('canvas');
    let fg = '', ac = '', raf = 0, visible = true, running = false, frame = 0;
    const pointer = { x: 0, y: 0, on: false };
    const lens = { x: W / 2, y: H / 2 };

    const readColors = () => {
      const cs = getComputedStyle(cv);
      const nfg = cs.color, nac = cs.getPropertyValue('--accent').trim() || '#ff1f2c';
      if (nfg === fg && nac === ac) return;
      fg = nfg; ac = nac;
      base.width = W * dpr; base.height = H * dpr;
      const g = base.getContext('2d')!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i < COLS * ROWS; i++) {
        g.globalAlpha = pic.has(i) ? 0.22 : 0.13;
        g.fillStyle = fg;
        g.beginPath(); g.arc((i % COLS) * CELL + CELL / 2, Math.floor(i / COLS) * CELL + CELL / 2, 1.15, 0, 6.2832); g.fill();
      }
    };

    const draw = (now: number) => {
      if (!visible) { running = false; return; }
      raf = requestAnimationFrame(draw);
      if (frame++ % 30 === 0) readColors();
      const t = now / 1000;
      /* follow the pointer, or wander on a lissajous path when idle */
      const tx = pointer.on ? pointer.x : W / 2 + Math.sin(t * 0.9) * W * 0.32;
      const ty = pointer.on ? pointer.y : H / 2 + Math.sin(t * 1.3 + 1) * H * 0.28;
      lens.x += (tx - lens.x) * 0.18; lens.y += (ty - lens.y) * 0.18;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.drawImage(base, 0, 0, W, H);
      const c0 = Math.max(0, Math.floor((lens.x - R) / CELL)), c1 = Math.min(COLS - 1, Math.ceil((lens.x + R) / CELL));
      const r0 = Math.max(0, Math.floor((lens.y - R) / CELL)), r1 = Math.min(ROWS - 1, Math.ceil((lens.y + R) / CELL));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const x = c * CELL + CELL / 2, y = r * CELL + CELL / 2;
        const k = 1 - Math.hypot(x - lens.x, y - lens.y) / R;
        if (k <= 0) continue;
        const e = k * k * (3 - 2 * k);           // smoothstep falloff
        const hit = pic.has(r * COLS + c);
        ctx.fillStyle = hit ? ac : fg;
        ctx.globalAlpha = hit ? 0.3 + e * 0.7 : 0.13 + e * 0.45;
        ctx.beginPath(); ctx.arc(x, y, 1.15 + e * (hit ? 3.1 : 2.1), 0, 6.2832); ctx.fill();
      }
    };

    const startLoop = () => { if (!running && visible) { running = true; raf = requestAnimationFrame(draw); } };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; startLoop(); });
    const move = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); pointer.x = ((e.clientX - b.left) / b.width) * W; pointer.y = ((e.clientY - b.top) / b.height) * H; pointer.on = true; };
    const leave = () => { pointer.on = false; };
    readColors(); io.observe(cv); startLoop();
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); io.disconnect(); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerleave', leave); };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <canvas ref={ref} className="cursor-none rounded-2xl text-fg" style={{ width: COLS * CELL, height: ROWS * CELL }} aria-label="Dot lens: move to reveal the hidden glyph" />
      <span className="font-mono text-[10px] uppercase tracking-[.22em] opacity-40">Move to reveal</span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'dot-lens', title: 'Dot Lens', group: 'motion',
  desc: 'A dot field that swells under the pointer and reveals a hidden glyph. Idles on a lissajous.',
  android: `@Composable
fun DotLens() {
    var lens by remember { mutableStateOf(Offset.Unspecified) }
    val pic = remember { glyphCells('N', scale = 2, offset = IntOffset(10, 2)) }
    Canvas(Modifier.size(270.dp, 162.dp).pointerInput(Unit) {
        awaitPointerEventScope { while (true) { lens = awaitPointerEvent().changes.first().position } } }) {
        val cell = size.width / 30
        for (r in 0 until 18) for (c in 0 until 30) {
            val p = Offset(c * cell + cell / 2, r * cell + cell / 2)
            val k = if (lens.isSpecified) (1 - (p - lens).getDistance() / 64.dp.toPx()).coerceAtLeast(0f) else 0f
            val hit = (r to c) in pic
            drawCircle(if (hit) Accent else Color.White, 1.15.dp.toPx() * (1 + k * if (hit) 2.7f else 1.8f), p,
                alpha = if (hit) 0.22f + k * 0.78f else 0.13f + k * 0.45f)
        }
    }
}`,
  ios: `struct DotLens: View {
    @State private var lens: CGPoint? = nil
    let pic: Set<Int> = glyphCells("N", scale: 2, col: 10, row: 2, cols: 30)
    var body: some View {
        Canvas { ctx, size in
            let cell = size.width / 30
            for r in 0..<18 { for c in 0..<30 {
                let p = CGPoint(x: CGFloat(c) * cell + cell / 2, y: CGFloat(r) * cell + cell / 2)
                let k = lens.map { max(0, 1 - hypot($0.x - p.x, $0.y - p.y) / 64) } ?? 0
                let hit = pic.contains(r * 30 + c)
                let rad = 1.15 * (1 + k * (hit ? 2.7 : 1.8))
                ctx.fill(Path(ellipseIn: CGRect(x: p.x - rad, y: p.y - rad, width: rad * 2, height: rad * 2)),
                         with: .color((hit ? Color.red : .white).opacity(hit ? 0.22 + k * 0.78 : 0.13 + k * 0.45)))
            } }
        }
        .frame(width: 270, height: 162)
        .onContinuousHover { if case .active(let p) = $0 { lens = p } else { lens = nil } }
    }
}`,
};
