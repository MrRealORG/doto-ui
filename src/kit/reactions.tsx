import { useEffect, useRef, useState } from 'react';
import { ACC, FAINT, INK, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

const EMOJI = ['❤️', '🔥', '😂', '👀', '🚀', '✨'];

export default function Reactions() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Record<string, number>>({ '🔥': 3, '✨': 1 });
  const [mine, setMine] = useState<string | null>(null);
  const [fly, setFly] = useState<{ e: string; k: number }[]>([]);
  const hold = useRef<number | null>(null);

  const react = (e: string) => {
    setPicked((p) => {
      const n = { ...p };
      if (mine) n[mine] = Math.max(0, (n[mine] ?? 1) - 1);
      if (mine !== e) n[e] = (n[e] ?? 0) + 1;
      return n;
    });
    setMine(mine === e ? null : e);
    if (mine !== e) setFly((f) => [...f.slice(-5), { e, k: Date.now() + Math.random() }]);
    setOpen(false);
    navigator.vibrate?.(10);
  };
  useEffect(() => {
    if (!fly.length) return;
    const t = setTimeout(() => setFly((f) => f.slice(1)), 1100);
    return () => clearTimeout(t);
  }, [fly]);
  const press = () => { hold.current = window.setTimeout(() => { setOpen(true); navigator.vibrate?.(16); }, 380); };
  const release = () => { if (hold.current) { clearTimeout(hold.current); hold.current = null; } };

  return (
    <div className="relative w-[262px]">
      {/* message */}
      <div className="rounded-[20px] px-4 py-3" style={{ background: FAINT, boxShadow: `inset 0 0 0 .5px ${LINE}` }}>
        <div className="font-mono text-[9px] uppercase tracking-[.2em] opacity-45">Kai · 09:41</div>
        <div className="mt-1 text-[13px] leading-snug">Glyph pack v1.1 is live — 525 icons, all animated. Hold the bubble to react.</div>
      </div>
      {/* floating picker */}
      {open && <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />}
      <div className="absolute -top-6 left-3 z-20 flex items-center gap-1 rounded-full p-1.5" role="menu"
        style={{ background: 'var(--surface)', boxShadow: `inset 0 0 0 .5px ${LINE}, var(--drop)`, transformOrigin: 'bottom left',
          transform: `scale(${open ? 1 : 0.6}) translateY(${open ? -8 : 6}px)`, opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none', transition: `transform .45s ${SPRING}, opacity .25s` }}>
        {EMOJI.map((e, i) => (
          <button key={e} onClick={() => react(e)} aria-label={`React ${e}`} className="grid size-9 place-items-center rounded-full text-[19px] hover:scale-125"
            style={{ background: mine === e ? `color-mix(in srgb, ${ACC} 18%, transparent)` : 'transparent', transition: `transform .3s ${SPRING} ${open ? i * 28 : 0}ms, background .2s`, transform: open ? 'scale(1)' : 'scale(0)' }}>{e}</button>
        ))}
      </div>
      {/* reaction chips */}
      <div className="mt-2 flex min-h-[30px] flex-wrap items-center gap-1.5 px-1">
        {Object.entries(picked).filter(([, n]) => n > 0).map(([e, n]) => (
          <button key={e} onClick={() => react(e)} className="morph-in flex items-center gap-1 rounded-full px-2 py-1 font-mono text-[10px]"
            style={{ background: mine === e ? ACC : FAINT, color: mine === e ? INK : undefined, boxShadow: mine === e ? 'none' : `inset 0 0 0 .5px ${LINE}` }}>
            <span className="text-[12px]">{e}</span><span key={n} className="tick tabular-nums">{n}</span>
          </button>
        ))}
        <button onPointerDown={press} onPointerUp={release} onPointerLeave={release} onPointerCancel={release} onClick={() => !open && setOpen(true)}
          onContextMenu={(e) => e.preventDefault()} aria-label="Add reaction" aria-expanded={open}
          className="grid size-7 place-items-center rounded-full font-mono text-[12px] leading-none opacity-50 hover:opacity-100" style={{ background: FAINT }}>+</button>
      </div>
      {/* floaters */}
      {fly.map((f) => (
        <span key={f.k} className="pointer-events-none absolute bottom-6 left-10 text-[22px]" style={{ animation: 'k-float 1.1s cubic-bezier(.2,.8,.3,1) forwards', marginLeft: ((f.k * 7) % 60) - 30 }}>{f.e}</span>
      ))}
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'reactions', title: 'Reaction Bar', group: 'lists',
  desc: 'Hold the + (or tap) — emoji stagger out of a pill; your pick floats up and counts tick.',
  android: `@Composable
fun ReactionBar(onReact: (String) -> Unit) {
    var open by remember { mutableStateOf(false) }
    val emoji = listOf("❤️", "🔥", "😂", "👀", "🚀", "✨")
    Box {
        IconButton({ open = true }, Modifier.size(28.dp).clip(CircleShape).background(fg.copy(0.08f))) { Text("+") }
        AnimatedVisibility(open, enter = scaleIn(spring(0.55f), 0.6f, TransformOrigin(0f, 1f)) + fadeIn(), exit = scaleOut(targetScale = 0.6f) + fadeOut()) {
            Row(Modifier.offset(y = (-48).dp).clip(CircleShape).background(Surface).padding(6.dp)) {
                emoji.forEachIndexed { i, e ->
                    val s by animateFloatAsState(if (open) 1f else 0f, spring(0.5f, Spring.StiffnessMediumLow), label = "e$i")
                    Text(e, Modifier.scale(s).size(36.dp).clickable { onReact(e); open = false }.wrapContentSize(), fontSize = 19.sp)
                }
            }
        }
    }
}`,
  ios: `struct ReactionBar: View {
    @State private var open = false
    @State private var mine: String? = nil
    let emoji = ["❤️", "🔥", "😂", "👀", "🚀", "✨"]
    var body: some View {
        ZStack(alignment: .bottomLeading) {
            Button("+") { open.toggle() }.frame(width: 28, height: 28).background(.primary.opacity(0.08), in: Circle())
            if open {
                HStack(spacing: 4) {
                    ForEach(Array(emoji.enumerated()), id: \\.offset) { i, e in
                        Button(e) { mine = e; open = false }.font(.system(size: 19)).frame(width: 36, height: 36)
                            .background(mine == e ? Color.red.opacity(0.18) : .clear, in: Circle())
                            .transition(.scale.combined(with: .opacity).animation(.spring(duration: 0.4, bounce: 0.4).delay(Double(i) * 0.028)))
                    }
                }
                .padding(6).background(.regularMaterial, in: Capsule()).offset(y: -48)
                .transition(.scale(scale: 0.6, anchor: .bottomLeading).combined(with: .opacity))
            }
        }
        .animation(.spring(duration: 0.45, bounce: 0.35), value: open)
        .sensoryFeedback(.impact(weight: .light), trigger: mine)
    }
}`,
};
