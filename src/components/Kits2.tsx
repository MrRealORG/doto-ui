import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import {
  Phone, PhoneOff, Timer, Check, ChevronRight, Copy, Trash2, Search, Sparkles, Zap, Moon, Share2,
  UploadCloud, Bell, MessageCircle, Package, X, Minus, Plus, Music2,
} from 'lucide-react';
import { useStore } from '../store';
import { Glass, Mono } from './Glass';

const ACC = 'var(--accent)';
const INK = '#0a0a0a';
const GREEN = '#00d46a';
const SPRING = 'cubic-bezier(.34,1.4,.5,1)';
const FAINT = 'color-mix(in srgb, var(--fg) 8%, transparent)';
const LINE = 'color-mix(in srgb, var(--fg) 14%, transparent)';

/* ═════════ 1 · Dynamic Island ═════════ */
function IslandDemo() {
  const [s, setS] = useState(2);
  const states = [
    { k: 'Idle', w: 118, h: 34 },
    { k: 'Music', w: 236, h: 38 },
    { k: 'Call', w: 264, h: 80 },
    { k: 'Timer', w: 178, h: 38 },
  ];
  const cur = states[s];
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="grid h-[86px] w-[284px] justify-center">
        <div className="overflow-hidden text-white"
          style={{ width: cur.w, height: cur.h, borderRadius: cur.h > 40 ? 38 : 99, background: '#050505',
            boxShadow: '0 0 0 .5px rgba(255,255,255,.14), 0 16px 36px -14px rgba(0,0,0,.75)',
            transition: `width .6s ${SPRING}, height .6s ${SPRING}, border-radius .6s ${SPRING}` }}>
          <div key={s} className="blur-in h-full w-full">
            {s === 0 && <div className="grid h-full place-items-center"><span className="size-2 rounded-full bg-[#171717] ring-1 ring-white/10" /></div>}
            {s === 1 && (
              <div className="flex h-full items-center justify-between px-3">
                <span className="size-6 rounded-full" style={{ background: `conic-gradient(${ACC}, #1a1a1a, ${ACC})`, animation: 'k-spin 4s linear infinite' }} />
                <Music2 size={13} className="opacity-60" />
                <div className="flex h-4 items-end gap-[3px]">
                  {[0, 1, 2, 3, 4].map((i) => <span key={i} className="w-[2.5px] origin-bottom rounded-full" style={{ height: '100%', background: ACC, transform: 'scaleY(.25)', animation: `eq ${.6 + i * .1}s ease-in-out ${i * .09}s infinite alternate` }} />)}
                </div>
              </div>
            )}
            {s === 2 && (
              <div className="flex h-full items-center gap-3 px-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full font-mono text-[11px] font-bold" style={{ background: ACC, color: INK }}>JN</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold leading-tight">Jon Nova</div>
                  <div className="whitespace-nowrap font-mono text-[9px] tracking-[.1em] opacity-50">GLYPH CALL · 00:12</div>
                </div>
                <span className="grid size-9 place-items-center rounded-full bg-[#ff3b30]"><PhoneOff size={14} /></span>
                <span className="grid size-9 place-items-center rounded-full" style={{ background: GREEN, color: INK }}><Phone size={14} /></span>
              </div>
            )}
            {s === 3 && (
              <div className="flex h-full items-center justify-between px-3.5">
                <Timer size={14} style={{ color: ACC }} />
                <span className="font-dot text-[15px] tabular-nums">04:32</span>
                <span className="size-1.5 rounded-full blink" style={{ background: ACC }} />
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex gap-1.5">
        {states.map((st, i) => (
          <button key={st.k} onClick={() => setS(i)} className="spring rounded-full px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[.16em]"
            style={{ background: i === s ? 'var(--fg)' : FAINT, color: i === s ? 'var(--bg)' : undefined, opacity: i === s ? 1 : 0.6 }}>{st.k}</button>
        ))}
      </div>
    </div>
  );
}

/* ═════════ 2 · Slide to unlock ═════════ */
function SlideDemo() {
  const W = 244, K = 46, max = W - K - 8;
  const [x, setX] = useState(0);
  const [drag, setDrag] = useState(false);
  const [done, setDone] = useState(false);
  const off = useRef(0);
  const p = x / max;
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (done) return;
    setDrag(true); off.current = e.clientX - x;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => { if (drag) setX(Math.max(0, Math.min(max, e.clientX - off.current))); };
  const up = () => {
    if (!drag) return;
    setDrag(false);
    if (x > max * 0.86) { setX(max); setDone(true); setTimeout(() => { setDone(false); setX(0); }, 1700); }
    else setX(0);
  };
  const ease = drag ? 'none' : `transform .55s ${SPRING}, width .55s ${SPRING}`;
  return (
    <div className="glass relative h-[54px] select-none overflow-hidden" style={{ width: W, borderRadius: 99 }}>
      <div className="absolute inset-y-[4px] left-[4px] rounded-full" style={{ width: x + K, background: done ? GREEN : ACC, opacity: 0.2 + p * 0.8, transition: drag ? 'none' : `width .55s ${SPRING}, background .4s` }} />
      <div className="absolute inset-0 grid place-items-center pl-8 font-mono text-[10.5px] uppercase tracking-[.26em]" style={{ opacity: done ? 1 : Math.max(0, 1 - p * 1.6) }}>
        {done ? <span className="blur-in flex items-center gap-2" style={{ color: INK }}>Unlocked</span> : <span className="shimmer-text">Slide to unlock</span>}
      </div>
      <div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className="absolute left-[4px] top-[4px] grid size-[46px] cursor-grab touch-none place-items-center rounded-full bg-[#fafafa] text-[#0a0a0a] shadow-[0_3px_12px_rgba(0,0,0,.35)] active:cursor-grabbing"
        style={{ transform: `translateX(${x}px)`, transition: ease }}>
        {done ? <Check size={18} strokeWidth={3} className="blur-in" /> : <ChevronRight size={19} strokeWidth={2.4} />}
      </div>
    </div>
  );
}

/* ═════════ 3 · Goo switch ═════════ */
function GooDemo() {
  const [on, setOn] = useState(false);
  return (
    <div className="flex items-center gap-4">
      <svg width="0" height="0" className="absolute"><defs>
        <filter id="goo-sw" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3.4" result="b" />
          <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter></defs></svg>
      <button role="switch" aria-checked={on} aria-label="goo switch" onClick={() => setOn(!on)}
        className="relative h-[40px] w-[78px] rounded-full" style={{ background: on ? ACC : FAINT, boxShadow: `inset 0 0 0 .5px ${LINE}`, transition: 'background .45s' }}>
        <div className="absolute inset-0" style={{ filter: 'url(#goo-sw)' }}>
          <span className="absolute top-[7px] size-[26px] rounded-full bg-[#fafafa]" style={{ left: on ? 46 : 6, transition: `left .38s ${SPRING}` }} />
          <span className="absolute top-[7px] size-[26px] rounded-full bg-[#fafafa]" style={{ left: on ? 46 : 6, transition: `left .7s ${SPRING} .05s`, transform: 'scale(.9)' }} />
        </div>
      </button>
      <div>
        <div className="text-[13px] font-medium leading-tight">Goo switch</div>
        <Mono className="opacity-40">{on ? 'on' : 'off'}</Mono>
      </div>
    </div>
  );
}

/* ═════════ 4 · Magnetic button ═════════ */
function MagneticDemo() {
  const wrap = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), lab = useRef<HTMLSpanElement>(null);
  const move = (e: React.PointerEvent) => {
    const r = wrap.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    btn.current!.style.transition = 'transform .16s linear';
    btn.current!.style.transform = `translate(${dx * 0.32}px, ${dy * 0.42}px)`;
    lab.current!.style.transform = `translate(${dx * 0.1}px, ${dy * 0.14}px)`;
  };
  const leave = () => {
    btn.current!.style.transition = 'transform .8s cubic-bezier(.34,2.2,.5,1)';
    btn.current!.style.transform = '';
    lab.current!.style.transform = '';
  };
  return (
    <div ref={wrap} onPointerMove={move} onPointerLeave={leave} className="relative grid h-[150px] w-[270px] place-items-center rounded-3xl"
      style={{ backgroundImage: 'radial-gradient(circle, color-mix(in srgb, var(--fg) 14%, transparent) 1px, transparent 1.3px)', backgroundSize: '16px 16px' }}>
      <button ref={btn} className="grid h-[52px] place-items-center rounded-full px-8 text-[13px] font-bold will-change-transform" style={{ background: ACC, color: INK, boxShadow: `0 12px 34px -12px ${ACC}` }}>
        <span ref={lab} className="block will-change-transform" style={{ transition: 'transform .16s linear' }}>Get in touch</span>
      </button>
    </div>
  );
}

