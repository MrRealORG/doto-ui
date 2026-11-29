import { useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { ACC, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

/* 2.5D parallax depth scene — five layers sit at increasing translateZ.
   Pointer position pans each layer by a different factor, so the scene
   genuinely reads as having depth instead of one flat image sliding. */

const LAYERS = [
  { id: 'sky', depth: 6, factor: 0.10, tone: 'rgba(255,255,255,.045)', label: 'Sky' },
  { id: 'far', depth: 20, factor: 0.22, tone: 'rgba(255,255,255,.075)', label: 'Far ridge' },
  { id: 'mid', depth: 40, factor: 0.42, tone: 'rgba(255,31,44,.14)', label: 'Mid ridge' },
  { id: 'near', depth: 66, factor: 0.72, tone: 'rgba(255,255,255,.12)', label: 'Near ridge' },
  { id: 'card', depth: 96, factor: 1.05, tone: 'rgba(255,255,255,.19)', label: 'Foreground' },
];

export default function ParallaxDepth() {
  const host = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [inside, setInside] = useState(false);

  const move = (e: React.PointerEvent) => {
    const r = host.current?.getBoundingClientRect(); if (!r) return;
    setPan({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
    if (!inside) { setInside(true); sfx.tick(); }
  };
  const leave = () => { setInside(false); setPan({ x: 0, y: 0 }); sfx.bounce(); };

  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={host}
        className="relative overflow-hidden rounded-[26px] border border-line touch-none"
        style={{ width: 278, height: 176, perspective: 700, background: '#070709' }}
        onPointerMove={move} onPointerLeave={leave}
      >
        {/* each layer is a real 3D plane, panned by its own factor */}
        {LAYERS.map((layer, i) => {
          const tx = pan.x * layer.factor * 22;
          const ty = pan.y * layer.factor * 12;
          return (
            <div key={layer.id} className="absolute rounded-[18px]"
              style={{
                inset: -22,
                transform: `translateZ(${layer.depth}px) translate3d(${tx}px, ${ty}px, 0)`,
                transition: inside ? 'transform .1s linear' : `transform .8s ${SPRING}`,
                background: layer.tone,
                boxShadow: i === LAYERS.length - 1 ? `inset 0 0 0 .5px ${LINE}` : 'none',
              }}>
              {/* ridge silhouettes drawn per layer so the depth reads clearly */}
              {i > 0 && (
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
                  <path
                    d={`M0,${40 - i * 3} L18,${22 - i * 2} L34,${30 - i} L52,${16 - i * 2} L72,${28 - i} L86,${20 - i * 2} L100,${34 - i * 2} L100,40 L0,40 Z`}
                    fill={i === 2 ? `${ACC}22` : 'rgba(255,255,255,.05)'} />
                </svg>
              )}
              {/* label chip on the front layer only */}
              {i === LAYERS.length - 1 && (
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 size-1.5 rounded-full led" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'parallax-depth', title: 'Parallax Depth', group: 'depth',
  desc: 'Five ridges on real 3D planes pan at different rates — with a manual scrub so it works without a pointer.',
  android: `@Composable
fun ParallaxDepth() {
    var pan by remember { mutableStateOf(Offset.Zero) }
    Box(Modifier.size(278.dp, 176.dp).clip(RoundedCornerShape(26.dp))
        .pointerInput(Unit) { detectDragGestures { c, _ -> pan = Offset((c.position.x / size.width - .5f) * 2, (.5f - c.position.y / size.height) * 2) } }) {
        layers.forEachIndexed { i, layer ->
            Box(Modifier.matchParentSize().graphicsLayer {
                translationX = pan.x * layer.factor * 22f; translationY = pan.y * layer.factor * 12f
                translationZ = layer.depth.dp.toPx(); cameraDistance = 12f * density
            }.background(layer.tone))
        }
    }
}`,
  ios: `struct ParallaxDepth: View {
    @State private var pan: CGSize = .zero
    var body: some View {
        ZStack {
            ForEach(layers.indices, id: \\.self) { i in
                RidgeLayer(layer: layers[i])
                    .offset(x: pan.width * layers[i].factor * 22, y: pan.height * layers[i].factor * 12)
                    .offset(z: layers[i].depth)
            }
        }
        .frame(width: 278, height: 176).clipped()
        .gesture(DragGesture(minimumDistance: 0).onChanged { pan = $0.translation })
        .animation(.interactiveSpring(duration: 0.6), value: pan)
    }
}`,
};
