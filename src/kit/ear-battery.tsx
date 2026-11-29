import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { ACC, GREEN } from './tokens';
import type { KitMeta } from './registry';

/** Transparent earbud — Nothing marks the right bud red, the left white. */
function Bud({ side }: { side: 'L' | 'R' }) {
  return (
    <svg width="26" height="40" viewBox="0 0 26 40" aria-hidden style={{ transform: side === 'L' ? 'scaleX(-1)' : undefined }}>
      <circle cx="11" cy="11" r="9.5" fill="color-mix(in srgb, var(--fg) 10%, transparent)" stroke="color-mix(in srgb, var(--fg) 45%, transparent)" strokeWidth="1.2" />
      <rect x="14" y="14" width="7" height="24" rx="3.5" fill="color-mix(in srgb, var(--fg) 6%, transparent)" stroke="color-mix(in srgb, var(--fg) 45%, transparent)" strokeWidth="1.2" />
      <circle cx="17.5" cy="33" r="1.6" fill={side === 'R' ? ACC : 'var(--fg)'} />
    </svg>
  );
}

function Cells({ level, charging }: { level: number; charging?: boolean }) {
  const lit = Math.round(level / 10);
  return (
    <div className="flex flex-col-reverse gap-[4px]">
      {Array.from({ length: 10 }).map((_, i) => {
        const on = i < lit, edge = charging && i === lit - 1;
        return <span key={i} className="h-[5px] w-[20px] rounded-full"
          style={{ background: on ? (level <= 20 ? ACC : 'var(--fg)') : 'color-mix(in srgb, var(--fg) 10%, transparent)', opacity: on ? 0.9 : 1, animation: edge ? 'k-blink 1s steps(2) infinite' : undefined, transition: 'background .3s' }} />;
      })}
    </div>
  );
}

const MODES = ['Off', 'ANC', 'Transparency'];
export default function EarBattery() {
  const [caseLvl, setCase] = useState(54);
  const [open, setOpen] = useState(true);
  const [mode, setMode] = useState(1);
  const [inCase, setInCase] = useState<{ L: boolean; R: boolean }>({ L: false, R: false });
  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setCase((c) => (c >= 100 ? 41 : c + 1)), 700);
    return () => clearInterval(id);
  }, [open]);
  const items = [{ k: 'L' as const, lvl: inCase.L ? 100 : 82 }, { k: 'R' as const, lvl: inCase.R ? 100 : 76 }, { k: 'Case' as const, lvl: caseLvl }];
  return (
    <div className="glass w-[248px] p-4" style={{ borderRadius: 24 }}>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[13.5px] font-semibold leading-tight">Ear (open)</div>
          <button onClick={() => setMode((m) => (m + 1) % 3)} className="mt-0.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[.18em]" aria-label="Cycle noise mode">
            <span className="size-1.5 rounded-full" style={{ background: mode === 1 ? ACC : mode === 2 ? GREEN : 'color-mix(in srgb, var(--fg) 30%, transparent)', boxShadow: mode ? `0 0 6px ${mode === 1 ? ACC : GREEN}` : 'none', transition: 'all .3s' }} />
            <span key={mode} className="blur-in" style={{ opacity: 0.7 }}>{MODES[mode]}</span>
          </button>
        </div>
        <div className="flex items-end gap-1">
          {(['L', 'R'] as const).map((side) => (
            <button key={side} onClick={() => setInCase((c) => ({ ...c, [side]: !c[side] }))} aria-label={`${inCase[side] ? 'Take out' : 'Dock'} ${side} bud`}
              style={{ transform: inCase[side] ? 'translateY(6px) scale(.86)' : 'none', opacity: inCase[side] ? 0.45 : 1, transition: `all .45s cubic-bezier(.34,1.4,.5,1)` }}><Bud side={side} /></button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3">
        {items.map(({ k, lvl }) => (
          <button key={k} onClick={() => k === 'Case' && setOpen(!open)} className="flex flex-col items-center gap-2.5" aria-label={k === 'Case' ? (open ? 'Close case' : 'Open case') : `${k} bud ${lvl}%`}>
            <Cells level={lvl} charging={k === 'Case' ? open : inCase[k as 'L' | 'R']} />
            <div className="text-center">
              <div key={lvl} className="tick font-dot text-[19px] leading-none tabular-nums">{lvl}</div>
              <div className="mt-1 flex items-center justify-center gap-1 font-mono text-[9px] uppercase tracking-[.16em] opacity-50">
                {(k === 'Case' ? open : inCase[k as 'L' | 'R']) && <Zap size={9} fill={ACC} color={ACC} />}{k === 'Case' ? (open ? 'lid open' : 'case') : k}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'ear-battery', title: 'Ear Battery', group: 'widget',
  desc: 'Per-bud battery as dot cells — the case charges live.',
  android: `@Composable
fun EarBattery(left: Int = 82, right: Int = 76, case: Int = 54, charging: Boolean = true) {
    Column(Modifier.width(248.dp).clip(RoundedCornerShape(24.dp)).background(Surface).padding(16.dp)) {
        Text("Ear (open)", fontWeight = FontWeight.SemiBold)
        Row(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalArrangement = Arrangement.SpaceEvenly) {
            listOf("L" to left, "R" to right, "Case" to case).forEach { (k, lvl) ->
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        (9 downTo 0).forEach { i -> Box(Modifier.size(20.dp, 5.dp).clip(CircleShape)
                            .background(if (i < lvl / 10) fg.copy(0.9f) else fg.copy(0.1f))) } }
                    Text("$lvl", fontFamily = DotMatrix, fontSize = 19.sp, modifier = Modifier.padding(top = 10.dp))
                    Text(k.uppercase(), fontSize = 9.sp, letterSpacing = 1.6.sp, color = fg.copy(0.5f))
                }
            }
        }
    }
}`,
  ios: `struct EarBattery: View {
    var levels = [("L", 82), ("R", 76), ("Case", 54)]
    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Label("Ear (open)", systemImage: "earbuds").font(.system(size: 13.5, weight: .semibold))
            HStack {
                ForEach(levels, id: \\.0) { k, lvl in
                    VStack(spacing: 10) {
                        VStack(spacing: 4) { ForEach((0..<10).reversed(), id: \\.self) { i in
                            Capsule().fill(.primary.opacity(i < lvl / 10 ? 0.9 : 0.1)).frame(width: 20, height: 5) } }
                        Text("\\(lvl)").font(.custom("Doto", size: 19))
                        Text(k.uppercased()).font(.system(size: 9)).tracking(1.6).opacity(0.5)
                    }.frame(maxWidth: .infinity)
                }
            }
        }
        .padding(16).frame(width: 248)
        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
    }
}`,
};
