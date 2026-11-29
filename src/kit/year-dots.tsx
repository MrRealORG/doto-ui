import { useEffect, useState } from 'react';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

export default function YearDots() {
  const [now, setNow] = useState(() => new Date());
  const [yOff, setYOff] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const y = now.getFullYear() + yOff;
  const start = new Date(y, 0, 1).getTime(), end = new Date(y + 1, 0, 1).getTime();
  const p = Math.max(0, Math.min(1, (now.getTime() - start) / (end - start)));
  const week = yOff === 0 ? Math.floor(p * 52) : yOff < 0 ? 52 : -1;
  let left = Math.max(0, Math.floor((end - now.getTime()) / 1000));
  const d = Math.floor(left / 86400); left -= d * 86400;
  const h = Math.floor(left / 3600); left -= h * 3600;
  const m = Math.floor(left / 60), s = left - m * 60;
  const weekLabel = (w: number) => { const a = new Date(start + w * 7 * 86400000), b = new Date(a.getTime() + 6 * 86400000); const f = (x: Date) => x.toLocaleDateString('en', { day: 'numeric', month: 'short' }); return `W${w + 1} · ${f(a)} – ${f(b)}`; };
  return (
    <div className="glass w-[268px] p-4" style={{ borderRadius: 24 }}>
      <div className="flex items-baseline justify-between">
        <button onClick={() => { setYOff((o) => (o >= 1 ? -1 : o + 1)); setPick(null); }} className="font-dot text-[24px] leading-none tabular-nums" aria-label="Change year"><span key={y} className="tick inline-block">{y}</span></button>
        <span key={pick ?? 'p'} className="blur-in font-mono text-[10px] uppercase tracking-[.12em] opacity-50">{pick != null ? weekLabel(pick) : yOff === 0 ? `${(p * 100).toFixed(1)}% gone` : yOff < 0 ? 'complete' : 'not yet'}</span>
      </div>
      <div className="mt-3.5 grid gap-[6px]" style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}>
        {Array.from({ length: 52 }).map((_, i) => {
          const past = i < week, cur = i === week, sel = pick === i;
          return (
            <button key={i} onClick={() => setPick(sel ? null : i)} aria-label={weekLabel(i)} className="aspect-square rounded-full"
              style={{
                background: sel ? 'var(--fg)' : past ? 'var(--fg)' : cur ? ACC : 'color-mix(in srgb, var(--fg) 12%, transparent)',
                opacity: sel ? 1 : past ? 0.85 : 1, boxShadow: cur ? `0 0 8px ${ACC}` : sel ? `0 0 0 2px var(--surface), 0 0 0 3.5px ${ACC}` : 'none',
                transform: sel ? 'scale(1.3)' : 'scale(1)', transition: `transform .35s cubic-bezier(.34,1.5,.5,1), background .3s, box-shadow .3s`,
                animation: cur && !sel ? 'k-blink 1.2s steps(2) infinite' : undefined,
              }} />
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-4 text-center" style={{ opacity: yOff === 0 ? 1 : 0.3, transition: 'opacity .3s' }}>
        {[[d, 'days'], [h, 'hrs'], [m, 'min'], [s, 'sec']].map(([v, l]) => (
          <div key={l as string}><div className="font-dot text-[20px] leading-none tabular-nums">{String(v).padStart(2, '0')}</div><div className="mt-1 font-mono text-[8.5px] uppercase tracking-[.18em] opacity-45">{l}</div></div>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'year-dots', title: 'Year in Dots', group: 'widget',
  desc: '52 weeks as dots, plus a live countdown to New Year.',
  android: `@Composable
fun YearDots() {
    var now by remember { mutableStateOf(LocalDateTime.now()) }
    LaunchedEffect(Unit) { while (true) { delay(1000); now = LocalDateTime.now() } }
    val week = (now.dayOfYear - 1) * 52 / now.toLocalDate().lengthOfYear()
    Column(Modifier.width(268.dp).clip(RoundedCornerShape(24.dp)).background(Surface).padding(16.dp)) {
        Text("\${now.year}", fontFamily = DotMatrix, fontSize = 24.sp)
        LazyVerticalGrid(GridCells.Fixed(13), Modifier.padding(top = 14.dp).height(84.dp), userScrollEnabled = false,
            horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            items(52) { i -> Box(Modifier.aspectRatio(1f).clip(CircleShape).background(when {
                i < week -> fg.copy(0.85f); i == week -> Accent; else -> fg.copy(0.12f) })) }
        }
    }
}`,
  ios: `struct YearDots: View {
    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            let cal = Calendar.current, y = cal.component(.year, from: ctx.date)
            let start = cal.date(from: .init(year: y))!, end = cal.date(from: .init(year: y + 1))!
            let p = ctx.date.timeIntervalSince(start) / end.timeIntervalSince(start)
            let week = Int(p * 52)
            VStack(alignment: .leading, spacing: 14) {
                Text(String(y)).font(.custom("Doto", size: 24))
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: 13), spacing: 6) {
                    ForEach(0..<52, id: \\.self) { i in
                        Circle().fill(i < week ? .primary.opacity(0.85) : i == week ? .red : .primary.opacity(0.12))
                    }
                }
                Text(end, style: .relative).font(.custom("Doto", size: 20)).monospacedDigit()
            }
        }
        .padding(16).frame(width: 268).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
    }
}`,
};