/* ═════════ 5 · Copy button ═════════ */
function CopyDemo() {
  const { copy } = useStore();
  const [n, setN] = useState(-1);
  useEffect(() => {
    if (n < 0) return;
    if (n < 6) { const t = setTimeout(() => setN(n + 1), 70); return () => clearTimeout(t); }
    const t = setTimeout(() => setN(-1), 1700);
    return () => clearTimeout(t);
  }, [n]);
  const active = n >= 0;
  return (
    <Glass radius="99px" className="flex items-center gap-3 py-1.5 pl-4 pr-1.5">
      <span className="font-mono text-[11.5px] opacity-70">npx degit MrRealORG/doto-ui</span>
      <button onClick={() => { if (!active) { copy('npx degit MrRealORG/doto-ui', 'Command copied'); setN(0); } }}
        className="spring flex h-9 w-[104px] items-center justify-center gap-1.5 rounded-full text-[12px] font-semibold"
        style={{ background: active ? GREEN : 'var(--fg)', color: active ? INK : 'var(--bg)' }}>
        {active ? <Check size={14} strokeWidth={3} /> : <Copy size={13} />}
        <span className="inline-block w-[50px] text-left">{active ? 'Copied'.slice(0, n) : 'Copy'}{active && n < 6 && <span className="blink">|</span>}</span>
      </button>
    </Glass>
  );
}

