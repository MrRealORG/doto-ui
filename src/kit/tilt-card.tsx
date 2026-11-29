import { useRef } from 'react';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

/* glyph strips on the "transparent back" — they light up in sequence */
const STRIPS = [
  { l: 22, t: 76, w: 54, h: 9 }, { l: 98, t: 68, w: 9, h: 48 }, { l: 22, t: 130, w: 126, h: 9 },
  { l: 58, t: 150, w: 9, h: 30 }, { l: 116, t: 160, w: 32, h: 9 },
];

export default function TiltCard() {
  const card = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);

  const move = (e: React.PointerEvent) => {
    const el = card.current!, r = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    el.style.transition = 'transform .1s linear';
    el.style.transform = `perspective(720px) rotateX(${((0.5 - py) * 18).toFixed(2)}deg) rotateY(${((px - 0.5) * 20).toFixed(2)}deg) scale(1.03)`;
    glare.current!.style.opacity = '1';
    glare.current!.style.background = `radial-gradient(240px circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,.2), transparent 60%)`;
  };
  const leave = () => {
    card.current!.style.transition = 'transform .8s cubic-bezier(.34,1.6,.5,1)';
    card.current!.style.transform = 'perspective(720px)';
    glare.current!.style.opacity = '0';
  };

  return (
    <div className="p-5" onPointerMove={move} onPointerLeave={leave}>
      <div ref={card} className="relative h-[256px] w-[170px] overflow-hidden rounded-[30px] will-change-transform"
        style={{ background: '#0c0c0c', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.1), 0 34px 60px -30px rgba(0,0,0,.95)', transform: 'perspective(720px)' }}>
        <div className="absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.08) 1px, transparent 1.3px)', backgroundSize: '10px 10px' }} />
        {/* camera module */}
        <div className="absolute left-4 top-4 flex gap-2 rounded-[18px] p-2" style={{ background: '#151515', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.08)' }}>
          {[0, 1].map((i) => <span key={i} className="grid size-[22px] place-items-center rounded-full" style={{ background: '#050505', boxShadow: 'inset 0 0 0 2px #222' }}><span className="size-1.5 rounded-full bg-white/25" /></span>)}
        </div>
        <span className="absolute right-5 top-6 size-1.5 rounded-full led" />
        {STRIPS.map((s, i) => (
          <span key={i} className="absolute rounded-full"
            style={{ left: s.l, top: s.t, width: s.w, height: s.h, background: '#f4f4f2', boxShadow: '0 0 12px rgba(255,255,255,.55)', animation: `k-breathe 3.2s ease-in-out ${i * 0.32}s infinite` }} />
        ))}
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
          <div>
            <div className="whitespace-nowrap font-dot text-[20px] leading-none text-[#f4f4f2]">Phone (3)</div>
            <div className="mt-1 font-mono text-[8.5px] uppercase tracking-[.2em] text-white/45">Glyph matrix</div>
          </div>
          <span className="font-mono text-[9px]" style={{ color: ACC }}>●REC</span>
        </div>
        <div ref={glare} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" />
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'tilt-card', title: 'Tilt Card', group: 'cards',
  desc: 'A transparent-back phone that tilts toward the pointer with a moving glare, then springs flat.',
  android: `@Composable
fun TiltCard() {
    var tilt by remember { mutableStateOf(Offset.Zero) }
    val rx by animateFloatAsState(tilt.y, spring(0.4f, Spring.StiffnessLow))
    val ry by animateFloatAsState(tilt.x, spring(0.4f, Spring.StiffnessLow))
    Box(Modifier.size(170.dp, 256.dp)
        .pointerInput(Unit) { detectDragGestures(onDragEnd = { tilt = Offset.Zero }) { c, _ ->
            tilt = Offset((c.position.x / size.width - 0.5f) * 20f, (0.5f - c.position.y / size.height) * 18f) } }
        .graphicsLayer { rotationX = rx; rotationY = ry; cameraDistance = 14f * density }
        .clip(RoundedCornerShape(30.dp)).background(Color(0xFF0C0C0C))) {
        GlyphStrips(); CameraModule()
        Text("Phone (3)", Modifier.align(Alignment.BottomStart).padding(16.dp), fontFamily = DotMatrix, fontSize = 22.sp)
    }
}`,
  ios: `struct TiltCard: View {
    @State private var tilt: CGSize = .zero
    var body: some View {
        ZStack(alignment: .bottomLeading) {
            RoundedRectangle(cornerRadius: 30, style: .continuous).fill(Color(white: 0.05))
            GlyphStrips()
            Text("Phone (3)").font(.custom("Doto", size: 22)).padding(16)
        }
        .frame(width: 170, height: 256)
        .rotation3DEffect(.degrees(tilt.height), axis: (1, 0, 0), perspective: 0.5)
        .rotation3DEffect(.degrees(tilt.width), axis: (0, 1, 0), perspective: 0.5)
        .gesture(DragGesture(minimumDistance: 0)
            .onChanged { v in tilt = CGSize(width: (v.location.x / 170 - 0.5) * 20, height: (0.5 - v.location.y / 256) * 18) }
            .onEnded { _ in withAnimation(.spring(duration: 0.8, bounce: 0.5)) { tilt = .zero } })
    }
}`,
};
