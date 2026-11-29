import { useEffect, useState } from 'react';
import { ACC, GREEN, INK } from './tokens';
import type { KitMeta } from './registry';

function Signal({ bars }: { bars: number }) {
  return (
    <span className="flex items-end gap-[2px]" aria-label={`Signal ${bars} of 4`}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="w-[3px] rounded-[1px]" style={{ height: 4 + i * 2.4, background: 'currentColor', opacity: i < bars ? 1 : 0.28, transition: 'opacity .3s' }} />
      ))}
    </span>
  );
}
function Wifi({ on }: { on: boolean }) {
  /* three concentric arcs sharing one origin — no stacked transforms */
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" role="img" aria-label={on ? 'Wi-Fi on' : 'Wi-Fi off'} style={{ opacity: on ? 1 : 0.28 }}>
      {[6.6, 4.3, 2].map((r, i) => (
        <path key={i} d={`M${8 - r} ${10 - r * 0.42} A${r} ${r} 0 0 1 ${8 + r} ${10 - r * 0.42}`}
          fill="none" stroke="currentColor" strokeWidth={1.5 - i * 0.1} strokeLinecap="round" />
      ))}
      <circle cx="8" cy="10" r="1.15" fill="currentColor" />
    </svg>
  );
}
function Battery({ level, charging }: { level: number; charging: boolean }) {
  const col = charging ? GREEN : level <= 20 ? ACC : 'currentColor';
  return (
    <span className="flex items-center gap-[2px]" role="img" aria-label={`Battery ${level}%${charging ? ', charging' : ''}`}>
      {/* fill is a child of the shell, so it can never drift */}
      <span className="relative h-[12px] w-[25px] rounded-[4px]" style={{ boxShadow: 'inset 0 0 0 1.2px color-mix(in srgb, currentColor 45%, transparent)' }}>
        <span className="absolute left-[2px] top-[2px] h-[8px] rounded-[2px]"
          style={{ width: Math.max(2, (level / 100) * 21), background: col, transition: 'width .6s ease, background .4s' }} />
        {charging && <span className="absolute inset-0 grid place-items-center text-[8px] font-bold leading-none" style={{ color: INK }}>⚡</span>}
      </span>
      <span className="h-[4px] w-[1.5px] rounded-r-sm" style={{ background: 'currentColor', opacity: 0.45 }} />
    </span>
  );
}

export default function StatusBar() {
  const [now, setNow] = useState(() => new Date());
  const [level, setLevel] = useState(68);
  const [charging, setCharging] = useState(false);
  const [bars, setBars] = useState(4);
  const [wifi, setWifi] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!charging) return;
    const id = setInterval(() => setLevel((l) => (l >= 100 ? 100 : l + 1)), 420);
    return () => clearInterval(id);
  }, [charging]);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* phone top: status bar + dynamic island */}
      <div className="relative w-[268px] overflow-hidden rounded-t-[36px] pb-6 pt-2.5" style={{ background: '#050505', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.1)' }}>
        <div className="flex items-center justify-between px-6 text-white">
          <span className="font-dot text-[15px] tabular-nums">{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
          <div className="flex items-center gap-1.5">
            <Signal bars={bars} /><Wifi on={wifi} /><Battery level={level} charging={charging} />
          </div>
        </div>
        <div className="absolute left-1/2 top-2 h-[26px] w-[86px] -translate-x-1/2 rounded-full bg-black" />
        <div className="mt-5 px-6">
          <div className="h-1.5 w-20 rounded-full bg-white/10" />
          <div className="mt-2 h-1.5 w-32 rounded-full bg-white/[.06]" />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {[
          { l: charging ? 'Charging' : 'Battery', on: charging, go: () => setCharging((c) => !c) },
          { l: 'Wi-Fi', on: wifi, go: () => setWifi((w) => !w) },
          { l: `${bars} bars`, on: bars > 0, go: () => setBars((b) => (b + 1) % 5) },
        ].map((b) => (
          <button key={b.l} onClick={b.go}
            className="rounded-full px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[.16em] transition-colors"
            style={{ background: b.on ? ACC : 'color-mix(in srgb, var(--fg) 8%, transparent)', color: b.on ? INK : undefined }}>
            {b.l}
          </button>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'status-bar', title: 'iOS Status Bar', group: 'nav',
  desc: 'Live clock, signal bars, Wi-Fi arcs and a battery that fills while charging.',
  android: `@Composable
fun StatusBar(level: Int, charging: Boolean, bars: Int, wifi: Boolean) {
    val time by produceState(LocalTime.now()) { while (true) { value = LocalTime.now(); delay(1000) } }
    Row(Modifier.fillMaxWidth().background(Color(0xFF050505)).padding(horizontal = 24.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
        Text("%02d:%02d".format(time.hour, time.minute), fontFamily = DotMatrix, fontSize = 15.sp, color = Color.White)
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            Row(verticalAlignment = Alignment.Bottom) {
                repeat(4) { i -> Box(Modifier.padding(end = 2.dp).width(3.dp).height((4 + i * 2.4).dp)
                    .background(Color.White.copy(if (i < bars) 1f else 0.28f))) } }
            Icon(Icons.Filled.Wifi, null, Modifier.size(16.dp), tint = Color.White.copy(if (wifi) 1f else 0.28f))
            BatteryPill(level, charging)
        }
    }
}`,
  ios: `// A real app gets these from the system; this mirrors the look for previews.
struct StatusBar: View {
    @State private var level = 0.68
    @State private var charging = false
    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            HStack {
                Text(ctx.date, format: .dateTime.hour().minute())
                    .font(.custom("Doto", size: 15)).monospacedDigit()
                Spacer()
                HStack(spacing: 6) {
                    Image(systemName: "cellularbars")
                    Image(systemName: "wifi")
                    Image(systemName: charging ? "battery.100.bolt" : "battery.75")
                        .foregroundStyle(charging ? .green : .white)
                        .contentTransition(.symbolEffect(.replace))
                }.font(.system(size: 13))
            }
            .foregroundStyle(.white)
            .padding(.horizontal, 24).padding(.vertical, 10)
            .background(Color(white: 0.02))
        }
    }
}`,
};
