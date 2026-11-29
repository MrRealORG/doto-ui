import { useState } from 'react';
import { Check } from 'lucide-react';
import { ACC, FAINT, INK, tint } from './tokens';
import type { KitMeta } from './registry';

/** Odometer digits: each digit is a 0–9 strip translated into place. */
function Roll({ value }: { value: number }) {
  return (
    <span className="inline-flex items-start overflow-hidden" style={{ height: '1em', lineHeight: 1 }}>
      {String(value).padStart(2, '0').split('').map((d, i) => (
        <span key={i} className="flex flex-col" style={{ height: '10em', transform: `translateY(${-Number(d) * 10}%)`, transition: `transform .75s cubic-bezier(.34,1.25,.5,1) ${i * 70}ms` }}>
          {Array.from({ length: 10 }).map((_, n) => <span key={n} className="block text-center" style={{ height: '1em' }}>{n}</span>)}
        </span>
      ))}
    </span>
  );
}

export default function Pricing() {
  const [yearly, setYearly] = useState(true);
  const price = yearly ? 11 : 14;
  return (
    <div className="glass w-[270px] p-4" style={{ borderRadius: 26 }}>
      <div className="relative flex rounded-full p-[3px]" style={{ background: FAINT }}>
        <span className="absolute bottom-[3px] top-[3px] w-[calc(50%-3px)] rounded-full bg-fg"
          style={{ transform: `translateX(${yearly ? '100%' : '0%'})`, transition: 'transform .45s cubic-bezier(.34,1.36,.5,1)' }} />
        {['Monthly', 'Yearly'].map((l, i) => (
          <button key={l} onClick={() => setYearly(i === 1)} className="relative z-10 flex flex-1 items-center justify-center gap-1.5 py-1.5 text-[12px] font-semibold transition-colors"
            style={{ color: (i === 1) === yearly ? 'var(--bg)' : undefined }}>
            {l}
            {i === 1 && <span className="rounded-full px-1.5 py-px font-mono text-[8.5px]" style={{ background: yearly ? ACC : tint(ACC, 16), color: yearly ? INK : ACC }}>−20%</span>}
          </button>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[.24em] opacity-50">Glyph Pro</span>
        <span className="size-2 rounded-full led" />
      </div>
      <div className="mt-1 flex items-end gap-1">
        <span className="pb-1.5 text-[18px] font-semibold opacity-60">$</span>
        <span className="font-dot text-[52px] leading-none"><Roll value={price} /></span>
        <span className="pb-2 text-[12px] opacity-50">/ month</span>
      </div>
      <div key={String(yearly)} className="blur-in mt-1 font-mono text-[10px] opacity-45">{yearly ? `Billed $${price * 12} yearly · save $36` : 'Billed monthly · cancel anytime'}</div>
      <ul className="mt-4 space-y-2">
        {['All 525 animated glyphs', 'Widgets & components source', 'Figma + SwiftUI + Compose'].map((f) => (
          <li key={f} className="flex items-center gap-2 text-[12px]"><Check size={13} strokeWidth={2.6} style={{ color: ACC }} />{f}</li>
        ))}
      </ul>
      <button className="mt-4 w-full rounded-full py-2.5 text-[12.5px] font-bold transition-transform active:scale-[.98]" style={{ background: ACC, color: INK }}>Get Glyph Pro</button>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'pricing', title: 'Pricing Toggle', group: 'cards',
  desc: 'Monthly / yearly switch with odometer digits that roll to the new price.',
  android: `@Composable
fun Pricing() {
    var yearly by remember { mutableStateOf(true) }
    val price = if (yearly) 11 else 14
    Column(Modifier.width(270.dp).clip(RoundedCornerShape(26.dp)).background(Surface).padding(16.dp)) {
        SegmentedToggle(yearly) { yearly = it }
        Row(verticalAlignment = Alignment.Bottom) {
            Text("$", fontSize = 18.sp)
            "%02d".format(price).forEachIndexed { i, d ->
                AnimatedContent(d, transitionSpec = {
                    (slideInVertically(spring(0.6f)) { if (targetState > initialState) it else -it }) togetherWith
                    slideOutVertically { if (targetState > initialState) -it else it } }) {
                    Text(it.toString(), fontFamily = DotMatrix, fontSize = 52.sp) }
            }
            Text("/ month", fontSize = 12.sp, color = fg.copy(0.5f))
        }
    }
}`,
  ios: `struct Pricing: View {
    @State private var yearly = true
    var body: some View {
        let price = yearly ? 11 : 14
        VStack(alignment: .leading, spacing: 12) {
            Picker("", selection: $yearly) { Text("Monthly").tag(false); Text("Yearly −20%").tag(true) }
                .pickerStyle(.segmented)
            HStack(alignment: .lastTextBaseline, spacing: 4) {
                Text("$").font(.title3.weight(.semibold)).opacity(0.6)
                Text("\\(price)").font(.custom("Doto", size: 52))
                    .contentTransition(.numericText(value: Double(price)))
                Text("/ month").font(.caption).opacity(0.5)
            }
            Button("Get Glyph Pro") {}.buttonStyle(.borderedProminent).tint(.red).frame(maxWidth: .infinity)
        }
        .animation(.spring(duration: 0.75, bounce: 0.3), value: yearly)
        .padding(16).frame(width: 270).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 26))
    }
}`,
};
