import { useMemo, useState } from 'react';
import { SUPPORTED, textCells } from './dotfont';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

const C = 8;      // LED pitch in px
const VIEW = 34;  // visible columns

export default function DotMarquee() {
  const [text, setText] = useState('DOTO UI · GLYPH OS · ');
  const { cells, cols } = useMemo(() => textCells(text || ' '), [text]);
  const loop = Math.max(cols, VIEW);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative overflow-hidden rounded-[18px]"
        style={{ width: VIEW * C + 16, height: 9 * C + 8, background: '#050505', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.08), 0 18px 40px -20px rgba(0,0,0,.8)' }}>
        {/* unlit LEDs */}
        <div className="absolute" style={{ inset: '4px 8px', backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.1) 1.3px, transparent 1.7px)', backgroundSize: `${C}px ${C}px` }} />
        {/* lit LEDs — steps() moves exactly one LED column per tick, like real hardware */}
        <div className="absolute overflow-hidden" style={{ left: 8, right: 8, top: 4 + C, height: 7 * C }}>
          <svg key={text} width={loop * 2 * C} height={7 * C} className="block"
            style={{ ['--mq-shift' as string]: `-${loop * C}px`, animation: `marquee-dots ${(loop * 0.085).toFixed(2)}s steps(${loop}) infinite`, filter: `drop-shadow(0 0 3px ${ACC})` }}>
            {[0, loop].map((off) => cells.map(([x, y]) => (
              <circle key={`${off}-${x}-${y}`} cx={(x + off) * C + C / 2} cy={y * C + C / 2} r={C * 0.38} fill={ACC} />
            )))}
          </svg>
        </div>
      </div>
      <label className="flex w-[240px] items-center gap-2 rounded-full px-3.5 py-2" style={{ background: 'color-mix(in srgb, var(--fg) 7%, transparent)' }}>
        <span className="size-1.5 shrink-0 rounded-full led" />
        <input value={text} onChange={(e) => setText(e.target.value.toUpperCase().replace(SUPPORTED, '').slice(0, 28))}
          aria-label="Marquee text" spellCheck={false}
          className="w-full bg-transparent font-mono text-[11px] uppercase tracking-[.14em] outline-none" />
      </label>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'dot-marquee', title: 'LED Marquee', group: 'motion',
  desc: 'Type anything — it scrolls across a dot-matrix sign, one LED column per tick.',
  android: `@Composable
fun DotMarquee(text: String, pitch: Dp = 8.dp) {
    val cells = remember(text) { textCells(text) }          // same 5×7 font table
    val cols = maxOf(cells.cols, 34)
    val step by rememberInfiniteTransition().animateValue(0, cols, Int.VectorConverter,
        infiniteRepeatable(tween(cols * 85, easing = LinearEasing)))
    Canvas(Modifier.size(pitch * 34, pitch * 7).clipToBounds().background(Color(0xFF050505))) {
        val p = pitch.toPx()
        for (c in 0 until 34) for (r in 0 until 7)
            drawCircle(Color.White.copy(0.1f), p * 0.18f, Offset(c * p + p / 2, r * p + p / 2))
        cells.lit.forEach { (x, y) ->
            val cx = ((x - step + cols) % cols) * p + p / 2
            if (cx < size.width) drawCircle(Accent, p * 0.38f, Offset(cx, y * p + p / 2))
        }
    }
}`,
  ios: `struct DotMarquee: View {
    var text = "DOTO UI · GLYPH OS · "
    let pitch: CGFloat = 8
    var body: some View {
        let cells = textCells(text), cols = max(cells.cols, 34)
        TimelineView(.periodic(from: .now, by: 0.085)) { ctx in
            let step = Int(ctx.date.timeIntervalSinceReferenceDate / 0.085) % cols
            Canvas { g, size in
                for c in 0..<34 { for r in 0..<7 {
                    g.fill(Path(ellipseIn: CGRect(x: CGFloat(c) * pitch + 2.6, y: CGFloat(r) * pitch + 2.6, width: 2.8, height: 2.8)), with: .color(.white.opacity(0.1)))
                } }
                for (x, y) in cells.lit {
                    let cx = CGFloat((x - step + cols) % cols) * pitch
                    g.fill(Path(ellipseIn: CGRect(x: cx + 1, y: CGFloat(y) * pitch + 1, width: pitch - 2, height: pitch - 2)), with: .color(.red))
                }
            }
        }
        .frame(width: 34 * pitch, height: 7 * pitch).padding(8)
        .background(Color(white: 0.02), in: RoundedRectangle(cornerRadius: 18))
    }
}`,
};
