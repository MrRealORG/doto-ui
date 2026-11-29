import { useRef, useState } from 'react';
import { Heart, X, RotateCcw } from 'lucide-react';
import { ACC, FAINT, GREEN, tint } from './tokens';
import type { KitMeta } from './registry';

const CARDS = [
  { t: 'Phone', n: '(3)', s: 'Glyph Matrix · 2025' },
  { t: 'Headphone', n: '(1)', s: 'Transparent · ANC' },
  { t: 'Ear', n: '(open)', s: 'Open-ear audio' },
  { t: 'Watch', n: 'Pro 2', s: 'AMOLED · 1.32"' },
];
const EASE = 'transform .45s cubic-bezier(.34,1.4,.5,1)';

export default function SwipeDeck() {
  const [top, setTop] = useState(0);
  const [out, setOut] = useState<0 | 1 | -1>(0);
  const [kept, setKept] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const like = useRef<HTMLSpanElement>(null);
  const nope = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x0: number; y0: number; dx: number } | null>(null);

  const fling = (dir: 1 | -1) => {
    if (top >= CARDS.length || out) return;
    setOut(dir);
    if (dir === 1) setKept((k) => k + 1);
    setTimeout(() => { setOut(0); setTop((t) => t + 1); }, 330);
  };
  const stamps = (dx: number) => {
    if (like.current) like.current.style.opacity = String(Math.max(0, Math.min(1, dx / 90)));
    if (nope.current) nope.current.style.opacity = String(Math.max(0, Math.min(1, -dx / 90)));
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-[196px] w-[214px]">
        {top >= CARDS.length && (
          <div className="absolute inset-0 grid place-items-center text-center blur-in">
            <div>
              <div className="font-dot text-[22px]">{kept} kept</div>
              <button onClick={() => { setTop(0); setKept(0); }} className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[.16em] transition-transform active:scale-95" style={{ background: FAINT }}>
                <RotateCcw size={12} /> Reset
              </button>
            </div>
          </div>
        )}
        {CARDS.map((c, i) => {
          const depth = i - top;
          if (depth < 0 || depth > 2) return null;
          const isTop = depth === 0;
          return (
            <div key={c.t} ref={isTop ? card : undefined}
              className="glass glass-dot absolute inset-0 touch-none select-none overflow-hidden p-4"
              style={{
                borderRadius: 26, zIndex: 10 - depth, cursor: isTop ? 'grab' : 'default',
                transform: isTop
                  ? (out ? `translate(${out * 380}px, -30px) rotate(${out * 22}deg)` : undefined)
                  : `translateY(${depth * 12}px) scale(${1 - depth * 0.055})`,
                transition: EASE, opacity: depth === 2 ? 0.6 : 1,
              }}
              onPointerDown={isTop ? (e) => {
                if (out) return;
                drag.current = { x0: e.clientX, y0: e.clientY, dx: 0 };
                e.currentTarget.setPointerCapture(e.pointerId);
                e.currentTarget.style.transition = 'none';
              } : undefined}
              onPointerMove={isTop ? (e) => {
                const d = drag.current; if (!d) return;
                d.dx = e.clientX - d.x0;
                e.currentTarget.style.transform = `translate(${d.dx}px, ${(e.clientY - d.y0) * 0.35}px) rotate(${d.dx * 0.07}deg)`;
                stamps(d.dx);
              } : undefined}
              onPointerUp={isTop ? (e) => {
                const d = drag.current; drag.current = null; if (!d) return;
                e.currentTarget.style.transition = EASE;
                e.currentTarget.style.transform = '';
                stamps(0);
                if (Math.abs(d.dx) > 85) fling(d.dx > 0 ? 1 : -1);
              } : undefined}>
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] uppercase tracking-[.24em] opacity-50">0{i + 1} / 0{CARDS.length}</span>
                  <span className="size-2 rounded-full led" />
                </div>
                <div>
                  <div className="font-dot text-[30px] leading-none">{c.t}</div>
                  <div className="font-dot text-[18px] leading-tight" style={{ color: ACC }}>{c.n}</div>
                  <div className="mt-2 font-mono text-[9.5px] uppercase tracking-[.18em] opacity-50">{c.s}</div>
                </div>
              </div>
              {isTop && <>
                <span ref={like} className="absolute right-4 top-10 rotate-12 rounded-md border-2 px-2 py-0.5 font-mono text-[11px] font-bold opacity-0" style={{ borderColor: GREEN, color: GREEN }}>KEEP</span>
                <span ref={nope} className="absolute left-4 top-10 -rotate-12 rounded-md border-2 px-2 py-0.5 font-mono text-[11px] font-bold opacity-0" style={{ borderColor: ACC, color: ACC }}>SKIP</span>
              </>}
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        <button aria-label="Skip" onClick={() => fling(-1)} className="grid size-11 place-items-center rounded-full transition-transform active:scale-90" style={{ background: FAINT }}><X size={18} /></button>
        <span className="w-10 text-center font-mono text-[10px] opacity-45">{Math.min(top + 1, CARDS.length)}/{CARDS.length}</span>
        <button aria-label="Keep" onClick={() => fling(1)} className="grid size-11 place-items-center rounded-full transition-transform active:scale-90" style={{ background: tint(ACC, 16), color: ACC }}><Heart size={17} fill="currentColor" /></button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'swipe-deck', title: 'Swipe Deck', group: 'cards',
  desc: 'Drag the top card past 85px to fling it. Stamps fade in with the drag distance.',
  android: `@Composable
fun SwipeDeck(cards: List<Product>) {
    var top by remember { mutableIntStateOf(0) }
    val off = remember { Animatable(Offset.Zero, Offset.VectorConverter) }
    val scope = rememberCoroutineScope()
    Box(Modifier.size(214.dp, 196.dp)) {
        cards.drop(top).take(3).reversed().forEachIndexed { rev, card ->
            val depth = minOf(2, cards.size - top - 1) - rev
            val isTop = depth == 0
            ProductCard(card, Modifier.matchParentSize()
                .graphicsLayer {
                    if (isTop) { translationX = off.value.x; translationY = off.value.y * 0.35f; rotationZ = off.value.x * 0.07f }
                    else { translationY = depth * 12.dp.toPx(); scaleX = 1 - depth * 0.055f; scaleY = scaleX }
                }
                .then(if (isTop) Modifier.pointerInput(top) {
                    detectDragGestures(onDragEnd = { scope.launch {
                        if (abs(off.value.x) > 85.dp.toPx()) { off.animateTo(Offset(sign(off.value.x) * 1200f, -80f)); top++; off.snapTo(Offset.Zero) }
                        else off.animateTo(Offset.Zero, spring(0.55f)) } })
                    { _, d -> scope.launch { off.snapTo(off.value + d) } }
                } else Modifier))
        }
    }
}`,
  ios: `struct SwipeDeck: View {
    let cards: [Product]
    @State private var top = 0
    @State private var drag: CGSize = .zero
    var body: some View {
        ZStack {
            ForEach(Array(cards.enumerated()).reversed(), id: \\.offset) { i, card in
                let depth = i - top
                if depth >= 0 && depth <= 2 {
                    ProductCard(card)
                        .offset(depth == 0 ? CGSize(width: drag.width, height: drag.height * 0.35) : CGSize(width: 0, height: CGFloat(depth) * 12))
                        .rotationEffect(.degrees(depth == 0 ? drag.width * 0.07 : 0))
                        .scaleEffect(1 - CGFloat(depth) * 0.055)
                        .gesture(depth == 0 ? DragGesture()
                            .onChanged { drag = $0.translation }
                            .onEnded { v in
                                if abs(v.translation.width) > 85 {
                                    withAnimation(.easeIn(duration: 0.3)) { drag.width = v.translation.width > 0 ? 500 : -500 }
                                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { top += 1; drag = .zero }
                                } else { withAnimation(.spring(duration: 0.45, bounce: 0.4)) { drag = .zero } }
                            } : nil)
                }
            }
        }
        .frame(width: 214, height: 196)
        .sensoryFeedback(.impact, trigger: top)
    }
}`,
};