/* ═════════ 6 · Delete button ═════════ */
function DeleteDemo() {
  const [ph, setPh] = useState<'idle' | 'confirm' | 'busy' | 'done'>('idle');
  useEffect(() => {
    if (ph === 'busy') { const t = setTimeout(() => setPh('done'), 1300); return () => clearTimeout(t); }
    if (ph === 'done') { const t = setTimeout(() => setPh('idle'), 1500); return () => clearTimeout(t); }
  }, [ph]);
  const w = ph === 'confirm' ? 232 : 140;
  const red = '#ff3b30';
  return (
    <div className="grid h-12 place-items-center overflow-hidden rounded-full" style={{ width: w, background: ph === 'done' ? `color-mix(in srgb, ${GREEN} 16%, transparent)` : ph === 'idle' ? 'transparent' : FAINT, boxShadow: `inset 0 0 0 1px ${ph === 'idle' ? `color-mix(in srgb, ${red} 55%, transparent)` : 'transparent'}`, transition: `width .55s ${SPRING}, background .4s, box-shadow .4s` }}>
      <div key={ph} className="blur-in flex h-full w-full items-center justify-center whitespace-nowrap">
        {ph === 'idle' && <button onClick={() => setPh('confirm')} className="flex h-full w-full items-center justify-center gap-2 text-[13px] font-semibold" style={{ color: red }}><Trash2 size={15} />Delete</button>}
        {ph === 'confirm' && (
          <div className="flex w-full items-center justify-between pl-4 pr-1.5">
            <span className="text-[12.5px] opacity-70">Sure?</span>
            <div className="flex gap-1.5">
              <button onClick={() => setPh('idle')} className="spring rounded-full px-3.5 py-2 text-[12px] font-medium" style={{ background: FAINT }}>Cancel</button>
              <button onClick={() => setPh('busy')} className="spring rounded-full px-3.5 py-2 text-[12px] font-bold text-white" style={{ background: red }}>Delete</button>
            </div>
          </div>
        )}
        {ph === 'busy' && <span className="flex items-center gap-2 text-[12.5px] opacity-80"><span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Deleting</span>}
        {ph === 'done' && <span className="flex items-center gap-2 text-[13px] font-semibold" style={{ color: GREEN }}><Check size={16} strokeWidth={3} />Deleted</span>}
      </div>
    </div>
  );
}

/* ═════════ 7 · Nav notch ═════════ */
function NotchDemo() {
  const labels = ['Home', 'Work', 'Play', 'Chat', 'Maps', 'Shop', 'Me'];
  const GAP = 32, PAD = 14;
  const ref = useRef<HTMLDivElement>(null);
  const [mx, setMx] = useState<number | null>(null);
  const [sel, setSel] = useState(0);
  const cx = (i: number) => PAD + i * GAP;
  const near = mx == null ? -1 : labels.reduce((b, _, i) => (Math.abs(cx(i) - mx) < Math.abs(cx(b) - mx) ? i : b), 0);
  return (
    <div ref={ref} className="relative h-[92px] cursor-pointer select-none" style={{ width: PAD * 2 + GAP * 6 }}
      onPointerMove={(e) => setMx(e.clientX - ref.current!.getBoundingClientRect().left)}
      onPointerLeave={() => setMx(null)} onClick={() => near >= 0 && setSel(near)}>
      {near >= 0 && (
        <span key={near} className="morph-in absolute bottom-[58px] -translate-x-1/2 whitespace-nowrap rounded-full bg-fg px-3 py-1 text-[11px] font-semibold text-bg" style={{ left: cx(near) }}>{labels[near]}</span>
      )}
      {labels.map((_, i) => {
        const d = mx == null ? 999 : mx - cx(i);
        const h = 16 + 30 * Math.exp(-(d * d) / (2 * 34 * 34));
        return <span key={i} className="absolute bottom-3 w-[5px] -translate-x-1/2 rounded-full"
          style={{ left: cx(i), height: h, background: i === sel ? ACC : i === near ? 'var(--fg)' : 'color-mix(in srgb, var(--fg) 28%, transparent)', transition: 'height .14s ease-out, background .3s' }} />;
      })}
    </div>
  );
}

