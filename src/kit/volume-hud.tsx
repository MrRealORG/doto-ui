import { useEffect, useRef, useState } from 'react';
import { Volume1, Volume2, VolumeX, Sun } from 'lucide-react';
import { ACC, FAINT, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

export default function VolumeHud() {
  const [vol, setVol] = useState(0.55);
  const [bri, setBri] = useState(0.7);
  const [shown, setShown] = useState<'vol' | 'bri' | null>('vol');
  const [drag, setDrag] = useState<'vol' | 'bri' | null>(null);
  const hide = useRef<number | null>(null);

  const bump = (which: 'vol' | 'bri', d: number) => {
    (which === 'vol' ? setVol : setBri)((v) => Math.max(0, Math.min(1, +(v + d).toFixed(2))));
    show(which);
  };
  const show = (which: 'vol' | 'bri') => {
    setShown(which);
    if (hide.current) clearTimeout(hide.current);
    hide.current = window.setTimeout(() => setShown(null), 1500);
  };
  useEffect(() => () => { if (hide.current) clearTimeout(hide.current); }, []);

  const track = (which: 'vol' | 'bri') => (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    (which === 'vol' ? setVol : setBri)(Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height)));
    show(which);
  };
  const v = shown === 'bri' ? bri : vol;
  const VIcon = vol === 0 ? VolumeX : vol < 0.5 ? Volume1 : Volume2;
  const visible = shown != null || drag != null;

  return (
    <div className="flex items-center gap-6">
      {/* phone edge with hardware buttons */}
      <div className="relative h-[190px] w-[96px] rounded-[26px]" style={{ background: '#0b0b0b', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.1), var(--drop)' }}>
        <button aria-label="Volume up" onClick={() => bump('vol', 0.1)} className="absolute -left-[5px] top-10 h-9 w-[5px] rounded-l-md" style={{ background: '#2a2a2a' }} />
        <button aria-label="Volume down" onClick={() => bump('vol', -0.1)} className="absolute -left-[5px] top-[88px] h-9 w-[5px] rounded-l-md" style={{ background: '#2a2a2a' }} />
        <button aria-label="Brightness" onClick={() => bump('bri', 0.1)} className="absolute -right-[5px] top-16 h-12 w-[5px] rounded-r-md" style={{ background: '#2a2a2a' }} />
        {/* the HUD */}
        <div className="absolute left-3 top-1/2 flex flex-col items-center gap-2"
          style={{ opacity: visible ? 1 : 0, transform: `translateY(-50%) translateX(${visible ? 0 : -8}px) scale(${visible ? 1 : 0.9})`, transition: `opacity .3s, transform .45s ${SPRING}` }}>
          <div className="relative h-[108px] w-[22px] cursor-ns-resize touch-none overflow-hidden rounded-full"
            style={{ background: 'rgba(255,255,255,.14)', boxShadow: `0 0 0 .5px rgba(255,255,255,.1)`, transform: `scaleY(${drag ? 1.04 : 1}) scaleX(${drag ? 1.15 : 1})`, transition: `transform .3s ${SPRING}` }}
            onPointerDown={(e) => { setDrag(shown ?? 'vol'); e.currentTarget.setPointerCapture(e.pointerId); track(shown ?? 'vol')(e); }}
            onPointerMove={(e) => drag && track(drag)(e)} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}>
            <div className="absolute inset-x-0 bottom-0 rounded-full" style={{ height: `${v * 100}%`, background: shown === 'bri' ? '#fafafa' : ACC, transition: drag ? 'none' : `height .35s ${SPRING}` }} />
          </div>
          <span className="text-white">{shown === 'bri' ? <Sun size={13} /> : <VIcon size={13} />}</span>
        </div>
        <div className="absolute bottom-3 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-white/25" />
      </div>
      <div className="space-y-3">
        {[['Volume', vol, 'vol'], ['Brightness', bri, 'bri']].map(([l, val, k]) => (
          <button key={k as string} onClick={() => show(k as 'vol' | 'bri')} className="block text-left">
            <div className="font-mono text-[9.5px] uppercase tracking-[.2em] opacity-45">{l as string}</div>
            <div className="font-dot text-[24px] leading-none tabular-nums" style={{ color: shown === k ? ACC : undefined, transition: 'color .3s' }}>{Math.round((val as number) * 100)}</div>
          </button>
        ))}
        <div className="rounded-full px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[.16em] opacity-40" style={{ background: FAINT, boxShadow: `inset 0 0 0 .5px ${LINE}` }}>press the side keys</div>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'volume-hud', title: 'Volume HUD', group: 'feedback',
  desc: 'iOS-style side overlay — hardware keys bump it, drag it to scrub, it fades after 1.5s.',
  android: `@Composable
fun VolumeHud(volume: Float, visible: Boolean, onChange: (Float) -> Unit) {
    AnimatedVisibility(visible, enter = fadeIn() + slideInHorizontally { -it / 2 } + scaleIn(initialScale = 0.9f),
        exit = fadeOut(tween(300))) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Box(Modifier.size(22.dp, 108.dp).clip(CircleShape).background(Color.White.copy(0.14f))
                .pointerInput(Unit) { detectVerticalDragGestures { c, _ -> onChange((1 - c.position.y / size.height).coerceIn(0f, 1f)) } }) {
                val h by animateFloatAsState(volume, spring(0.6f, Spring.StiffnessMediumLow))
                Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().fillMaxHeight(h).background(Accent))
            }
            Icon(Icons.AutoMirrored.Filled.VolumeUp, null, Modifier.padding(top = 8.dp).size(13.dp), tint = Color.White)
        }
    }
}`,
  ios: `struct VolumeHud: View {
    @Binding var volume: Double
    @State private var visible = false
    @State private var hideTask: Task<Void, Never>?
    var body: some View {
        VStack(spacing: 8) {
            GeometryReader { g in
                ZStack(alignment: .bottom) {
                    Capsule().fill(.white.opacity(0.14))
                    Capsule().fill(.red).frame(height: g.size.height * volume)
                }
                .gesture(DragGesture(minimumDistance: 0).onChanged { v in
                    volume = (1 - v.location.y / g.size.height).clamped(0...1); flash() })
            }
            .frame(width: 22, height: 108)
            Image(systemName: volume == 0 ? "speaker.slash.fill" : "speaker.wave.2.fill").font(.system(size: 12))
        }
        .opacity(visible ? 1 : 0).scaleEffect(visible ? 1 : 0.9).offset(x: visible ? 0 : -8)
        .animation(.spring(duration: 0.45, bounce: 0.3), value: visible)
        .onChange(of: volume) { flash() }
    }
    func flash() {
        visible = true; hideTask?.cancel()
        hideTask = Task { try? await Task.sleep(for: .seconds(1.5)); visible = false }
    }
}`,
};
