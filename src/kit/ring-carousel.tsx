import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { sfx } from '../lib/sfx';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

/* A real 3D carousel: each card sits on a cylinder via rotateY(angle) translateZ(r).
   The front-most card faces you; the rest wrap around and fall off with depth. */

const SLIDES = [
  { t: 'Glyph', s: '525 animated icons' },
  { t: 'Liquid', s: 'Glass materials' },
  { t: 'Matrix', s: 'Dot-matrix type' },
  { t: 'Spring', s: 'Compositor motion' },
  { t: 'Red', s: 'One accent only' },
  { t: 'Depth', s: 'True 3D rails' },
];
const N = SLIDES.length, ANGLE = 360 / N, RADIUS = 132;

export default function RingCarousel() {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const drag = useRef({ on: false, x: 0, delta: 0 });
  const [dragX, setDragX] = useState(0);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % N), 2600);
    return () => clearInterval(id);
  }, [auto]);

  const go = (d: number) => { setIndex((i) => (i + d + N) % N); sfx.tick(); };
  const down = (e: React.PointerEvent) => { drag.current = { on: true, x: e.clientX, delta: 0 }; setAuto(false); };
  const move = (e: React.PointerEvent) => {
    if (!drag.current.on) return;
    setDragX(e.clientX - drag.current.x);
  };
  const up = () => {
    if (!drag.current.on) return;
    const moved = dragX;
    drag.current.on = false; setDragX(0);
    if (Math.abs(moved) > 46) { go(moved < 0 ? 1 : -1); sfx.bounce(); }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="relative grid touch-none select-none place-items-center"
        style={{ width: 260, height: 176, perspective: 760 }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      >
        <span className="pointer-events-none absolute bottom-2 h-8 w-36 rounded-[50%]"
          style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,.6), transparent 70%)', filter: 'blur(3px)' }} />

        <div className="relative" style={{ width: 132, height: 128, transformStyle: 'preserve-3d', transform: `rotateX(-7deg) rotateY(${index * -ANGLE + dragX * 0.16}deg)`, transition: drag.current.on ? 'none' : 'transform .68s cubic-bezier(.34,1.2,.5,1)' }}>
          {SLIDES.map((slide, i) => {
            const rel = ((i - index + N) % N);
            const front = rel === 0;
            return (
              <button key={slide.t} aria-label={slide.t} onClick={() => { setIndex(i); sfx.tick(); }}
                className="absolute inset-0 grid place-items-center rounded-[16px] border text-center"
                style={{
                  transform: `rotateY(${i * ANGLE}deg) translateZ(${RADIUS}px)`,
                  borderColor: front ? `color-mix(in srgb, ${ACC} 62%, transparent)` : 'rgba(255,255,255,.13)',
                  background: front
                    ? 'linear-gradient(150deg, rgba(255,31,44,.26), rgba(11,11,13,.95))'
                    : 'linear-gradient(150deg, rgba(255,255,255,.08), rgba(8,8,10,.9))',
                  boxShadow: front ? `0 0 24px ${ACC}44` : 'none',
                  opacity: front ? 1 : 0.62,
                  backfaceVisibility: 'hidden',
                }}>
                <span className="px-2">
                  <span className="block font-dot text-[15px] tracking-[.06em] text-white/95">{slide.t}</span>
                  <span className="mt-1 block font-mono text-[7px] uppercase tracking-[.16em] text-white/45">{slide.s}</span>
                </span>
                {front && <span className="absolute left-2 top-2 size-1.5 rounded-full led" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button aria-label="Previous slide" onClick={() => { setAuto(false); go(-1); }}
          className="grid size-9 place-items-center rounded-full transition-transform active:scale-90"
          style={{ background: 'color-mix(in srgb, var(--fg) 9%, transparent)' }}><ChevronLeft size={15} /></button>
        <button aria-label="Next slide" onClick={() => { setAuto(false); go(1); }}
          className="grid size-9 place-items-center rounded-full transition-transform active:scale-90"
          style={{ background: 'color-mix(in srgb, var(--fg) 9%, transparent)' }}><ChevronRight size={15} /></button>
        <button onClick={() => { setAuto(!auto); sfx.click(); }} aria-pressed={auto}
          className="rounded-full px-3 py-1.5 font-mono text-[9px] uppercase tracking-[.16em]"
          style={{ background: auto ? `color-mix(in srgb, ${ACC} 15%, transparent)` : 'color-mix(in srgb, var(--fg) 9%, transparent)', color: auto ? ACC : 'var(--muted)' }}>
          {auto ? 'Auto' : 'Manual'}
        </button>
      </div>

      <div className="flex gap-1.5">
        {SLIDES.map((s, i) => (
          <button key={s.t} aria-label={`Go to ${s.t}`} onClick={() => { setIndex(i); setAuto(false); sfx.tick(); }}
            className="h-1.5 rounded-full transition-all duration-300"
            style={{ width: i === index ? 20 : 7, background: i === index ? ACC : 'color-mix(in srgb, var(--fg) 22%, transparent)' }} />
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'ring-carousel', title: '3D Ring Carousel', group: 'depth',
  desc: 'Six cards orbit on a real 3D cylinder — drag to spin, arrows to step, or let it auto-rotate.',
  android: `@Composable
fun RingCarousel() {
    var index by remember { mutableIntStateOf(0) }
    Box(Modifier.fillMaxWidth().height(176.dp), contentAlignment = Alignment.Center) {
        Box(Modifier.graphicsLayer { rotationY = -index * 60f; cameraDistance = 14f * density }) {
            slides.forEachIndexed { i, s ->
                Box(Modifier.fillMaxSize().graphicsLayer {
                    rotationY = i * 60f; translationZ = 132.dp.toPx(); alpha = if (i == index) 1f else .6f
                }.clip(RoundedCornerShape(16.dp)).background(Surface.copy(alpha = .92f))
                    .border(1.dp, if (i == index) Accent else Color.White.copy(.13f), RoundedCornerShape(16.dp))) {
                    Column(Modifier.align(Alignment.Center), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(s.title, fontFamily = DotMatrix); Text(s.sub, fontSize = 8.sp)
                    }
                }
            }
        }
    }
}`,
  ios: `struct RingCarousel: View {
    @State private var index = 0
    var body: some View {
        ZStack {
            ForEach(slides.indices, id: \\.self) { i in
                RingCard(slide: slides[i], front: i == index)
                    .rotation3DEffect(.degrees(Double(i) * 60), axis: (0, 1, 0))
                    .offset(z: 132)
            }
        }
        .frame(width: 132, height: 128)
        .rotation3DEffect(.degrees(-7), axis: (1, 0, 0))
        .rotation3DEffect(.degrees(-Double(index) * 60), axis: (0, 1, 0))
        .animation(.spring(duration: 0.68, bounce: 0.2), value: index)
    }
}`,
};
