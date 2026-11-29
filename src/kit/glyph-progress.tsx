import { useEffect, useState } from 'react';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

const STAGES = ['Ordered', 'Preparing', 'On the way', 'Arrived'];
const DOTS = 14, DURATION = 16;

export default function GlyphProgress() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((v) => (v >= DURATION + 2 ? 0 : v + 0.5)), 500);
    return () => clearInterval(id);
  }, []);
  const p = Math.min(1, t / DURATION);
  const lit = Math.round(p * DOTS);
  const stage = p >= 1 ? 3 : Math.min(2, Math.floor(p * 3));
  const mins = Math.max(0, Math.ceil((1 - p) * 18));

  return (
    <button onClick={() => setT(0)} className="flex items-center gap-5 text-left" aria-label="Restart delivery progress">
      {/* phone back with the bottom glyph strip */}
      <div className="relative h-[150px] w-[78px] shrink-0 rounded-[18px]" style={{ background: '#0b0b0b', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.1), var(--drop)' }}>
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {[0, 1].map((i) => <span key={i} className="size-[12px] rounded-full" style={{ background: '#050505', boxShadow: 'inset 0 0 0 1.5px #222' }} />)}
        </div>
        <div className="absolute inset-x-2 bottom-3 flex justify-between">
          {Array.from({ length: DOTS / 2 }).map((_, i) => {
            const on = i * 2 < lit;
            return <span key={i} className="size-[5px] rounded-full" style={{ background: on ? '#f4f4f2' : 'rgba(255,255,255,.12)', boxShadow: on ? '0 0 6px rgba(255,255,255,.8)' : 'none', transition: 'background .3s, box-shadow .3s' }} />;
          })}
        </div>
        <div className="absolute bottom-[22px] right-2 top-[60px] flex flex-col-reverse justify-between">
          {Array.from({ length: DOTS / 2 }).map((_, i) => {
            const on = i * 2 + 1 < lit;
            return <span key={i} className="size-[5px] rounded-full" style={{ background: on ? '#f4f4f2' : 'rgba(255,255,255,.12)', boxShadow: on ? '0 0 6px rgba(255,255,255,.8)' : 'none', transition: 'background .3s, box-shadow .3s' }} />;
          })}
        </div>
      </div>
      <div className="min-w-0">
        <span className="font-mono text-[9.5px] uppercase tracking-[.22em] opacity-45">Glyph progress</span>
        <div className="mt-1 font-dot text-[34px] leading-none tabular-nums">{p >= 1 ? 'Here' : `${mins}m`}</div>
        <div className="mt-3 space-y-1.5">
          {STAGES.map((s, i) => (
            <div key={s} className="flex items-center gap-2 text-[11.5px]" style={{ opacity: i <= stage ? 1 : 0.35, transition: 'opacity .4s' }}>
              <span className="size-[7px] rounded-full" style={{ background: i < stage ? 'var(--fg)' : i === stage ? ACC : 'transparent', boxShadow: i === stage ? `0 0 8px ${ACC}` : `inset 0 0 0 1px color-mix(in srgb, var(--fg) 30%, transparent)` }} />
              {s}
            </div>
          ))}
        </div>
      </div>
    </button>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'glyph-progress', title: 'Glyph Progress', group: 'widget',
  desc: 'Delivery progress on the phone-back LED strip. Tap to restart.',
  android: `// Glyph Developer Kit — mirror app progress on the physical strip
class DeliveryGlyph(context: Context) {
    private val glyph = GlyphManager.getInstance(context)
    fun update(progress: Float) {
        val frame = glyph.glyphFrameBuilder.buildChannelC().build()
        glyph.displayProgress(frame, (progress * 100).roundToInt())
    }
}
@Composable
fun GlyphProgressWidget(progress: Float, stage: Int) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        PhoneBack(litDots = (progress * 14).roundToInt())
        Column(Modifier.padding(start = 20.dp)) {
            Text("\${((1 - progress) * 18).roundToInt()}m", fontFamily = DotMatrix, fontSize = 34.sp)
            listOf("Ordered", "Preparing", "On the way", "Arrived").forEachIndexed { i, s ->
                Text(s, fontSize = 11.5.sp, color = fg.copy(if (i <= stage) 1f else 0.35f)) }
        }
    }
}`,
  ios: `// iOS has no glyph strip — the same data drives a Live Activity
struct DeliveryActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: DeliveryAttributes.self) { ctx in
            HStack(spacing: 20) {
                DotStrip(lit: Int(ctx.state.progress * 14))
                VStack(alignment: .leading) {
                    Text("\\(ctx.state.minutes)m").font(.custom("Doto", size: 34))
                    Text(ctx.state.stage).font(.caption).foregroundStyle(.secondary)
                }
            }.padding()
        } dynamicIsland: { ctx in
            DynamicIsland { DynamicIslandExpandedRegion(.center) { DotStrip(lit: Int(ctx.state.progress * 14)) } }
            compactLeading: { Image(systemName: "bag") } compactTrailing: { Text("\\(ctx.state.minutes)m") } minimal: { Text("\\(ctx.state.minutes)") }
        }
    }
}`,
};
