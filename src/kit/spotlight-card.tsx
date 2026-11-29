import { useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

export default function SpotlightCard() {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: -999, y: -999 });
  const [inside, setInside] = useState(false);

  const move = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };

  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerEnter={() => { setInside(true); sfx.tick(); }}
      onPointerLeave={() => { setInside(false); sfx.click(1200); }}
      className="relative w-[252px] overflow-hidden rounded-[26px] p-5"
      style={{
        background: 'var(--surface)',
        boxShadow: `inset 0 0 0 .5px color-mix(in srgb, var(--fg) 10%, transparent), 0 20px 44px -24px rgba(0,0,0,.8)`,
      }}
    >
      {/* the spotlight — radial mask that tracks the cursor */}
      <span className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: inside ? 1 : 0,
          background: 'radial-gradient(190px circle at var(--sx) var(--sy), color-mix(in srgb, var(--accent) 26%, transparent), transparent 62%)',
          ['--sx' as string]: `${pos.x}px`, ['--sy' as string]: `${pos.y}px`,
        }} />
      {/* grid lights up only inside the beam */}
      <span className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1.4px)',
          backgroundSize: '13px 13px',
          color: 'var(--fg)',
          opacity: inside ? 0.5 : 0.09,
          maskImage: `radial-gradient(150px circle at ${pos.x}px ${pos.y}px, #000 30%, transparent 72%)`,
          WebkitMaskImage: `radial-gradient(150px circle at ${pos.x}px ${pos.y}px, #000 30%, transparent 72%)`,
          transition: 'opacity .5s',
        }} />

      <div className="relative">
        <div className="font-dot text-[20px] leading-none">Spotlight</div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
          A beam follows your cursor and lights the dot grid only where it lands.
        </p>
        <div className="mt-4 flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]"
            style={{ opacity: inside ? 1 : 0.25, transition: 'opacity .4s' }} />
          <span className="font-mono text-[9px] uppercase tracking-[.2em] opacity-50">
            {inside ? 'beam active' : 'hover me'}
          </span>
        </div>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'spotlight-card', title: 'Spotlight Card', group: 'motion',
  desc: 'A radial beam tracks the cursor and reveals the dot grid only where it lands.',
  android: `@Composable
fun SpotlightCard() {
    var pointer by remember { mutableStateOf(Offset.Unspecified) }
    Box(Modifier.size(252.dp, 180.dp).clip(RoundedCornerShape(26.dp)).background(Surface)
        .pointerInput(Unit) { awaitPointerEventScope { while (true) {
            val e = awaitPointerEvent()
            pointer = if (e.type == PointerEventType.Exit) Offset.Unspecified else e.changes.first().position } } }) {
        // dot grid masked by a radial gradient at pointer
        Canvas(Modifier.fillMaxSize()) {
            if (pointer.isSpecified) drawCircle(Accent.copy(0.26f), 190f, pointer)
        }
        Column(Modifier.padding(20.dp)) {
            Text("Spotlight", fontFamily = DotMatrix, fontSize = 20.sp)
            Text("A beam follows your cursor.", fontSize = 12.sp, color = fg.copy(0.55f))
        }
    }
}`,
  ios: `struct SpotlightCard: View {
    @State private var pointer: CGPoint? = nil
    var body: some View {
        ZStack(alignment: .topLeading) {
            Rectangle().fill(.clear)
                .background(.regularMaterial)
                .overlay(GeometryReader { g in
                    pointer.map { p in
                        RadialGradient(colors: [.red.opacity(0.26), .clear],
                            center: p, startRadius: 0, endRadius: 190)
                    }
                })
            VStack(alignment: .leading, spacing: 8) {
                Text("Spotlight").font(.custom("Doto", size: 20))
                Text("A beam follows your cursor.").font(.system(size: 12.5)).opacity(0.55)
            }.padding(20)
        }
        .frame(width: 252, height: 180).clipShape(RoundedRectangle(cornerRadius: 26))
        .onContinuousHover { if case .active(let p) = $0 { pointer = p } else { pointer = nil } }
    }
}`,
};
