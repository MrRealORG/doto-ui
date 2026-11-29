import { useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { Mono } from '../components/Glass';
import { ACC, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

/* 2.5D holographic panel — pointer tilt drives real 3D rotation while three
   content layers translateZ at different depths so they parallax against
   each other. A foil gradient plus a moving specular streak sell the glass. */

export default function HoloPanel() {
  const host = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [inside, setInside] = useState(false);

  const move = (e: React.PointerEvent) => {
    const r = host.current?.getBoundingClientRect(); if (!r) return;
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    setTilt({ x: (0.5 - py) * 22, y: (px - 0.5) * 26 });
    if (!inside) setInside(true);
    host.current?.style.setProperty('--hx', `${px * 100}%`);
    host.current?.style.setProperty('--hy', `${py * 100}%`);
  };
  const leave = () => { setInside(false); setTilt({ x: 0, y: 0 }); sfx.bounce(); };
  const enter = () => sfx.tick();

  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={host}
        className="relative grid place-items-center"
        style={{ width: 262, height: 178, perspective: 780 }}
        onPointerMove={move} onPointerLeave={leave} onPointerEnter={enter}>

        {/* drop shadow on the "floor" */}
        <span className="pointer-events-none absolute bottom-3 h-9 w-44 rounded-[50%]"
          style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,.6), transparent 72%)', filter: 'blur(4px)', transform: `translateX(${tilt.y * -1.4}px)` }} />

        {/* the panel */}
        <div className="relative overflow-hidden rounded-[22px] will-change-transform"
          style={{
            width: 218, height: 138, transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: inside ? 'transform .09s linear' : `transform .7s ${SPRING}`,
            background: 'linear-gradient(150deg, rgba(255,255,255,.1), rgba(9,9,11,.94))',
            boxShadow: `inset 0 0 0 .5px ${LINE}, inset 0 1px 0 rgba(255,255,255,.2), 0 26px 46px -26px rgba(0,0,0,.9)`,
          }}>
          {/* holographic foil */}
          <span className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: inside ? .5 : .18,
              background: 'conic-gradient(from 210deg at 50% 50%, rgba(255,31,44,.42), rgba(255,216,61,.3), rgba(0,212,106,.3), rgba(56,189,248,.36), rgba(180,75,255,.34), rgba(255,31,44,.42))',
              mixBlendMode: 'color-dodge',
            }} />
          {/* specular streak that tracks the pointer */}
          <span className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: inside ? .85 : 0,
              background: 'linear-gradient(115deg, transparent 32%, rgba(255,255,255,.34) 48%, transparent 62%)',
              backgroundPosition: 'calc(var(--hx, 50%) * 1.6) 0',
              backgroundSize: '220% 100%',
            }} />
          {/* dot texture for the Nothing feel */}
          <span className="pointer-events-none absolute inset-0 opacity-25"
            style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.4) 1px, transparent 1.2px)', backgroundSize: '11px 11px' }} />

          {/* layer 1 — minimal label, deep Z layer */}
          <div className="absolute inset-0 p-4" style={{ transform: 'translateZ(14px)' }}>
            <Mono className="!text-[7px] opacity-50">Z14</Mono>
          </div>



          {/* layer 3 — orbiting marker on the far edge */}
          <span className="absolute right-4 top-4 size-2.5 rounded-full"
            style={{ transform: 'translateZ(34px)', background: ACC, boxShadow: `0 0 12px ${ACC}`, animation: 'k-breathe 2.4s ease-in-out infinite' }} />
        </div>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'holo-panel', title: 'Holographic Panel', group: 'depth',
  desc: 'A 2.5D glass panel that tilts in 3D with pointer-tracked specular, foil iridescence and three parallax layers.',
  android: `@Composable
fun HoloPanel() {
    var tilt by remember { mutableStateOf(Offset.Zero) }
    Box(Modifier.size(262.dp, 178.dp), contentAlignment = Alignment.Center) {
        Box(Modifier.graphicsLayer { rotationX = tilt.y; rotationY = tilt.x; cameraDistance = 13f * density }
            .size(218.dp, 138.dp).clip(RoundedCornerShape(22.dp))
            .background(Brush.linearGradient(listOf(Color.White.copy(.1f), Color.Black.copy(.9f)))))
    }
}`,
  ios: `struct HoloPanel: View {
    @State private var tilt: CGSize = .zero
    var body: some View {
        HoloSurface().frame(width: 218, height: 138)
            .rotation3DEffect(.degrees(tilt.height), axis: (1, 0, 0), perspective: .6)
            .rotation3DEffect(.degrees(tilt.width), axis: (0, 1, 0), perspective: .6)
            .gesture(DragGesture(minimumDistance: 0).onChanged { v in
                tilt = CGSize(width: (v.location.x / 218 - .5) * 26, height: (.5 - v.location.y / 178) * 22)
            }.onEnded { _ in withAnimation(.spring(duration: .7)) { tilt = .zero } })
    }
}`,
};
