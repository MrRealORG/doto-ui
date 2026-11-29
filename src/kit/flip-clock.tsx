import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

const W = 40, H = 58;

function Half({ ch, top, style }: { ch: string; top: boolean; style?: CSSProperties }) {
  return (
    <div className="absolute inset-x-0 overflow-hidden"
      style={{ top: top ? 0 : H / 2, height: H / 2, borderRadius: top ? '9px 9px 0 0' : '0 0 9px 9px', background: top ? '#1e1e1e' : '#191919', backfaceVisibility: 'hidden', ...style }}>
      <span className="absolute inset-x-0 grid place-items-center font-dot text-[38px] leading-none text-[#f4f4f2]" style={{ height: H, top: top ? 0 : -H / 2 }}>{ch}</span>
    </div>
  );
}

function FlipDigit({ d }: { d: string }) {
  const last = useRef(d);
  const [prev, setPrev] = useState(d);
  const [settled, setSettled] = useState(d);
  const [flip, setFlip] = useState(0);
  useEffect(() => {
    if (d === last.current) return;
    setPrev(last.current);
    last.current = d;
    setFlip((f) => f + 1);
    const t = setTimeout(() => setSettled(d), 600);
    return () => clearTimeout(t);
  }, [d]);
  return (
    <div className="relative" style={{ width: W, height: H, perspective: 300 }}>
      <Half ch={d} top />
      <Half ch={settled} top={false} />
      {flip > 0 && (
        <div key={flip}>
          <Half ch={prev} top style={{ transformOrigin: '50% 100%', animation: 'flipTop .3s cubic-bezier(.55,0,.8,.45) both', zIndex: 2 }} />
          <Half ch={d} top={false} style={{ transformOrigin: '50% 0%', animation: 'flipBottom .3s cubic-bezier(.2,.6,.4,1) .3s both', zIndex: 2 }} />
        </div>
      )}
      <div className="absolute inset-x-0 z-10 h-px bg-black" style={{ top: H / 2 }} />
      <div className="pointer-events-none absolute inset-0 rounded-[9px]" style={{ boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.08), 0 10px 22px -10px rgba(0,0,0,.8)' }} />
    </div>
  );
}

const Colon = () => (
  <div className="flex flex-col gap-2.5 px-1.5">
    <span className="size-[5px] rounded-full led" />
    <span className="size-[5px] rounded-full led" />
  </div>
);

export default function FlipClock() {
  const [mode, setMode] = useState<'clock' | 'timer'>('clock');
  const [left, setLeft] = useState(300);
  const [run, setRun] = useState(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => { setNow(new Date()); if (run) setLeft((v) => (v > 0 ? v - 1 : 0)); }, 1000);
    return () => clearInterval(id);
  }, [run]);
  useEffect(() => { if (left === 0) setRun(false); }, [left]);
  const s = mode === 'clock'
    ? [now.getHours(), now.getMinutes(), now.getSeconds()].map((n) => String(n).padStart(2, '0')).join('')
    : ['00', String(Math.floor(left / 60)).padStart(2, '0'), String(left % 60).padStart(2, '0')].join('');
  const done = mode === 'timer' && left === 0;
  return (
    <div className="flex flex-col items-center gap-4">
      <button onClick={() => (mode === 'timer' ? setRun(!run) : setMode('timer'))} className="flex items-center gap-1" aria-label={mode === 'clock' ? 'Switch to timer' : run ? 'Pause timer' : 'Start timer'}
        style={{ filter: done ? `drop-shadow(0 0 12px ${ACC})` : 'none', transition: 'filter .5s' }}>
        <FlipDigit d={s[0]} /><FlipDigit d={s[1]} /><Colon />
        <FlipDigit d={s[2]} /><FlipDigit d={s[3]} /><Colon />
        <FlipDigit d={s[4]} /><FlipDigit d={s[5]} />
      </button>
      <div className="flex items-center gap-1.5">
        {(['clock', 'timer'] as const).map((m) => (
          <button key={m} onClick={() => { setMode(m); if (m === 'timer') { setLeft(300); setRun(true); } else setRun(false); }}
            className="rounded-full px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[.2em]"
            style={{ background: mode === m ? ACC : 'color-mix(in srgb, var(--fg) 8%, transparent)', color: mode === m ? '#0a0a0a' : undefined }}>
            {m === 'clock' ? now.toLocaleDateString('en', { weekday: 'short' }) : done ? 'done · restart' : run ? '5:00 · running' : 'timer'}
          </button>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'flip-clock', title: 'Flip Clock', group: 'motion',
  desc: 'Split-flap digits: the old half falls, the new half lands — 600ms per flip.',
  android: `@Composable
fun FlipDigit(digit: Char) {
    var prev by remember { mutableStateOf(digit) }
    val rot = remember { Animatable(0f) }
    LaunchedEffect(digit) {
        if (digit == prev) return@LaunchedEffect
        rot.snapTo(0f); rot.animateTo(180f, tween(600, easing = FastOutSlowInEasing)); prev = digit
    }
    Box(Modifier.size(40.dp, 58.dp)) {
        Half(digit, top = true); Half(prev, top = false)
        if (rot.value < 90f) Half(prev, top = true, Modifier.graphicsLayer {
            rotationX = -rot.value; transformOrigin = TransformOrigin(0.5f, 1f); cameraDistance = 12f * density })
        else Half(digit, top = false, Modifier.graphicsLayer {
            rotationX = 180f - rot.value; transformOrigin = TransformOrigin(0.5f, 0f); cameraDistance = 12f * density })
    }
}`,
  ios: `struct FlipDigit: View {
    var digit: String
    @State private var prev = ""
    @State private var angle = 0.0
    var body: some View {
        ZStack {
            Half(digit, top: true); Half(prev, top: false)
            Half(prev, top: true)
                .rotation3DEffect(.degrees(-min(angle, 90)), axis: (1, 0, 0), anchor: .bottom, perspective: 0.4)
                .opacity(angle < 90 ? 1 : 0)
            Half(digit, top: false)
                .rotation3DEffect(.degrees(max(0, 180 - angle) - (angle < 90 ? 90 : 0)), axis: (1, 0, 0), anchor: .top, perspective: 0.4)
                .opacity(angle >= 90 ? 1 : 0)
        }
        .frame(width: 40, height: 58)
        .onChange(of: digit) { old, _ in
            prev = old; angle = 0
            withAnimation(.easeInOut(duration: 0.6)) { angle = 180 }
        }
    }
}`,
};
