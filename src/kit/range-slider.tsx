import { useCallback, useRef, useState } from 'react';
import { ACC, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

const MIN = 0, MAX = 2400, STEP = 50, PAD = 11;

export default function RangeSlider() {
  const [lo, setLo] = useState(450);
  const [hi, setHi] = useState(1650);
  const [held, setHeld] = useState<'lo' | 'hi' | null>(null);
  const rail = useRef<HTMLDivElement>(null);

  const valueAt = useCallback((cx: number) => {
    const r = rail.current!.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (cx - r.left - PAD) / (r.width - PAD * 2)));
    return Math.round((MIN + f * (MAX - MIN)) / STEP) * STEP;
  }, []);

  const grab = (e: React.PointerEvent) => {
    const v = valueAt(e.clientX);
    const which = Math.abs(v - lo) <= Math.abs(v - hi) ? 'lo' : 'hi';   // nearest thumb wins
    setHeld(which);
    e.currentTarget.setPointerCapture(e.pointerId);
    which === 'lo' ? setLo(Math.min(v, hi - STEP)) : setHi(Math.max(v, lo + STEP));
  };
  const move = (e: React.PointerEvent) => {
    if (!held) return;
    const v = valueAt(e.clientX);
    held === 'lo' ? setLo(Math.min(v, hi - STEP)) : setHi(Math.max(v, lo + STEP));
  };
  const key = (which: 'lo' | 'hi') => (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const step = d * STEP * (e.shiftKey ? 4 : 1);
    which === 'lo' ? setLo((v) => Math.max(MIN, Math.min(v + step, hi - STEP))) : setHi((v) => Math.min(MAX, Math.max(v + step, lo + STEP)));
  };
  const pct = (v: number) => ((v - MIN) / (MAX - MIN)) * 100;
  const money = (v: number) => `$${v.toLocaleString()}`;
  const ease = held ? 'none' : `left .3s ${SPRING}, width .3s ${SPRING}`;

  const Thumb = ({ which }: { which: 'lo' | 'hi' }) => {
    const v = which === 'lo' ? lo : hi;
    const on = held === which;
    return (
      <div role="slider" tabIndex={0} aria-label={which === 'lo' ? 'Minimum price' : 'Maximum price'}
        aria-valuenow={v} aria-valuemin={MIN} aria-valuemax={MAX} aria-valuetext={money(v)}
        onKeyDown={key(which)}
        className="absolute top-1/2 size-[22px] rounded-full border-[3px] bg-[#0a0a0a] outline-none"
        style={{ left: `calc(${PAD}px + (100% - ${PAD * 2}px) * ${pct(v) / 100})`, borderColor: ACC,
          transform: `translate(-50%,-50%) scale(${on ? 1.15 : 1})`, zIndex: on ? 3 : 2,
          boxShadow: `0 0 0 ${on ? 7 : 5}px color-mix(in srgb, ${ACC} 18%, transparent), 0 4px 14px -4px ${ACC}`,
          transition: on ? 'transform .18s ease, box-shadow .18s ease' : `${ease}, transform .3s ${SPRING}, box-shadow .3s` }} />
    );
  };

  return (
    <div className="w-[248px]">
      <div className="mb-3 flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[.26em] opacity-45">Budget</span>
        <span className="font-dot text-[17px] leading-none tabular-nums">{money(lo)} – {money(hi)}</span>
      </div>
      <div ref={rail} className="relative h-9 cursor-pointer touch-none"
        onPointerDown={grab} onPointerMove={move} onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)}>
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full" style={{ left: PAD, right: PAD, background: LINE }} />
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full"
          style={{ left: `calc(${PAD}px + (100% - ${PAD * 2}px) * ${pct(lo) / 100})`, width: `calc((100% - ${PAD * 2}px) * ${(pct(hi) - pct(lo)) / 100})`, background: ACC, transition: ease }} />
        <Thumb which="lo" />
        <Thumb which="hi" />
      </div>
      <div className="mt-1 flex justify-between font-mono text-[9.5px] opacity-35">
        <span>{money(MIN)}</span><span>{money(MAX)}+</span>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'range-slider', title: 'Dual Range', group: 'controls',
  desc: 'Two thumbs on one rail. The nearest handle grabs, and they never cross.',
  android: `@Composable
fun DualRange() {
    var range by remember { mutableStateOf(450f..1650f) }
    Column(Modifier.width(248.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("BUDGET", fontSize = 10.sp, letterSpacing = 2.6.sp, color = fg.copy(0.45f))
            Text("$\${range.start.toInt()} – $\${range.endInclusive.toInt()}", fontFamily = DotMatrix, fontSize = 17.sp)
        }
        RangeSlider(value = range, onValueChange = { range = it },
            valueRange = 0f..2400f, steps = 47,
            colors = SliderDefaults.colors(thumbColor = Accent, activeTrackColor = Accent,
                inactiveTrackColor = fg.copy(0.14f)))
    }
}`,
  ios: `struct DualRange: View {
    @State private var lo = 450.0
    @State private var hi = 1650.0
    let bounds = 0.0...2400.0
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("BUDGET").font(.system(size: 10)).tracking(2.6).opacity(0.45)
                Spacer()
                Text("$\\(Int(lo)) – $\\(Int(hi))").font(.custom("Doto", size: 17)).monospacedDigit()
            }
            GeometryReader { g in
                let span = g.size.width - 22
                ZStack(alignment: .leading) {
                    Capsule().fill(.primary.opacity(0.14)).frame(height: 3)
                    Capsule().fill(.red)
                        .frame(width: span * (hi - lo) / 2400, height: 3)
                        .offset(x: 11 + span * lo / 2400)
                    ForEach([("lo", lo), ("hi", hi)], id: \\.0) { tag, v in
                        Circle().strokeBorder(.red, lineWidth: 3).background(Circle().fill(.black))
                            .frame(width: 22).offset(x: span * v / 2400)
                            .gesture(DragGesture().onChanged { d in
                                let nv = (d.location.x / span * 2400).clamped(to: bounds)
                                if tag == "lo" { lo = min(nv, hi - 50) } else { hi = max(nv, lo + 50) }
                            })
                    }
                }
            }.frame(height: 36)
        }
        .frame(width: 248)
        .sensoryFeedback(.selection, trigger: lo + hi)
    }
}`,
};
