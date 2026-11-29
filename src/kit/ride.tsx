import { useEffect, useState } from 'react';
import { MessageCircle, Phone, Star } from 'lucide-react';
import { ACC, FAINT, INK } from './tokens';
import type { KitMeta } from './registry';

const ROUTE = 'M26 146 C 66 146, 64 98, 104 96 S 150 50, 196 48 L 238 46';
const LOOP = 12;

export default function RideTracker() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((v) => (v + 1) % LOOP), 1000);
    return () => clearInterval(id);
  }, []);
  const eta = LOOP - t;
  return (
    <div className="glass w-[276px] overflow-hidden p-0" style={{ borderRadius: 26 }}>
      <div className="relative h-[170px]" style={{ backgroundImage: 'radial-gradient(circle, color-mix(in srgb, var(--fg) 10%, transparent) 1px, transparent 1.3px)', backgroundSize: '12px 12px' }}>
        <svg viewBox="0 0 264 170" className="absolute inset-0 size-full" aria-hidden>
          {['M0 70 H264', 'M0 122 H264', 'M64 0 V170', 'M168 0 V170'].map((d) => (
            <path key={d} d={d} stroke="color-mix(in srgb, var(--fg) 7%, transparent)" strokeWidth="10" />
          ))}
          <path d={ROUTE} fill="none" stroke="color-mix(in srgb, var(--fg) 18%, transparent)" strokeWidth="5" strokeLinecap="round" />
          <path d={ROUTE} fill="none" stroke={ACC} strokeWidth="5" strokeLinecap="round" pathLength={100} strokeDasharray="100"
            style={{ animation: `route ${LOOP}s linear infinite`, filter: `drop-shadow(0 0 4px ${ACC})` }} />
          <circle cx="238" cy="46" r="11" fill={ACC} opacity=".18"><animate attributeName="r" values="7;15;7" dur="1.8s" repeatCount="indefinite" /></circle>
          <circle cx="238" cy="46" r="5" fill={ACC} />
          <g>
            <circle r="9" fill="var(--surface)" stroke={ACC} strokeWidth="2.5" />
            <circle r="3" fill={ACC} />
            <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path={ROUTE} />
          </g>
        </svg>
        <div className="absolute left-3 top-3 rounded-full px-3 py-1.5" style={{ background: 'var(--surface)', boxShadow: 'inset 0 0 0 .5px var(--hair), var(--drop)' }}>
          <span className="font-dot text-[17px] leading-none">{eta}</span>
          <span className="ml-1 font-mono text-[9px] uppercase tracking-[.18em] opacity-50">min away</span>
        </div>
      </div>
      <div className="flex items-center gap-3 p-3.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-full font-mono text-[11px] font-bold" style={{ background: ACC, color: INK }}>KA</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[13px] font-semibold">Kai <Star size={11} fill="currentColor" className="opacity-60" /><span className="text-[11px] font-normal opacity-50">4.97</span></div>
          <div className="font-mono text-[9.5px] uppercase tracking-[.16em] opacity-50">EV · N0 THNG</div>
        </div>
        {[MessageCircle, Phone].map((I, i) => (
          <button key={i} aria-label={i ? 'Call driver' : 'Message driver'} className="grid size-9 place-items-center rounded-full transition-transform active:scale-90" style={{ background: FAINT }}><I size={14} /></button>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'ride', title: 'Ride Tracker', group: 'cards',
  desc: 'The car follows the route with SVG motion while the traveled path fills in red.',
  android: `@Composable
fun RideTracker() {
    val p by rememberInfiniteTransition().animateFloat(0f, 1f, infiniteRepeatable(tween(12_000, easing = LinearEasing)))
    val route = remember { Path().apply { moveTo(26f, 146f); cubicTo(66f, 146f, 64f, 98f, 104f, 96f)
        cubicTo(144f, 94f, 150f, 50f, 196f, 48f); lineTo(238f, 46f) } }
    val measure = remember { PathMeasure().apply { setPath(route, false) } }
    Canvas(Modifier.size(264.dp, 170.dp)) {
        scale(density) {
            drawPath(route, fg.copy(0.18f), style = Stroke(5f, cap = StrokeCap.Round))
            val done = Path().also { measure.getSegment(0f, measure.length * p, it) }
            drawPath(done, Accent, style = Stroke(5f, cap = StrokeCap.Round))
            val car = measure.getPosition(measure.length * p)
            drawCircle(Surface, 9f, car); drawCircle(Accent, 9f, car, style = Stroke(2.5f))
        }
    }
}`,
  ios: `struct RideTracker: View {
    let route = Path { p in
        p.move(to: .init(x: 26, y: 146))
        p.addCurve(to: .init(x: 104, y: 96), control1: .init(x: 66, y: 146), control2: .init(x: 64, y: 98))
        p.addCurve(to: .init(x: 196, y: 48), control1: .init(x: 144, y: 94), control2: .init(x: 150, y: 50))
        p.addLine(to: .init(x: 238, y: 46))
    }
    var body: some View {
        TimelineView(.animation) { ctx in
            let t = ctx.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 12) / 12
            ZStack {
                route.stroke(.primary.opacity(0.18), style: .init(lineWidth: 5, lineCap: .round))
                route.trim(from: 0, to: t).stroke(.red, style: .init(lineWidth: 5, lineCap: .round))
                Circle().strokeBorder(.red, lineWidth: 2.5).background(Circle().fill(.background))
                    .frame(width: 18).position(route.trimmedPath(from: 0, to: t).currentPoint ?? .zero)
            }
        }
        .frame(width: 264, height: 170)
    }
}`,
};
