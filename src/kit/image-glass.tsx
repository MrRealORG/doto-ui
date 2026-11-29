import { useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { Mono } from '../components/Glass';
import { ACC, SPRING } from './tokens';
import type { KitMeta } from './registry';

const IMAGES = [
  { src: '/images/hero-glyph.jpg', label: 'Glyph Matrix', desc: 'LED dot array on black glass' },
  { src: '/images/comp-dots.jpg', label: 'Dot Field', desc: 'Raised pixel grid macro' },
  { src: '/images/comp-aurora.jpg', label: 'Light Paint', desc: 'Long-exposure aurora red' },
  { src: '/images/comp-depth.jpg', label: 'Silicon Stack', desc: 'Layered plates isometric' },
];

/* 3D image gallery — real perspective cards that tilt toward the pointer
   and slide between photos. Uses the generated macro photography. */
export default function ImageGlass() {
  const [idx, setIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [inside, setInside] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  const move = (e: React.PointerEvent) => {
    const r = host.current?.getBoundingClientRect(); if (!r) return;
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    setTilt({ x: (0.5 - py) * 16, y: (px - 0.5) * 20 });
    if (!inside) { setInside(true); sfx.tick(); }
    host.current?.style.setProperty('--hx', `${px * 100}%`);
    host.current?.style.setProperty('--hy', `${py * 100}%`);
  };
  const leave = () => { setInside(false); setTilt({ x: 0, y: 0 }); sfx.bounce(); };
  const cur = IMAGES[idx];

  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={host}
        className="relative grid place-items-center touch-none"
        style={{ width: 262, height: 178, perspective: 700 }}
        onPointerMove={move} onPointerLeave={leave} onPointerEnter={() => setInside(true)}>

        <span className="pointer-events-none absolute bottom-2 h-9 w-40 rounded-[50%]"
          style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,.6), transparent 72%)', filter: 'blur(3px)' }} />

        <div className="relative overflow-hidden rounded-[22px] will-change-transform"
          style={{
            width: 226, height: 148, transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: inside ? 'transform .08s linear' : `transform .7s ${SPRING}`,
            boxShadow: '0 24px 50px -22px rgba(0,0,0,.9), inset 0 0 0 .5px rgba(255,255,255,.13)',
          }}>
          <img key={cur.src} src={cur.src} alt={cur.label} loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ animation: 'k-blurin .5s cubic-bezier(.16,1,.3,1)' }} />
          {/* specular */}
          <span className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: inside ? .6 : 0,
              background: 'linear-gradient(115deg, transparent 32%, rgba(255,255,255,.3) 48%, transparent 62%)',
              backgroundPosition: 'calc(var(--hx, 50%) * 1.6) 0', backgroundSize: '220% 100%',
            }} />
          {/* label overlay */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3"
            style={{ background: 'linear-gradient(180deg, transparent, rgba(0,0,0,.7))', transform: 'translateZ(20px)' }}>
            <Mono className="!text-[7px]" style={{ color: ACC }}>{cur.label}</Mono>
            <div className="mt-0.5 text-[11px] text-white/85">{cur.desc}</div>
          </div>
          <div className="pointer-events-none absolute inset-0 rounded-[22px]" style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.12)' }} />
        </div>
      </div>

      <div className="flex gap-2">
        {IMAGES.map((img, i) => (
          <button key={img.src} onClick={() => { setIdx(i); sfx.tick(); }} aria-label={img.label}
            className="relative size-11 overflow-hidden rounded-lg"
            style={{ outline: i === idx ? `1.5px solid ${ACC}` : '1px solid rgba(255,255,255,.14)', outlineOffset: i === idx ? 2 : 0, transition: `outline .3s ${SPRING}` }}>
            <img src={img.src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'image-glass', title: 'Glass Gallery', group: 'depth',
  desc: 'Generated macro photography behind a tilting 3D glass card with specular sheen — thumbnails switch images.',
  android: `@Composable
fun ImageGlass() {
    var idx by remember { mutableIntStateOf(0) }
    var tilt by remember { mutableStateOf(Offset.Zero) }
    Box(Modifier.size(262.dp, 178.dp), contentAlignment = Alignment.Center) {
        Box(Modifier.graphicsLayer { rotationX = tilt.y; rotationY = tilt.x; cameraDistance = 13f * density }
            .size(226.dp, 148.dp).clip(RoundedCornerShape(22.dp))) {
            Image(painter = painterResource(images[idx]), contentDescription = null, contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize())
            Label(idx)
        }
    }
}`,
  ios: `struct ImageGlass: View {
    @State private var idx = 0
    @State private var tilt: CGSize = .zero
    var body: some View {
        Image(images[idx]).resizable().scaledToFill()
            .frame(width: 226, height: 148).clipShape(RoundedRectangle(cornerRadius: 22))
            .rotation3DEffect(.degrees(tilt.height), axis: (1, 0, 0), perspective: .6)
            .rotation3DEffect(.degrees(tilt.width), axis: (0, 1, 0), perspective: .6)
            .gesture(DragGesture(minimumDistance: 0).onChanged { v in
                tilt = CGSize(width: (v.location.x / 226 - .5) * 20, height: (.5 - v.location.y / 148) * 16)
            }.onEnded { _ in withAnimation(.spring(duration: .7)) { tilt = .zero } })
    }
}`,
};
