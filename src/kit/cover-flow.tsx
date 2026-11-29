import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { ACC, FAINT, INK, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

const ALBUMS = [
  { t: 'Glyph', a: 'Side A', hue: 0 }, { t: 'Monochrome', a: 'Doto', hue: 1 }, { t: 'Dot Matrix', a: 'LED Array', hue: 2 },
  { t: 'Transparent', a: 'Phone (3)', hue: 3 }, { t: 'Red Dot', a: 'Signal', hue: 4 },
];
const W = 112, GAP = 72;

function Art({ i, hue }: { i: number; hue: number }) {
  const pats = [
    'repeating-linear-gradient(0deg, color-mix(in srgb, var(--fg) 14%, transparent) 0 2px, transparent 2px 9px)',
    'radial-gradient(circle, color-mix(in srgb, var(--fg) 22%, transparent) 1.4px, transparent 1.8px) 0 0 / 10px 10px',
    'repeating-linear-gradient(45deg, color-mix(in srgb, var(--fg) 10%, transparent) 0 6px, transparent 6px 12px)',
    'radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--accent) 45%, transparent), transparent 55%)',
    'conic-gradient(from 90deg, var(--accent), transparent 30%, transparent 70%, var(--accent))',
  ];
  return (
    <div className="relative size-full overflow-hidden rounded-[18px]" style={{ background: 'var(--surface)', boxShadow: `inset 0 0 0 .5px ${LINE}` }}>
      <div className="absolute inset-0" style={{ background: pats[hue % pats.length] }} />
      <span className="absolute left-3 top-3 size-2.5 rounded-full" style={{ background: ACC, boxShadow: `0 0 8px ${ACC}` }} />
      <span className="absolute bottom-2.5 right-3 font-dot text-[15px] opacity-70">{String(i + 1).padStart(2, '0')}</span>
    </div>
  );
}

export default function CoverFlow() {
  const [i, setI] = useState(2);
  const [drag, setDrag] = useState<number | null>(null);
  const [dx, setDx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const x0 = useRef(0);
  const pos = i - dx / GAP;

  const end = () => { if (drag == null) return; setI(Math.max(0, Math.min(ALBUMS.length - 1, Math.round(pos)))); setDrag(null); setDx(0); };

  return (
    <div className="flex w-[280px] flex-col items-center gap-3">
      <div className="relative h-[140px] w-full touch-none select-none [perspective:700px]"
        onPointerDown={(e) => { x0.current = e.clientX; setDrag(e.pointerId); e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => drag != null && setDx(e.clientX - x0.current)}
        onPointerUp={end} onPointerCancel={end}>
        {ALBUMS.map((al, k) => {
          const off = k - pos, a = Math.abs(off), side = Math.sign(off);
          const x = off * GAP + side * Math.min(a, 1) * 18;
          const rot = -side * Math.min(a, 1) * 52, z = -Math.min(a, 2.5) * 90, s = 1 - Math.min(a, 2) * 0.09;
          return (
            <button key={al.t} onClick={() => drag == null && Math.abs(dx) < 4 && setI(k)} aria-label={al.t} aria-current={k === i}
              className="absolute left-1/2 top-2 cursor-grab active:cursor-grabbing" style={{
                width: W, height: W, marginLeft: -W / 2, zIndex: 10 - Math.round(a),
                transform: `translateX(${x}px) translateZ(${z}px) rotateY(${rot}deg) scale(${s})`,
                opacity: a > 2.6 ? 0 : 1, transition: drag != null ? 'none' : `transform .55s ${SPRING}, opacity .3s`,
                filter: `brightness(${1 - Math.min(a, 1) * 0.35})`,
              }}>
              <Art i={k} hue={al.hue} />
              {/* reflection */}
              <div className="pointer-events-none absolute inset-x-0 top-full h-10 origin-top opacity-25 [transform:scaleY(-1)] [mask-image:linear-gradient(#000,transparent)]"><Art i={k} hue={al.hue} /></div>
            </button>
          );
        })}
      </div>
      <div className="flex w-full items-center justify-between px-1 pt-1">
        <div key={i} className="blur-in min-w-0">
          <div className="truncate text-[13.5px] font-semibold leading-tight">{ALBUMS[i].t}</div>
          <div className="font-mono text-[9.5px] uppercase tracking-[.18em] opacity-45">{ALBUMS[i].a}</div>
        </div>
        <button onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'} className="grid size-9 shrink-0 place-items-center rounded-full" style={{ background: playing ? ACC : FAINT, color: playing ? INK : undefined }}>
          {playing ? <span className="flex h-3 items-end gap-[2px]">{[0, 1, 2].map((b) => <span key={b} className="w-[2.5px] origin-bottom rounded-full bg-current" style={{ height: '100%', transform: 'scaleY(.3)', animation: `eq ${.6 + b * .12}s ease-in-out ${b * .1}s infinite alternate` }} />)}</span> : <Play size={14} fill="currentColor" className="ml-0.5" />}
        </button>
      </div>
      <div className="flex gap-1.5">{ALBUMS.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`Album ${k + 1}`} className="h-1.5 rounded-full" style={{ width: k === i ? 18 : 6, background: k === i ? ACC : 'color-mix(in srgb, var(--fg) 22%, transparent)', transition: `width .4s ${SPRING}, background .3s` }} />)}</div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'cover-flow', title: 'Cover Flow', group: 'cards',
  desc: 'Swipe through 3D-tilted covers with reflections. Snaps to the nearest album on release.',
  android: `@Composable
fun CoverFlow(albums: List<Album>) {
    val state = rememberPagerState(2) { albums.size }
    HorizontalPager(state, contentPadding = PaddingValues(horizontal = 84.dp), pageSpacing = (-40).dp) { page ->
        val off = (state.currentPage - page) + state.currentPageOffsetFraction
        Box(Modifier.size(112.dp).graphicsLayer {
            rotationY = off.coerceIn(-1f, 1f) * 52f
            scaleX = 1 - abs(off).coerceAtMost(2f) * 0.09f; scaleY = scaleX
            translationX = off * 18.dp.toPx()
            cameraDistance = 12f * density
            alpha = if (abs(off) > 2.6f) 0f else 1f
        }) { AlbumArt(albums[page]) }
    }
}`,
  ios: `struct CoverFlow: View {
    let albums: [Album]
    @State private var i = 2
    var body: some View {
        ScrollView(.horizontal) {
            HStack(spacing: -40) {
                ForEach(albums.indices, id: \\.self) { k in
                    AlbumArt(albums[k]).frame(width: 112, height: 112)
                        .scrollTransition(.interactive, axis: .horizontal) { view, phase in
                            view.rotation3DEffect(.degrees(-phase.value * 52), axis: (0, 1, 0), perspective: 0.6)
                                .scaleEffect(1 - abs(phase.value) * 0.09)
                                .brightness(-abs(phase.value) * 0.3)
                        }
                        .id(k)
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.viewAligned)
        .scrollPosition(id: Binding($i))
        .contentMargins(.horizontal, 84)
        .sensoryFeedback(.selection, trigger: i)
    }
}`,
};
