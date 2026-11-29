import { useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { ACC, SPRING } from './tokens';
import type { KitMeta } from './registry';

/* Extruded 3D display text — 10 stacked copies pushed back on Z make a solid
   block of type, then the whole thing tilts on two axes with pointer parallax. */

const WORD = 'DOTO UI';
const LAYERS = 10;
const DEPTH = 2.6;

export default function DepthText() {
  const host = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [inside, setInside] = useState(false);
  const [extrude, setExtrude] = useState(true);

  const move = (e: React.PointerEvent) => {
    const r = host.current?.getBoundingClientRect(); if (!r) return;
    setTilt({ x: (0.5 - (e.clientY - r.top) / r.height) * 20, y: ((e.clientX - r.left) / r.width - 0.5) * 24 });
    if (!inside) setInside(true);
  };
  const leave = () => { setInside(false); setTilt({ x: 0, y: 0 }); sfx.bounce(); };
  const enter = () => sfx.tick();

  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={host}
        className="relative grid select-none place-items-center"
        style={{ width: 274, height: 168, perspective: 660 }}
        onPointerMove={move} onPointerLeave={leave} onPointerEnter={enter}>

        {/* floor shadow */}
        <span className="pointer-events-none absolute bottom-6 h-7 w-44 rounded-[50%]"
          style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,.55), transparent 72%)', filter: 'blur(4px)' }} />

        <div className="relative grid place-items-center" style={{ width: 240, height: 84, transformStyle: 'preserve-3d', transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transition: inside ? 'transform .09s linear' : `transform .75s ${SPRING}` }}>
          {/* the extrusion: back-to-front stack so the front glyph covers the rest */}
          {Array.from({ length: LAYERS }).map((_, i) => {
            const z = (LAYERS - 1 - i) * (extrude ? DEPTH : 0.4);
            const shade = 1 - i / (LAYERS + 3);
            const isFront = i === 0;
            return (
              <span key={i} aria-hidden={i !== 0} className="absolute whitespace-nowrap font-dot"
                style={{
                  fontSize: 46, letterSpacing: '.05em', lineHeight: 1,
                  color: isFront ? '#f4f4f2' : `rgba(${Math.round(24 + shade * 60)}, ${Math.round(10 + shade * 22)}, ${Math.round(12 + shade * 26)}, ${.42 + shade * .5})`,
                  transform: `translateZ(${-z}px)`,
                  textShadow: isFront ? `0 0 22px ${ACC}66` : 'none',
                }}>
                {WORD}
              </span>
            );
          })}
          {/* accent underline floating in front of the type */}
          <span className="absolute left-1/2 h-[3px] w-[62%] rounded-full" style={{ transform: `translateZ(11px) translateX(-50%)`, background: ACC, boxShadow: `0 0 12px ${ACC}99` }} />
          {/* floating label pushed furthest forward */}
          <span className="absolute right-0 top-0 rounded-full px-2 py-0.5 font-mono text-[8px] uppercase tracking-[.16em]"
            style={{ transform: 'translateZ(30px)', background: ACC, color: '#0a0a0a', boxShadow: `0 0 16px ${ACC}66` }}>
            3D
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => { setExtrude(!extrude); sfx.whoosh(); }} aria-pressed={extrude}
          className="rounded-full px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[.16em]"
          style={{ background: extrude ? ACC : 'color-mix(in srgb, var(--fg) 9%, transparent)', color: extrude ? '#0a0a0a' : 'var(--muted)' }}>
          {extrude ? 'Extruded' : 'Flat'}
        </button>
      </div>
      <div className="flex items-center gap-1" aria-hidden>
        {Array.from({ length: LAYERS }).map((_, i) => (
          <span key={i} className="h-[3px] w-4 rounded-full" style={{ background: i === 0 ? ACC : 'color-mix(in srgb, var(--fg) 22%, transparent)' }} />
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'depth-text', title: 'Extruded 3D Text', group: 'depth',
  desc: 'Display type extruded from ten stacked layers that tilt on two axes — collapse it flat on demand.',
  android: `@Composable
fun DepthText() {
    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
        (10 downTo 1).forEach { i ->
            Text("DOTO UI", Modifier.graphicsLayer { translationZ = -i * 2.6f }.offset(x = with(density) { 0.dp }))
        }
    }
}`,
  ios: `struct DepthText: View {
    var body: some View {
        ZStack {
            ForEach((1...10).reversed(), id: \\.self) { i in
                Text("DOTO UI").font(.custom("Doto", size: 46))
                    .offset(z: CGFloat(-i) * 2.6)
                    .opacity(0.42 + Double(10 - i) * 0.05)
            }
        }
        .rotation3DEffect(.degrees(tilt.height), axis: (1, 0, 0))
        .rotation3DEffect(.degrees(tilt.width), axis: (0, 1, 0))
    }
}`,
};