/* ═════════ 8 · Timeline ═════════ */
function TimelineDemo() {
  const steps = [['Order placed', '09:14'], ['Packed', '10:02'], ['Out for delivery', '12:40'], ['Delivered', '14:05']];
  const [a, setA] = useState(1);
  useEffect(() => { const id = setInterval(() => setA((v) => (v + 1) % steps.length), 2200); return () => clearInterval(id); }, [steps.length]);
  const ROW = 54;
  return (
    <div className="relative w-[236px]" style={{ height: ROW * steps.length }}>
      <div className="absolute left-[11px] top-[12px] w-px" style={{ height: ROW * (steps.length - 1), background: LINE }} />
      <div className="absolute left-[11px] top-[12px] w-px" style={{ height: ROW * a, background: ACC, boxShadow: `0 0 8px ${ACC}`, transition: `height .7s ${SPRING}` }} />
      {steps.map(([t, time], i) => {
        const done = i < a, cur = i === a;
        return (
          <button key={t} onClick={() => setA(i)} className="absolute left-0 flex w-full items-start gap-3.5 text-left" style={{ top: i * ROW, height: ROW }}>
            <span className="relative z-10 grid size-6 shrink-0 place-items-center rounded-full" style={{ background: done || cur ? ACC : 'var(--bg)', boxShadow: done || cur ? (cur ? `0 0 0 4px color-mix(in srgb, ${ACC} 22%, transparent)` : 'none') : `inset 0 0 0 1.5px ${LINE}`, transform: cur ? 'scale(1.12)' : 'scale(1)', transition: `all .5s ${SPRING}` }}>
              {done ? <Check size={12} strokeWidth={3.2} color={INK} /> : cur ? <Package size={12} color={INK} /> : null}
            </span>
            <span className="pt-0.5" style={{ opacity: done || cur ? 1 : 0.4, transition: 'opacity .4s' }}>
              <span className="block text-[13px] font-medium leading-tight">{t}</span>
              <span className="font-mono text-[10px] tracking-[.14em] opacity-50">{time}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ═════════ 9 · Wheel picker ═════════ */
function Wheel({ count, value, onChange }: { count: number; value: number; onChange: (n: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const ITEM = 34;
  useEffect(() => { if (ref.current) ref.current.scrollTop = value * ITEM; /* eslint-disable-next-line */ }, []);
  return (
    <div ref={ref} onScroll={(e) => { const i = Math.round(e.currentTarget.scrollTop / ITEM); if (i !== value && i >= 0 && i < count) onChange(i); }}
      className="h-[102px] w-[62px] snap-y snap-mandatory overflow-y-auto py-[34px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{ maskImage: 'linear-gradient(transparent, #000 32%, #000 68%, transparent)', WebkitMaskImage: 'linear-gradient(transparent, #000 32%, #000 68%, transparent)' }}>
      {Array.from({ length: count }).map((_, i) => {
        const d = Math.abs(i - value);
        return <div key={i} className="grid h-[34px] snap-center place-items-center font-dot text-[21px] tabular-nums [scroll-snap-stop:always]"
          style={{ opacity: d === 0 ? 1 : d === 1 ? 0.38 : 0.14, transform: `scale(${d === 0 ? 1 : 0.86})`, color: d === 0 ? ACC : undefined, transition: 'opacity .2s, transform .2s' }}>{String(i).padStart(2, '0')}</div>;
      })}
    </div>
  );
}
function WheelDemo() {
  const [h, setH] = useState(7), [m, setM] = useState(42);
  return (
    <div className="flex flex-col items-center gap-3">
      <Glass radius="22px" className="relative flex items-center px-3">
        <div className="pointer-events-none absolute inset-x-2 top-1/2 h-[34px] -translate-y-1/2 rounded-xl" style={{ background: FAINT }} />
        <Wheel count={24} value={h} onChange={setH} />
        <span className="font-dot text-xl opacity-50">:</span>
        <Wheel count={60} value={m} onChange={setM} />
      </Glass>
      <Mono className="opacity-45">Alarm · {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}</Mono>
    </div>
  );
}

/* ═════════ 10 · Thermal dial ═════════ */
const T_MIN = 16, T_MAX = 30, T_SWEEP = 270;
const hueFor = (v: number) => 210 - ((v - T_MIN) / (T_MAX - T_MIN)) * 205;
const polar = (deg: number, r: number) => [50 + Math.sin((deg * Math.PI) / 180) * r, 50 - Math.cos((deg * Math.PI) / 180) * r];
const arc = (from: number, to: number, r: number) => {
  const [x0, y0] = polar(from, r), [x1, y1] = polar(to, r);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
function ThermalDemo() {
  const [t, setT] = useState(22);
  const [drag, setDrag] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const col = `hsl(${hueFor(t)} 92% 58%)`;
  const p = (t - T_MIN) / (T_MAX - T_MIN);
  const end = -135 + p * T_SWEEP;
  const [kx, ky] = polar(end, 40);

  const set = useCallback((cx: number, cy: number) => {
    const r = box.current!.getBoundingClientRect();
    const a = ((Math.atan2(cy - (r.top + r.height / 2), cx - (r.left + r.width / 2)) * 180) / Math.PI + 90 + 360) % 360;
    let deg = (a + 135) % 360;
    if (deg > T_SWEEP) deg = deg > T_SWEEP + 45 ? 0 : T_SWEEP;     // split the dead zone
    setT(Math.round((T_MIN + (deg / T_SWEEP) * (T_MAX - T_MIN)) * 2) / 2);
  }, []);
  const stop = () => setDrag(false);
  const key = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: -0.5, ArrowDown: -0.5, ArrowRight: 0.5, ArrowUp: 0.5 }[e.key];
    if (d) { e.preventDefault(); setT((v) => Math.max(T_MIN, Math.min(T_MAX, v + d))); }
  };
  const ease = drag ? 'none' : `all .4s ${SPRING}`;

  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={box} role="slider" tabIndex={0} aria-label="Target temperature" aria-valuenow={t} aria-valuemin={T_MIN} aria-valuemax={T_MAX}
        className="relative size-[152px] cursor-grab touch-none select-none outline-none active:cursor-grabbing"
        onPointerDown={(e) => { setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX, e.clientY); }}
        onPointerMove={(e) => drag && set(e.clientX, e.clientY)}
        onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onKeyDown={key}>
        <svg viewBox="0 0 100 100" className="size-full overflow-visible">
          <defs>
            <linearGradient id="therm" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor={`hsl(${hueFor(T_MIN)} 92% 58%)`} />
              <stop offset="50%" stopColor={`hsl(${hueFor((T_MIN + T_MAX) / 2)} 92% 58%)`} />
              <stop offset="100%" stopColor={`hsl(${hueFor(T_MAX)} 92% 58%)`} />
            </linearGradient>
          </defs>
          <path d={arc(-135, 135, 40)} fill="none" stroke="color-mix(in srgb, var(--fg) 11%, transparent)" strokeWidth="7" strokeLinecap="round" />
          {p > 0.01 && <path d={arc(-135, end, 40)} fill="none" stroke="url(#therm)" strokeWidth="7" strokeLinecap="round" style={{ transition: ease, filter: `drop-shadow(0 0 5px ${col})` }} />}
          {Array.from({ length: 29 }).map((_, i) => {
            const f = i / 28, a = -135 + f * T_SWEEP, on = f <= p, long = i % 7 === 0;
            const [x1, y1] = polar(a, 31), [x2, y2] = polar(a, long ? 25.5 : 28);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={long ? 1.6 : 1.1} strokeLinecap="round"
              stroke={on ? col : 'color-mix(in srgb, var(--fg) 22%, transparent)'} style={{ transition: 'stroke .25s' }} />;
          })}
          <circle cx={kx} cy={ky} r="6" fill="#fafafa" stroke={col} strokeWidth="3" style={{ transition: ease }} />
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className="font-dot text-[34px] leading-none tabular-nums" style={{ color: col, transition: 'color .3s' }}>{t.toFixed(1)}°</div>
            <Mono className="mt-1 block opacity-45 !text-[8.5px]">{t > 22 ? 'Heating' : t < 22 ? 'Cooling' : 'Holding'}</Mono>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {[-0.5, 0.5].map((d) => (
          <button key={d} aria-label={d < 0 ? 'Cooler' : 'Warmer'} onClick={() => setT((v) => Math.max(T_MIN, Math.min(T_MAX, v + d)))}
            className="grid size-9 place-items-center rounded-full transition-transform active:scale-90" style={{ background: FAINT }}>
            {d < 0 ? <Minus size={14} /> : <Plus size={14} />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ═════════ 11 · Command palette ═════════ */
function CommandDemo() {
  const { toast } = useStore();
  const CMDS = [{ i: Sparkles, l: 'Browse glyphs', k: 'G' }, { i: Zap, l: 'Toggle glyph lights', k: 'L' }, { i: Moon, l: 'Switch theme', k: 'D' }, { i: Share2, l: 'Share library', k: 'S' }, { i: Trash2, l: 'Clear cache', k: '⌫' }];
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const list = CMDS.filter((c) => c.l.toLowerCase().includes(q.toLowerCase()));
  const i = Math.min(idx, Math.max(0, list.length - 1));
  return (
    <Glass radius="22px" className="w-[272px] overflow-hidden p-0">
      <div className="flex items-center gap-2.5 px-3.5 py-3" style={{ borderBottom: `.5px solid ${LINE}` }}>
        <Search size={14} className="opacity-45" />
        <input value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }} placeholder="Type a command…" aria-label="command"
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((v) => Math.min(list.length - 1, v + 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((v) => Math.max(0, v - 1)); }
            if (e.key === 'Enter' && list[i]) toast(`Ran · ${list[i].l}`);
          }}
          className="w-full bg-transparent text-[13px] outline-none placeholder:opacity-35" />
        <kbd className="rounded-md px-1.5 py-0.5 font-mono text-[9px] opacity-45" style={{ boxShadow: `inset 0 0 0 .5px ${LINE}` }}>esc</kbd>
      </div>
      <div className="relative p-1.5">
        {list.length > 0 && <span className="absolute inset-x-1.5 top-1.5 h-[38px] rounded-xl" style={{ background: `color-mix(in srgb, ${ACC} 14%, transparent)`, transform: `translateY(${i * 38}px)`, transition: `transform .35s ${SPRING}` }} />}
        {list.map(({ i: I, l, k }, n) => (
          <button key={l} onMouseEnter={() => setIdx(n)} onClick={() => toast(`Ran · ${l}`)} className="relative flex h-[38px] w-full items-center gap-3 rounded-xl px-2.5 text-left text-[12.5px]">
            <I size={14} style={{ color: n === i ? ACC : undefined, opacity: n === i ? 1 : 0.55 }} />
            <span className="flex-1">{l}</span>
            <kbd className="font-mono text-[10px] opacity-35">{k}</kbd>
          </button>
        ))}
        {list.length === 0 && <div className="grid h-[76px] place-items-center"><Mono className="opacity-35">No results</Mono></div>}
      </div>
    </Glass>
  );
}

/* ═════════ 12 · File drop ═════════ */
interface UFile { id: number; name: string; size: string; p: number }
function UploadDemo() {
  const [files, setFiles] = useState<UFile[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const idc = useRef(0);
  useEffect(() => {
    const id = setInterval(() => setFiles((fs) => (fs.some((f) => f.p < 100) ? fs.map((f) => (f.p < 100 ? { ...f, p: Math.min(100, f.p + 5 + Math.random() * 9) } : f)) : fs)), 130);
    return () => clearInterval(id);
  }, []);
  const add = (names: { name: string; size: number }[]) =>
    setFiles((fs) => [...fs, ...names.map((n) => ({ id: ++idc.current, name: n.name, size: n.size > 1e6 ? (n.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n.size / 1e3)) + ' KB', p: 0 }))].slice(-3));
  const sample = () => add([{ name: ['glyph-pack.zip', 'icons.svg', 'theme.json', 'hero.png'][idc.current % 4], size: 1.2e6 + Math.random() * 3e6 }]);
  return (
    <div className="w-[260px]">
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(Array.from(e.dataTransfer.files).map((f) => ({ name: f.name, size: f.size }))); }}
        onClick={() => input.current?.click()} role="button" tabIndex={0}
        className="grid h-[88px] cursor-pointer place-items-center rounded-2xl text-center"
        style={{ border: `1.5px dashed ${over ? ACC : LINE}`, background: over ? `color-mix(in srgb, ${ACC} 8%, transparent)` : 'transparent', transition: 'all .3s' }}>
        <div>
          <UploadCloud size={20} className="mx-auto" style={{ color: over ? ACC : undefined, transform: over ? 'translateY(-3px) scale(1.12)' : 'none', transition: `transform .4s ${SPRING}`, opacity: over ? 1 : 0.55 }} />
          <div className="mt-1.5 text-[11.5px] opacity-60">Drop files or <span style={{ color: ACC }}>browse</span></div>
        </div>
        <input ref={input} type="file" multiple hidden onChange={(e) => { add(Array.from(e.target.files ?? []).map((f) => ({ name: f.name, size: f.size }))); e.target.value = ''; }} />
      </div>
      <div className="mt-2 space-y-1.5">
        {files.map((f) => (
          <div key={f.id} className="morph-in flex items-center gap-3 rounded-xl px-3 py-2" style={{ background: FAINT }}>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2"><span className="truncate text-[11.5px] font-medium">{f.name}</span><span className="font-mono text-[9px] opacity-40">{f.size}</span></div>
              <div className="mt-1.5 h-[2px] overflow-hidden rounded-full" style={{ background: LINE }}><div className="h-full rounded-full" style={{ width: `${f.p}%`, background: f.p >= 100 ? GREEN : ACC, transition: 'width .13s linear, background .3s' }} /></div>
            </div>
            {f.p >= 100 ? <Check size={14} style={{ color: GREEN }} /> : <span className="w-7 text-right font-mono text-[9.5px] opacity-50">{Math.round(f.p)}%</span>}
          </div>
        ))}
        {files.length === 0 && <button onClick={sample} className="spring mx-auto mt-3 block rounded-full px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[.16em]" style={{ background: FAINT }}>Add sample file</button>}
      </div>
    </div>
  );
}

/* ═════════ 13 · Date range ═════════ */
function RangeDemo() {
  const now = new Date();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const today = now.getDate();
  const [a, setA] = useState<number | null>(Math.max(1, today - 4));
  const [b, setB] = useState<number | null>(today);
  const [hov, setHov] = useState<number | null>(null);
  const end = b ?? hov;
  const lo = a != null && end != null ? Math.min(a, end) : a, hi = a != null && end != null ? Math.max(a, end) : a;
  const pick = (d: number) => { if (a == null || b != null) { setA(d); setB(null); } else setB(d); };
  const preset = (n: number) => { setA(Math.max(1, today - n + 1)); setB(today); };
  const mon = now.toLocaleString('en', { month: 'short' });
  return (
    <Glass radius="24px" className="w-[256px] p-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <Mono className="!text-[9.5px]">{lo != null && hi != null ? `${mon} ${lo} – ${hi}` : 'Pick a range'}</Mono>
        <Mono className="opacity-40 !text-[9px]">{lo != null && hi != null ? `${hi - lo + 1} days` : ''}</Mono>
      </div>
      <div className="grid grid-cols-7 text-center" onPointerLeave={() => setHov(null)}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="pb-1 font-mono text-[8.5px] opacity-30">{d}</span>)}
        {Array.from({ length: first }).map((_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: days }).map((_, i) => {
          const d = i + 1, inR = lo != null && hi != null && d >= lo && d <= hi, edge = d === lo || d === hi;
          return (
            <div key={d} className="relative h-[30px]" onPointerEnter={() => setHov(d)}>
              {inR && <span className="absolute inset-y-[2px]" style={{ left: d === lo ? '50%' : 0, right: d === hi ? '50%' : 0, background: `color-mix(in srgb, ${ACC} 16%, transparent)` }} />}
              <button onClick={() => pick(d)} className="spring relative z-10 grid size-[30px] place-items-center rounded-full font-mono text-[10.5px]"
                style={edge ? { background: ACC, color: INK, fontWeight: 700 } : { boxShadow: d === today ? `inset 0 0 0 1px ${LINE}` : undefined, opacity: inR ? 1 : 0.62 }}>{d}</button>
            </div>
          );
        })}
      </div>
      <div className="mt-2.5 flex gap-1.5">
        {[['7d', 7], ['14d', 14], ['Month', today]].map(([l, n]) => (
          <button key={l as string} onClick={() => preset(n as number)} className="spring rounded-full px-3 py-1 font-mono text-[9.5px] uppercase tracking-[.14em]" style={{ background: FAINT }}>{l}</button>
        ))}
      </div>
    </Glass>
  );
}

/* ═════════ 14 · Chart card ═════════ */
function ChartCardDemo() {
  const data = [38, 52, 44, 68, 57, 79, 62, 88, 71, 94, 83, 100];
  const M = 'JFMAMJJASOND';
  const [hov, setHov] = useState<number | null>(null);
  const i = hov ?? data.length - 1;
  return (
    <Glass radius="26px" className="w-[256px] p-4">
      <div className="flex items-start justify-between">
        <div>
          <Mono className="opacity-45">Revenue</Mono>
          <div key={i} className="morph-in mt-1 font-dot text-[28px] leading-none tabular-nums">${(data[i] * 128).toLocaleString()}</div>
        </div>
        <Mono className="rounded-full px-2 py-1" style={{ background: `color-mix(in srgb, ${ACC} 14%, transparent)`, color: ACC }}>{M[i]} · +{Math.round(data[i] / 8)}%</Mono>
      </div>
      <div className="mt-4 flex h-[84px] items-end gap-[5px]" onPointerLeave={() => setHov(null)}>
        {data.map((v, n) => (
          <div key={n} className="grow-y flex-1 cursor-pointer" style={{ height: `${v}%`, animationDelay: `${n * 45}ms` }} onPointerEnter={() => setHov(n)}>
            <span className="block size-full rounded-full" style={{ background: n === i ? ACC : 'color-mix(in srgb, var(--fg) 18%, transparent)', boxShadow: n === i ? `0 0 12px ${ACC}88` : 'none', transition: 'background .25s, box-shadow .25s' }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between">{M.split('').map((m, n) => <Mono key={n} className={`!text-[8px] ${n === i ? '' : 'opacity-30'}`} style={n === i ? { color: ACC } : undefined}>{m}</Mono>)}</div>
    </Glass>
  );
}

/* ═════════ 15 · Badges ═════════ */
function BadgeDemo() {
  const [tags, setTags] = useState(['Design', 'Glyph', 'Beta']);
  const [gone, setGone] = useState<string[]>([]);
  const rm = (t: string) => { setGone((g) => [...g, t]); setTimeout(() => setTags((s) => s.filter((x) => x !== t)), 340); };
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[.16em]" style={{ background: `color-mix(in srgb, ${ACC} 14%, transparent)`, color: ACC }}>
          <span className="relative flex size-1.5"><span className="absolute inset-0 animate-ping rounded-full" style={{ background: ACC }} /><span className="size-1.5 rounded-full" style={{ background: ACC }} /></span>Live
        </span>
        <span className="flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[.16em]" style={{ background: `color-mix(in srgb, ${GREEN} 14%, transparent)`, color: GREEN }}><span className="size-1.5 rounded-full" style={{ background: GREEN }} />Stable</span>
        <span className="rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[.16em] opacity-55" style={{ background: FAINT }}>v1.0</span>
      </div>
      <div className="flex min-h-[30px] items-center">
        {tags.map((t) => {
          const g = gone.includes(t);
          return (
            <span key={t} className="flex items-center overflow-hidden whitespace-nowrap rounded-full text-[11.5px]" style={{ background: FAINT, maxWidth: g ? 0 : 120, opacity: g ? 0 : 1, marginRight: g ? 0 : 6, paddingLeft: g ? 0 : 11, transform: g ? 'scale(.7)' : 'none', transition: `all .34s ${SPRING}` }}>
              {t}
              <button onClick={() => rm(t)} aria-label={`remove ${t}`} className="spring grid size-6 place-items-center opacity-50 hover:opacity-100"><X size={11} /></button>
            </span>
          );
        })}
        {tags.length === 0 && <button onClick={() => { setTags(['Design', 'Glyph', 'Beta']); setGone([]); }} className="spring rounded-full px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[.16em]" style={{ background: FAINT }}>Reset</button>}
      </div>
      <div className="flex items-center gap-4">
        <div className="relative">
          <span className="grid size-10 place-items-center rounded-full font-mono text-[11px]" style={{ background: 'color-mix(in srgb, var(--fg) 14%, transparent)' }}>AK</span>
          <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full" style={{ background: GREEN, boxShadow: '0 0 0 2px var(--panel)' }} />
        </div>
        <div className="relative grid size-10 place-items-center rounded-full" style={{ background: FAINT }}>
          <Bell size={16} />
          <span className="absolute -right-1 -top-1 grid size-[18px] place-items-center rounded-full font-mono text-[9px] font-bold" style={{ background: ACC, color: INK, boxShadow: '0 0 0 2px var(--panel)' }}>7</span>
        </div>
      </div>
    </div>
  );
}

/* ═════════ 16 · Notification stack ═════════ */
function StackDemo() {
  const [open, setOpen] = useState(false);
  const items = [
    { i: MessageCircle, t: 'Jon · Glyph Chat', s: 'Flip the phone to answer', w: 'now' },
    { i: Package, t: 'Order shipped', s: 'Arrives tomorrow by 2 PM', w: '2m' },
    { i: Bell, t: 'Reminder', s: 'Ship the glyph pack', w: '9m' },
  ];
  const H = 56, G = 8;
  return (
    <button onClick={() => setOpen(!open)} className="relative block w-[262px] text-left" aria-label="notification stack" style={{ height: open ? H * 3 + G * 2 : H + 22, transition: `height .6s ${SPRING}` }}>
      {items.map(({ i: I, t, s, w }, n) => (
        <div key={t} className="glass absolute inset-x-0 top-0 flex items-center gap-3 px-3" style={{ height: H, borderRadius: 20, backgroundColor: 'var(--panel)', zIndex: 3 - n, transform: `translateY(${open ? n * (H + G) : n * 10}px) scale(${open ? 1 : 1 - n * 0.055})`, opacity: open ? 1 : 1 - n * 0.2, transformOrigin: 'top center', transition: `transform .6s ${SPRING}, opacity .4s` }}>
          <span className="grid size-9 shrink-0 place-items-center rounded-[12px]" style={{ background: `color-mix(in srgb, ${ACC} 15%, transparent)` }}><I size={15} style={{ color: ACC }} /></span>
          <span className="min-w-0 flex-1"><span className="block truncate text-[12.5px] font-semibold leading-tight">{t}</span><span className="block truncate text-[11px] opacity-50">{s}</span></span>
          <Mono className="opacity-30 !text-[8px]">{w}</Mono>
        </div>
      ))}
    </button>
  );
}

export const KIT_NODES_2: Record<string, ComponentType> = {
  island: IslandDemo, slide: SlideDemo, goo: GooDemo, magnetic: MagneticDemo, copy: CopyDemo,
  delete: DeleteDemo, notch: NotchDemo, timeline: TimelineDemo, wheel: WheelDemo, thermal: ThermalDemo,
  command: CommandDemo, upload: UploadDemo, range: RangeDemo, chartcard: ChartCardDemo,
  badge: BadgeDemo, stack: StackDemo,
};
