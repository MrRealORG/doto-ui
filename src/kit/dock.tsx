import { useState } from 'react';
import { House, Camera, Music2, MessageCircle, Map, Settings, Sparkles } from 'lucide-react';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

const APPS = [
  { I: House, l: 'Home' }, { I: MessageCircle, l: 'Messages', badge: 3 }, { I: Camera, l: 'Camera' },
  { I: Music2, l: 'Music' }, { I: Map, l: 'Maps' }, { I: Sparkles, l: 'Glyph', hot: true }, { I: Settings, l: 'Settings' },
];
const BASE = 40, MAX = 66, GAP = 8, SIGMA = 52;

export default function Dock() {
  const [mx, setMx] = useState<number | null>(null);   // pointer x relative to the dock centre
  const [open, setOpen] = useState<string[]>(['Music', 'Glyph']);
  const [bounce, setBounce] = useState<{ l: string; k: number } | null>(null);

  const centre = (i: number) => (i - (APPS.length - 1) / 2) * (BASE + GAP);
  const size = (i: number) => (mx == null ? BASE : BASE + (MAX - BASE) * Math.exp(-((mx - centre(i)) ** 2) / (2 * SIGMA * SIGMA)));
  const nearest = mx == null ? -1 : APPS.reduce((b, _, i) => (Math.abs(centre(i) - mx) < Math.abs(centre(b) - mx) ? i : b), 0);

  return (
    <div className="flex h-[150px] w-full items-end justify-center pb-3"
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMx(e.clientX - (r.left + r.width / 2)); }}
      onPointerLeave={() => setMx(null)}>
      <div className="relative flex items-end rounded-[22px] px-2.5 pb-2.5 pt-2.5"
        style={{ gap: GAP, height: BASE + 22, background: 'var(--surface)', boxShadow: 'inset 0 0 0 .5px var(--hair), inset 0 1px 0 var(--hi), var(--drop)' }}>
        {APPS.map(({ I, l, badge, hot }, i) => {
          const s = size(i);
          return (
            <button key={l} aria-label={l}
              onClick={() => { setOpen((o) => (o.includes(l) ? o : [...o, l])); setBounce({ l, k: Date.now() }); }}
              className="relative flex shrink-0 flex-col items-center"
              style={{ width: s, transition: mx == null ? 'width .45s cubic-bezier(.34,1.4,.5,1)' : 'width .12s ease-out' }}>
              {nearest === i && (
                <span className="pointer-events-none absolute whitespace-nowrap rounded-lg bg-fg px-2 py-0.5 text-[11px] font-medium text-bg morph-in" style={{ bottom: s + 12 }}>{l}</span>
              )}
              <span key={bounce?.l === l ? bounce.k : 0} className="grid w-full place-items-center rounded-[28%]"
                style={{
                  height: s, background: hot ? ACC : 'linear-gradient(180deg, color-mix(in srgb, var(--fg) 16%, transparent), color-mix(in srgb, var(--fg) 7%, transparent))',
                  color: hot ? '#0a0a0a' : 'var(--fg)', boxShadow: 'inset 0 0 0 .5px var(--hair), inset 0 1px 0 rgba(255,255,255,.12)',
                  transition: mx == null ? 'height .45s cubic-bezier(.34,1.4,.5,1)' : 'height .12s ease-out',
                  animation: bounce?.l === l ? 'dockBounce .9s cubic-bezier(.3,.7,.4,1)' : undefined,
                }}>
                <I size={18} strokeWidth={1.8} style={{ transform: `scale(${s / BASE})`, transition: 'transform .12s ease-out' }} />
              </span>
              {badge && <span className="absolute -right-1 -top-1 grid size-[17px] place-items-center rounded-full font-mono text-[9px] font-bold text-white" style={{ background: '#ff3b30' }}>{badge}</span>}
              <span className="absolute -bottom-[7px] size-[3.5px] rounded-full transition-opacity" style={{ background: hot ? ACC : 'var(--fg)', opacity: open.includes(l) ? 0.8 : 0 }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'dock', title: 'Magnify Dock', group: 'nav',
  desc: 'Icons swell with a gaussian falloff around the pointer. Click to launch — it bounces.',
  android: `@Composable
fun MagnifyDock(apps: List<ImageVector>) {
    var pointer by remember { mutableStateOf<Float?>(null) }
    val base = 40.dp; val max = 66.dp
    Row(Modifier.clip(RoundedCornerShape(22.dp)).background(Surface).padding(10.dp)
        .pointerInput(Unit) { awaitPointerEventScope { while (true) {
            val e = awaitPointerEvent()
            pointer = if (e.type == PointerEventType.Exit) null else e.changes.first().position.x - size.width / 2f } } },
        horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Bottom) {
        apps.forEachIndexed { i, icon ->
            val c = with(LocalDensity.current) { ((i - (apps.size - 1) / 2f) * 48).dp.toPx() }
            val k = pointer?.let { exp(-((it - c).pow(2)) / (2 * 52f * 52f * density * density)) } ?: 0f
            val s by animateDpAsState(base + (max - base) * k, spring(0.7f, Spring.StiffnessMedium))
            Box(Modifier.size(s).clip(RoundedCornerShape(28)).background(fg.copy(0.1f)), contentAlignment = Alignment.Center) {
                Icon(icon, null, Modifier.size(s * 0.45f)) }
        }
    }
}`,
  ios: `struct MagnifyDock: View {
    let apps = ["house", "message", "camera", "music.note", "map", "sparkles", "gearshape"]
    @State private var pointer: CGFloat? = nil
    var body: some View {
        HStack(alignment: .bottom, spacing: 8) {
            ForEach(apps.indices, id: \\.self) { i in
                let c = (CGFloat(i) - CGFloat(apps.count - 1) / 2) * 48
                let k = pointer.map { exp(-pow($0 - c, 2) / (2 * 52 * 52)) } ?? 0
                let s = 40 + 26 * k
                Image(systemName: apps[i]).font(.system(size: 18 * s / 40))
                    .frame(width: s, height: s)
                    .background(.primary.opacity(0.1), in: RoundedRectangle(cornerRadius: s * 0.28, style: .continuous))
            }
        }
        .padding(10).frame(height: 62, alignment: .bottom)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
        .onContinuousHover { phase in
            withAnimation(.spring(duration: 0.25)) {
                if case .active(let p) = phase { pointer = p.x - 186 } else { pointer = nil }
            }
        }
    }
}`,
};
