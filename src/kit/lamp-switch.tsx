import { useRef, useState } from 'react';
import { ACC, tint } from './tokens';
import type { KitMeta } from './registry';

export default function LampSwitch() {
  const [on, setOn] = useState(false);
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<number | null>(null);

  const release = () => {
    if (start.current == null) return;
    start.current = null;
    setDragging(false);
    if (pull > 22 || pull < 3) { setOn((o) => !o); navigator.vibrate?.(12); }
    setPull(0);
  };

  return (
    <div className="relative flex h-[244px] w-[230px] flex-col items-center select-none">
      {/* light cone + halo */}
      <div className="pointer-events-none absolute top-[78px] h-[150px] w-[220px]"
        style={{ clipPath: 'polygon(36% 0, 64% 0, 100% 100%, 0 100%)', background: `linear-gradient(180deg, ${tint(ACC, 34)}, transparent 85%)`, opacity: on ? 1 : 0, transition: 'opacity .5s ease' }} />
      <div className="pointer-events-none absolute top-[30px] size-[150px] rounded-full"
        style={{ background: `radial-gradient(circle, ${tint(ACC, 30)}, transparent 65%)`, opacity: on ? 1 : 0, transition: 'opacity .5s ease' }} />
      {/* wire */}
      <span className="h-[30px] w-px" style={{ background: 'color-mix(in srgb, var(--fg) 30%, transparent)' }} />
      {/* lamp head */}
      <div className="relative h-[50px] w-[104px]" style={{ borderRadius: '52px 52px 12px 12px', background: 'var(--surface)', boxShadow: 'inset 0 0 0 .5px var(--hair), inset 0 1px 0 var(--hi), var(--drop)' }}>
        <div className="absolute inset-x-0 bottom-[7px] flex justify-center gap-[5px]">
          {Array.from({ length: 9 }).map((_, i) => (
            <span key={i} className="size-[5px] rounded-full"
              style={{ background: on ? ACC : 'color-mix(in srgb, var(--fg) 18%, transparent)', boxShadow: on ? `0 0 8px ${ACC}` : 'none', transition: `background .3s ${i * 35}ms, box-shadow .3s ${i * 35}ms` }} />
          ))}
        </div>
        {/* pull cord */}
        <div className="absolute left-[78px] top-[44px] flex flex-col items-center">
          <span className="w-px" style={{ height: 44 + pull, background: 'color-mix(in srgb, var(--fg) 40%, transparent)', transition: dragging ? 'none' : 'height .7s cubic-bezier(.3,2.1,.45,1)' }} />
          <span role="switch" aria-checked={on} aria-label="Pull cord" tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOn((o) => !o); } }}
            onPointerDown={(e) => { start.current = e.clientY; setDragging(true); e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => { if (start.current != null) setPull(Math.max(0, Math.min(56, e.clientY - start.current))); }}
            onPointerUp={release} onPointerCancel={release}
            className="-mt-px grid size-[14px] cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing"
            style={{ background: on ? ACC : 'var(--fg)', boxShadow: on ? `0 0 10px ${ACC}` : 'none', transition: 'background .3s, box-shadow .3s' }} />
        </div>
      </div>
      <div className="absolute bottom-0 text-center">
        <div className="font-dot text-[20px] leading-none" style={{ color: on ? ACC : undefined, transition: 'color .3s' }}>{on ? 'ON' : 'OFF'}</div>
        <span className="font-mono text-[9.5px] uppercase tracking-[.22em] opacity-40">pull the cord</span>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'lamp-switch', title: 'Pull-Cord Lamp', group: 'controls',
  desc: 'Drag the bead down and let go — the cord bounces back and the glyph light toggles.',
  android: `@Composable
fun PullCordLamp() {
    var on by remember { mutableStateOf(false) }
    val pull = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        LampHead(lit = on)                       // dome + 9 LED dots
        Box(Modifier.offset(x = 26.dp).width(1.dp).height(44.dp + pull.value.dp).background(fg.copy(0.4f)))
        Box(Modifier.offset(x = 26.dp).size(14.dp).clip(CircleShape).background(if (on) Accent else fg)
            .pointerInput(Unit) { detectVerticalDragGestures(
                onDragEnd = { scope.launch {
                    if (pull.value > 22f) on = !on
                    pull.animateTo(0f, spring(dampingRatio = 0.3f, stiffness = Spring.StiffnessMedium)) } }
            ) { _, d -> scope.launch { pull.snapTo((pull.value + d / density).coerceIn(0f, 56f)) } } })
    }
}`,
  ios: `struct PullCordLamp: View {
    @State private var on = false
    @State private var pull: CGFloat = 0
    var body: some View {
        VStack(spacing: 0) {
            LampHead(lit: on)
            VStack(spacing: 0) {
                Rectangle().fill(.primary.opacity(0.4)).frame(width: 1, height: 44 + pull)
                Circle().fill(on ? .red : .primary).frame(width: 14)
                    .shadow(color: on ? .red : .clear, radius: 6)
                    .gesture(DragGesture()
                        .onChanged { pull = min(56, max(0, $0.translation.height)) }
                        .onEnded { _ in
                            if pull > 22 { on.toggle() }
                            withAnimation(.spring(duration: 0.7, bounce: 0.6)) { pull = 0 }
                        })
            }.offset(x: 26)
        }
        .sensoryFeedback(.impact(weight: .medium), trigger: on)
    }
}`,
};
