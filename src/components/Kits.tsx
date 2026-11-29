import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import {
  ArrowUpRight, Search, Bell, MessageCircle, Zap, ChevronDown, ChevronLeft, ChevronRight, Check,
  MoreHorizontal, Copy, Share2, Trash2, VolumeX, Volume1, Volume2, Plus, Minus, Wifi, Bluetooth, Moon,
  Sun, House, Compass, User, Sparkles, Send, ArrowLeftRight, ShoppingBag, Star, Plane,
  Mic, Camera, Delete, Grip,
} from 'lucide-react';
import { useStore } from '../store';
import { Glass, Hairline, Mono } from './Glass';
import { KIT_NODES_2 } from './Kits2';
import { KIT_COMPONENTS } from '../kit/registry';

const ACC = 'var(--accent)';
const INK = '#0a0a0a';
const GREEN = '#00d46a';
const FAINT = 'color-mix(in srgb, var(--fg) 8%, transparent)';
const LINE = 'color-mix(in srgb, var(--fg) 14%, transparent)';
const SPRING = 'cubic-bezier(.34,1.4,.5,1)';

/* ════════════════════════ CONTROLS ════════════════════════ */

/* 1 — Liquid Switch */
function Sw({ v, set, label }: { v: boolean; set: (b: boolean) => void; label: string }) {
  return (
    <div className="flex items-center gap-3.5">
      <button role="switch" aria-checked={v} aria-label={label} onClick={() => set(!v)}
        className="relative h-[34px] w-[58px] shrink-0 rounded-full"
        style={{ background: v ? ACC : 'color-mix(in srgb, var(--fg) 13%, transparent)', boxShadow: v ? `0 6px 20px -8px ${ACC}` : `inset 0 0 0 .5px ${LINE}`, transition: 'background .4s ease, box-shadow .4s ease' }}>
        <span className="absolute top-[3px] grid size-[28px] place-items-center rounded-full bg-[#fafafa] shadow-[0_2px_8px_rgba(0,0,0,.3)]"
          style={{ left: v ? 27 : 3, transition: `left .42s ${SPRING}` }}>
          <span className="block rounded-full" style={{ width: v ? 10 : 5, height: v ? 10 : 5, background: v ? INK : 'color-mix(in srgb, var(--fg) 45%, transparent)', transition: `width .42s ${SPRING}, height .42s ${SPRING}, background .3s` }} />
        </span>
      </button>
      <div>
        <div className="text-[13px] font-medium leading-tight">{label}</div>
        <Mono className={v ? '' : 'opacity-40'}>{v ? 'active' : 'off'}</Mono>
      </div>
    </div>
  );
}
function LiquidSwitchDemo() {
  const [on, setOn] = useState(true);
  const [air, setAir] = useState(false);
  return (
    <div className="flex flex-col gap-3.5">
      <Sw v={on} set={setOn} label="Glyph Interface" />
      <Sw v={air} set={setAir} label="Air Gestures" />
    </div>
  );
}

/* 2 — Liquid Segmented */
function SegmentedDemo() {
  const SEGS = ['Day', 'Week', 'Month'];
  const [i, setI] = useState(1);
  return (
    <Glass radius="99px" className="flex w-[236px] p-[3px]">
      <div className="relative flex w-full">
        <span aria-hidden className="glass-pill morph-spring absolute top-0 h-full rounded-full"
          style={{ width: `${100 / 3}%`, transform: `translateX(${i * 100}%)` }} />
        {SEGS.map((s, n) => (
          <button key={s} onClick={() => setI(n)}
            className={`spring relative z-10 flex-1 rounded-full py-2 text-[12px] font-semibold tracking-wide ${n === i ? 'text-[#0a0a0a]' : 'text-fg/55'}`}>
            {s}
          </button>
        ))}
      </div>
    </Glass>
  );
}

/* 3 — Haptic Slider */
const TICKS = 21;
function SliderDemo() {
  const [v, setV] = useState(64);
  const [drag, setDrag] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  const PAD = 11;                                   // half the thumb — keeps it inside the rail
  const set = useCallback((cx: number) => {
    const r = rail.current!.getBoundingClientRect();
    const span = r.width - PAD * 2;
    setV(Math.round(Math.max(0, Math.min(1, (cx - r.left - PAD) / span)) * 100));
  }, []);
  const grab = (e: React.PointerEvent) => { setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX); };
  const key = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (d) { e.preventDefault(); setV((x) => Math.max(0, Math.min(100, x + d * (e.shiftKey ? 10 : 1)))); }
  };
  return (
    <div className="w-[236px]">
      <div className="mb-2.5 flex items-baseline justify-between">
        <Mono className="opacity-45">Intensity</Mono>
        <span className="font-dot text-lg leading-none tabular-nums" style={{ color: ACC }}>{v}<span className="text-[11px] opacity-60">%</span></span>
      </div>
      <div ref={rail} role="slider" tabIndex={0} aria-label="Intensity" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}
        className="relative h-9 cursor-pointer touch-none outline-none"
        onPointerDown={grab} onPointerMove={(e) => drag && set(e.clientX)}
        onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)} onKeyDown={key}>
        {/* ticks sit on the same travel span as the thumb centre */}
        <div className="absolute top-1/2 -translate-y-1/2" style={{ left: PAD, right: PAD }}>
          <div className="relative h-[9px]">
            {Array.from({ length: TICKS }).map((_, i) => {
              const on = (i / (TICKS - 1)) * 100 <= v;
              return <span key={i} className="absolute top-1/2 w-px -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ left: `${(i / (TICKS - 1)) * 100}%`, height: i % 5 === 0 ? 9 : 5, background: on ? ACC : 'color-mix(in srgb, var(--fg) 20%, transparent)', transition: 'background .2s' }} />;
            })}
          </div>
        </div>
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full"
          style={{ left: PAD, width: `calc((100% - ${PAD * 2}px) * ${v / 100})`, background: ACC, transition: drag ? 'none' : `width .3s ${SPRING}` }} />
        <div className="pointer-events-none absolute top-1/2 size-[22px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-[#0a0a0a]"
          style={{ left: `calc(${PAD}px + (100% - ${PAD * 2}px) * ${v / 100})`, borderColor: ACC, transform: `translate(-50%,-50%) scale(${drag ? 1.15 : 1})`,
            boxShadow: `0 0 0 ${drag ? 7 : 5}px color-mix(in srgb, ${ACC} 18%, transparent), 0 4px 14px -4px ${ACC}`,
            transition: drag ? 'transform .18s ease, box-shadow .18s ease' : `left .3s ${SPRING}, transform .3s ${SPRING}, box-shadow .3s` }} />
      </div>
    </div>
  );
}

/* 4 — Rotary Dial */
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const pt = (a: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
function DialDemo() {
  const [v, setV] = useState(38);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const set = useCallback((cx: number, cy: number) => {
    const r = box.current!.getBoundingClientRect();
    const a = ((Math.atan2(cy - (r.top + r.height / 2), cx - (r.left + r.width / 2)) * 180) / Math.PI + 90 + 360) % 360;
    let pos = (a + 135) % 360; // 0 = start of sweep (bottom-left)
    if (pos > 270) pos = pos > 315 ? 0 : 270;
    setV(Math.round((pos / 270) * 100));
  }, []);
  const end = -135 + (v / 100) * 270;
  const kx = 50 + Math.sin((end * Math.PI) / 180) * 44, ky = 50 - Math.cos((end * Math.PI) / 180) * 44;
  return (
    <div ref={box} role="slider" tabIndex={0} aria-label="Level" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}
      className="relative size-[136px] cursor-grab touch-none select-none outline-none active:cursor-grabbing"
      onKeyDown={(e) => { const d = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2 }[e.key]; if (d) { e.preventDefault(); setV((x) => Math.max(0, Math.min(100, x + d))); } }}
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX, e.clientY); }}
      onPointerMove={(e) => drag.current && set(e.clientX, e.clientY)}
      onPointerUp={() => (drag.current = false)} onPointerCancel={() => (drag.current = false)}>
      <svg viewBox="0 0 100 100" className="size-full overflow-visible">
        <path d={arcPath(50, 50, 44, -135, 135)} fill="none" stroke="color-mix(in srgb, var(--fg) 12%, transparent)" strokeWidth="3" strokeLinecap="round" />
        {v > 0 && <path d={arcPath(50, 50, 44, -135, end)} fill="none" stroke={ACC} strokeWidth="3" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 4px ${ACC})` }} />}
        {Array.from({ length: 28 }).map((_, i) => {
          const f = i / 27, a = ((-135 + f * 270) * Math.PI) / 180, on = f * 100 <= v, long = i % 9 === 0;
          return <line key={i} x1={50 + Math.sin(a) * 36} y1={50 - Math.cos(a) * 36} x2={50 + Math.sin(a) * (long ? 30.5 : 33)} y2={50 - Math.cos(a) * (long ? 30.5 : 33)}
            stroke={on ? ACC : 'color-mix(in srgb, var(--fg) 22%, transparent)'} strokeWidth={long ? 1.6 : 1.2} strokeLinecap="round" />;
        })}
        <circle cx={kx} cy={ky} r="4.6" fill="#fafafa" stroke={ACC} strokeWidth="2.2" />
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="font-dot text-[30px] leading-none tabular-nums">{v}</div>
          <Mono className="mt-1 block opacity-40 !text-[8px]">level</Mono>
        </div>
      </div>
    </div>
  );
}

/* 5 — Analog Joystick */
function JoystickDemo() {
  const knob = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const [xy, setXy] = useState({ x: 0, y: 0 });
  const move = useCallback((cx: number, cy: number) => {
    const r = box.current!.getBoundingClientRect();
    const half = r.width / 2;
    let dx = (cx - r.left - half) / half, dy = (cy - r.top - half) / half;
    const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    knob.current!.style.transform = `translate(${dx * 30}px, ${dy * 30}px)`;
    setXy({ x: Math.round(dx * 100), y: Math.round(-dy * 100) });
  }, []);
  const release = () => {
    if (!active.current) return;
    active.current = false;
    knob.current!.style.transition = 'transform .65s cubic-bezier(.34,1.9,.5,1)';
    knob.current!.style.transform = 'translate(0px, 0px)';
    setXy({ x: 0, y: 0 });
  };
  return (
    <div className="flex items-center gap-5">
      <div ref={box} className="glass relative grid size-[124px] touch-none select-none place-items-center" style={{ borderRadius: '50%' }}
        onPointerDown={(e) => { active.current = true; e.currentTarget.setPointerCapture(e.pointerId); knob.current!.style.transition = 'transform .05s linear'; move(e.clientX, e.clientY); }}
        onPointerMove={(e) => active.current && move(e.clientX, e.clientY)}
        onPointerUp={release} onPointerCancel={release}>
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} className="absolute left-1/2 top-1/2 size-[3px] rounded-full"
            style={{ background: 'color-mix(in srgb, var(--fg) 22%, transparent)', transform: `translate(-50%,-50%) rotate(${i * 15}deg) translateY(-50px)` }} />
        ))}
        <span className="absolute size-[58px] rounded-full" style={{ boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--fg) 14%, transparent)' }} />
        <div ref={knob} className="grid size-[48px] place-items-center rounded-full will-change-transform"
          style={{ background: `radial-gradient(circle at 32% 28%, #fff6, transparent 55%), ${ACC}`, boxShadow: `0 8px 24px -6px ${ACC}, inset 0 1px 0 #fff8` }}>
          <Grip size={17} className="text-[#0a0a0a]" />
        </div>
      </div>
      <div className="font-mono text-[10px] leading-relaxed tabular-nums">
        <div className="opacity-45">AXIS</div>
        <div style={{ color: ACC }}>X {String(xy.x).padStart(4, '\u2007')}</div>
        <div className="opacity-70">Y {String(xy.y).padStart(4, '\u2007')}</div>
      </div>
    </div>
  );
}

/* 6 — Filter Chips */
function ChipDemo() {
  const TAGS = ['Glyph', 'OLED', 'Dark Mode', 'Haptics', 'Mono', '60Hz'];
  const [on, setOn] = useState(['Glyph', 'Mono']);
  return (
    <div className="flex max-w-[248px] flex-wrap justify-center gap-2">
      {TAGS.map((t) => {
        const a = on.includes(t);
        return (
          <button key={t} onClick={() => setOn((s) => (a ? s.filter((x) => x !== t) : [...s, t]))}
            className={`glass spring flex items-center gap-1.5 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[.16em] ${a ? '' : 'opacity-55'}`}
            style={{ borderRadius: 99, background: a ? `color-mix(in srgb, ${ACC} 14%, transparent)` : undefined, color: a ? ACC : undefined, boxShadow: a ? `inset 0 0 0 .5px ${ACC}66` : undefined }}>
            {a && <Check size={11} strokeWidth={3} />} {t}
          </button>
        );
      })}
    </div>
  );
}

/* 7 — Value Stepper */
function StepperDemo() {
  const [v, setV] = useState(2);
  return (
    <Glass radius="99px" className="flex items-center gap-1 p-[4px]">
      <button aria-label="decrease" onClick={() => setV(Math.max(0, v - 1))} disabled={!v}
        className="spring grid size-9 place-items-center rounded-full active:bg-white/10 disabled:opacity-25"><Minus size={15} /></button>
      <div className="relative h-9 w-[52px] overflow-hidden">
        {[v - 1, v, v + 1].map((n, i) => (
          <span key={n} className="absolute inset-0 grid place-items-center font-dot text-[19px] tabular-nums spring"
            style={{ transform: `translateY(${(i - 1) * 100}%)`, opacity: i === 1 ? 1 : 0 }}>{n}</span>
        ))}
      </div>
      <button aria-label="increase" onClick={() => setV(Math.min(9, v + 1))} disabled={v === 9}
        className="spring grid size-9 place-items-center rounded-full text-[#0a0a0a] disabled:opacity-25"
        style={{ background: ACC }}><Plus size={15} strokeWidth={2.6} /></button>
    </Glass>
  );
}

/* 8 — Liquid Rating */
function RatingDemo() {
  const [v, setV] = useState(4);
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} aria-label={`${n} stars`} onClick={() => setV(n)} className="spring grid size-8 place-items-center rounded-full active:scale-75">
            <span className="block rounded-full spring"
              style={{
                width: n <= v ? 15 : 11, height: n <= v ? 15 : 11,
                background: n <= v ? ACC : 'transparent',
                boxShadow: n <= v ? `0 0 14px ${ACC}aa, inset 0 0 0 .5px #fff5` : `inset 0 0 0 1.5px color-mix(in srgb, var(--fg) 22%, transparent)`,
                transitionDelay: `${n <= v ? n * 35 : 0}ms`,
              }} />
          </button>
        ))}
      </div>
      <span className="font-dot text-base">{v}.0</span>
    </div>
  );
}

/* 9 — Volume Rail */
function VolumeDemo() {
  const [v, setV] = useState(55);
  const Icon = v === 0 ? VolumeX : v < 50 ? Volume1 : Volume2;
  return (
    <Glass radius="99px" className="flex w-[240px] items-center gap-3 px-3.5 py-2.5">
      <button aria-label="mute" onClick={() => setV(v === 0 ? 55 : 0)} className="spring shrink-0 active:scale-90">
        <Icon size={18} className={v === 0 ? 'opacity-35' : ''} />
      </button>
      <div className="relative h-6 flex-1">
        <div className="absolute top-1/2 h-[3px] w-full -translate-y-1/2 rounded-full" style={{ background: 'color-mix(in srgb, var(--fg) 14%, transparent)' }} />
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full" style={{ width: `${v}%`, background: ACC, transition: 'width .1s linear' }} />
        <div className="spring pointer-events-none absolute top-1/2 size-[17px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-[#0a0a0a]"
          style={{ left: `${v}%`, borderColor: ACC }} />
        <input aria-label="volume" type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} className="absolute inset-0 w-full cursor-pointer opacity-0" />
      </div>
      <span className="w-7 text-right font-mono text-[11px] opacity-55">{v}</span>
    </Glass>
  );
}

/* ════════════════════════ INPUTS ════════════════════════ */

/* 10 — Glass Search */
function SearchDemo() {
  const [q, setQ] = useState('');
  return (
    <Glass radius="99px" lens className="flex w-[252px] items-center gap-2.5 px-4 py-2.5 focus-within:shadow-[0_0_0_.5px_var(--accent),0_10px_30px_-14px_var(--accent)]">
      <Search size={15} className="shrink-0 text-fg/45" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search glyphs"
        className="w-full bg-transparent text-[13px] outline-none placeholder:text-fg/35" />
      {q ? (
        <button onClick={() => setQ('')} aria-label="clear" className="spring grid size-4 shrink-0 place-items-center rounded-full text-[9px] text-fg/60 hover:text-fg">✕</button>
      ) : (
        <kbd className="shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[9px] opacity-45" style={{ borderColor: 'color-mix(in srgb, var(--fg) 18%, transparent)' }}>⌘K</kbd>
      )}
    </Glass>
  );
}

/* 11 — Dot OTP */
function OtpDemo() {
  const [pin, setPin] = useState('');
  const refs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];
  return (
    <div className="flex gap-2.5">
      {[0, 1, 2, 3].map((i) => {
        const filled = !!pin[i];
        const focusIdx = Math.min(pin.length, 3);
        return (
          <div key={i} className="glass relative grid size-[50px] place-items-center overflow-hidden"
            style={{ borderRadius: 16, boxShadow: i === focusIdx ? `0 0 0 .5px ${ACC}, 0 8px 24px -14px ${ACC}` : undefined }}>
            <span className="spring rounded-full"
              style={{ width: filled ? 13 : 6, height: filled ? 13 : 6, background: filled ? ACC : 'color-mix(in srgb, var(--fg) 25%, transparent)' }} />
            <input ref={refs[i]} aria-label={`digit ${i + 1}`} inputMode="numeric" maxLength={1} value={pin[i] ?? ''}
              onChange={(e) => {
                const d = e.target.value.replace(/\D/g, '');
                setPin((p) => (p.slice(0, i) + d + p.slice(i + 1)).slice(0, 4));
                if (d && i < 3) refs[i + 1].current?.focus();
              }}
              onKeyDown={(e) => { if (e.key === 'Backspace' && !pin[i] && i > 0) refs[i - 1].current?.focus(); }}
              className="absolute inset-0 cursor-pointer opacity-0" />
          </div>
        );
      })}
    </div>
  );
}

/* 12 — Prompt Composer */
function ComposerDemo() {
  const [v, setV] = useState('');
  const { toast } = useStore();
  return (
    <Glass radius="22px" className="w-[264px] p-3">
      <textarea rows={2} value={v} onChange={(e) => setV(e.target.value)}
        placeholder="Describe a glyph pattern…"
        className="w-full resize-none bg-transparent text-[13px] leading-relaxed outline-none placeholder:text-fg/35" />
      <div className="flex items-center justify-between pt-1.5">
        <div className="flex items-center gap-1">
          {[Mic, Camera, Sparkles].map((I, i) => (
            <button key={i} aria-label="attach" className="spring grid size-7 place-items-center rounded-full text-fg/45 hover:text-fg"><I size={13} /></button>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[9px] opacity-35">{v.length}/140</span>
          <button onClick={() => { if (v) { toast('Pattern queued'); setV(''); } }} disabled={!v}
            className="spring grid size-8 place-items-center rounded-full text-[#0a0a0a] disabled:opacity-25"
            style={{ background: ACC }}><Send size={13} /></button>
        </div>
      </div>
    </Glass>
  );
}

/* 13 — Floating Field */
function InputDemo() {
  const [v, setV] = useState('');
  const float = v.length > 0;
  return (
    <div className="relative w-[248px] pt-3">
      <div className="relative">
        <input value={v} onChange={(e) => setV(e.target.value)} placeholder=" "
          className="peer w-full bg-transparent pb-2.5 pt-5 text-[14px] outline-none" />
        <span className="pointer-events-none absolute left-0 spring text-[14px] text-fg/40"
          style={{ top: float ? -12 : 19, fontSize: float ? 10 : 14, letterSpacing: float ? '.24em' : 0, color: float ? ACC : undefined }}>
          {float ? 'DISPLAY NAME' : 'Display name'}
        </span>
        <span className="absolute bottom-0 h-px w-full" style={{ background: 'color-mix(in srgb, var(--fg) 16%, transparent)' }} />
        <span className="absolute bottom-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 peer-focus:scale-x-100"
          style={{ background: ACC, transform: `scaleX(${float ? 1 : 0})` }} />
      </div>
    </div>
  );
}

/* 14 — iOS Keypad */
function KeypadDemo() {
  const [pin, setPin] = useState('');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="spring rounded-full"
            style={{ width: i < pin.length ? 10 : 7, height: i < pin.length ? 10 : 7, background: i < pin.length ? ACC : 'color-mix(in srgb, var(--fg) 22%, transparent)' }} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {keys.map((k, i) => (
          <button key={i} disabled={!k} aria-label={k || 'empty'}
            onClick={() => setPin((p) => (k === 'del' ? p.slice(0, -1) : p.length < 5 ? p + k : p))}
            className="glass spring grid size-[42px] place-items-center text-[15px] font-medium disabled:opacity-0 active:bg-white/15"
            style={{ borderRadius: 14 }}>
            {k === 'del' ? <Delete size={15} /> : k}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════ CARDS ════════════════════════ */

/* 15 — Balance Card */
const SERIES: Record<string, number[]> = {
  '1W': [40, 42, 39, 44, 47, 45, 52],
  '1M': [12, 18, 15, 24, 22, 31, 28, 39, 45, 41, 52, 60],
  '1Y': [8, 10, 14, 12, 18, 25, 22, 30, 36, 34, 44, 60],
};
function BalanceDemo() {
  const [range, setRange] = useState('1M');
  const [hov, setHov] = useState<number | null>(null);
  const pts = SERIES[range];
  const max = Math.max(...pts), min = Math.min(...pts);
  const y = (p: number) => 44 - ((p - min) / (max - min || 1)) * 38 - 3;
  const x = (i: number) => (i / (pts.length - 1)) * 120;
  const i = hov ?? pts.length - 1;
  const val = pts[i] * 80.33;
  const delta = { '1W': 4.2, '1M': 24.8, '1Y': 61.3 }[range] ?? 0;
  return (
    <Glass radius="26px" lens dots className="w-[262px] p-4">
      <div className="flex items-start justify-between">
        <div>
          <Mono className="opacity-45">{hov == null ? 'Total balance' : `Point ${i + 1} of ${pts.length}`}</Mono>
          <div key={`${range}-${i}`} className="tick mt-1.5 font-dot text-[30px] leading-none tabular-nums">
            {Math.floor(val).toLocaleString()}<span className="text-base opacity-50">.{String(Math.round((val % 1) * 100)).padStart(2, '0')}</span>
          </div>
        </div>
        <span className="grid size-9 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${ACC} 16%, transparent)`, color: ACC }}>
          <ArrowUpRight size={15} style={{ transform: delta < 0 ? 'rotate(90deg)' : undefined, transition: `transform .5s ${SPRING}` }} />
        </span>
      </div>
      {/* hover / touch anywhere on the chart to read a point */}
      <svg key={range} viewBox="0 0 120 44" className="mt-3.5 w-full cursor-crosshair overflow-visible touch-none"
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHov(Math.round(((e.clientX - r.left) / r.width) * (pts.length - 1))); }}
        onPointerLeave={() => setHov(null)}>
        <defs><linearGradient id="bal" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={ACC} stopOpacity=".28" /><stop offset="100%" stopColor={ACC} stopOpacity="0" /></linearGradient></defs>
        <polygon fill="url(#bal)" points={`0,44 ${pts.map((p, k) => `${x(k)},${y(p)}`).join(' ')} 120,44`} className="blur-in" />
        <polyline fill="none" stroke={ACC} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" points={pts.map((p, k) => `${x(k)},${y(p)}`).join(' ')}
          style={{ strokeDasharray: 300, strokeDashoffset: 300, animation: 'k-draw-line 1.1s cubic-bezier(.65,.02,.23,1) forwards' }} />
        {hov != null && <line x1={x(i)} x2={x(i)} y1="0" y2="44" stroke="color-mix(in srgb, var(--fg) 25%, transparent)" strokeWidth=".6" strokeDasharray="1.5 1.5" />}
        <circle cx={x(i)} cy={y(pts[i])} r={hov == null ? 3 : 3.8} fill={ACC} style={{ transition: 'cx .18s ease, cy .18s ease, r .2s' }} />
        <circle cx={x(i)} cy={y(pts[i])} r="7" fill={ACC} opacity=".18"><animate attributeName="r" values="5;9;5" dur="1.8s" repeatCount="indefinite" /></circle>
      </svg>
      <div className="mt-2 flex items-center justify-between">
        <div className="flex gap-1">
          {Object.keys(SERIES).map((k) => (
            <button key={k} onClick={() => { setRange(k); setHov(null); }} className="rounded-full px-2.5 py-1 font-mono text-[9px]"
              style={{ background: range === k ? 'var(--fg)' : 'transparent', color: range === k ? 'var(--bg)' : 'var(--muted)' }}>{k}</button>
          ))}
        </div>
        <span className="font-mono text-[10px] tabular-nums" style={{ color: delta >= 0 ? ACC : 'var(--muted)' }}>{delta >= 0 ? '+' : ''}{delta.toFixed(1)}%</span>
      </div>
    </Glass>
  );
}

/* 16 — Task Card */
function TaskDemo() {
  const [done, setDone] = useState(false);
  return (
    <Glass radius="22px" className="w-[258px] p-3.5">
      <div className="flex items-start gap-3">
        <button aria-label="toggle task" onClick={() => setDone(!done)}
          className="spring grid size-[22px] shrink-0 place-items-center rounded-full"
          style={{ background: done ? ACC : 'transparent', boxShadow: done ? 'none' : `inset 0 0 0 1.5px color-mix(in srgb, var(--fg) 28%, transparent)` }}>
          <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round">
            <path d="M3 8.5 L6.5 12 L13 4" style={{ strokeDasharray: 16, strokeDashoffset: done ? 0 : 16, transition: 'stroke-dashoffset .38s cubic-bezier(.65,.02,.23,1)' }} />
          </svg>
        </button>
        <div className="min-w-0 flex-1">
          <div className={`text-[13.5px] font-medium spring ${done ? 'opacity-40 line-through' : ''}`}>Ship the glyph pack</div>
          <div className="mt-1 flex items-center gap-2">
            <Mono className="opacity-35">Today · 4:00 PM</Mono>
            <span className="flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[8px]" style={{ background: `color-mix(in srgb, ${ACC} 14%, transparent)`, color: ACC }}>P1</span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1.5">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full" style={{ background: 'color-mix(in srgb, var(--fg) 12%, transparent)' }}>
          <div className="h-full rounded-full" style={{ width: done ? '100%' : '62%', background: ACC, transition: 'width .6s cubic-bezier(.16,1,.3,1)' }} />
        </div>
        <span className="font-mono text-[9px] opacity-40">{done ? '100' : '62'}%</span>
      </div>
    </Glass>
  );
}

/* 17 — Weather Card */
const SKY = [
  { k: 'Sunny', t: [18, 19, 21, 24, 26, 27, 25, 22], feel: 'feels 26°' },
  { k: 'Cloudy', t: [15, 15, 16, 18, 19, 19, 18, 16], feel: 'feels 17°' },
  { k: 'Rain', t: [12, 12, 13, 14, 14, 13, 12, 11], feel: 'feels 10°' },
];
function WeatherCardDemo() {
  const [sky, setSky] = useState(0);
  const [hour, setHour] = useState(3);
  const [night, setNight] = useState(false);
  const cur = SKY[sky];
  const temp = cur.t[hour] - (night ? 4 : 0);
  return (
    <Glass radius="26px" lens className="w-[262px] p-4" style={{ background: night ? 'color-mix(in srgb, var(--surface) 70%, #0a1030)' : undefined, transition: 'background .6s' }}>
      <div className="flex items-start justify-between">
        <div>
          <Mono className="opacity-45">London · {hour === 3 ? 'now' : `${(hour * 3 + 9) % 24}:00`}</Mono>
          <div key={temp} className="tick mt-1 font-dot text-[40px] leading-none tabular-nums">{temp}°</div>
        </div>
        <button onClick={() => setNight(!night)} aria-label={night ? 'Switch to day' : 'Switch to night'} className="relative mt-1 grid size-12 place-items-center">
          <Sun size={44} strokeWidth={1.2} className="spin-slow absolute" style={{ color: ACC, opacity: night ? 0 : 1, transform: `scale(${night ? 0.4 : 1}) rotate(${night ? 90 : 0}deg)`, transition: `opacity .4s, transform .6s ${SPRING}` }} />
          <Moon size={36} strokeWidth={1.3} className="absolute" style={{ opacity: night ? 1 : 0, transform: `scale(${night ? 1 : 0.4}) rotate(${night ? 0 : -90}deg)`, transition: `opacity .4s, transform .6s ${SPRING}` }} />
          <span className="absolute -bottom-1 -right-1.5 rounded-full p-[3px]" style={{ background: 'color-mix(in srgb, var(--fg) 12%, transparent)', opacity: sky > 0 ? 1 : 0, transform: `scale(${sky > 0 ? 1 : 0.5})`, transition: `all .4s ${SPRING}` }}><CloudGlyph /></span>
          {sky === 2 && [0, 1, 2].map((d) => <span key={d} className="absolute bottom-0 w-px rounded-full" style={{ left: 14 + d * 9, height: 7, background: '#5ec4e6', animation: `k-rain 1s ${d * 0.28}s linear infinite` }} />)}
        </button>
      </div>
      <div className="mt-1 flex items-center gap-2">
        {SKY.map((s, i) => (
          <button key={s.k} onClick={() => setSky(i)} className="rounded-full px-2 py-0.5 text-[10.5px]"
            style={{ background: sky === i ? 'color-mix(in srgb, var(--fg) 12%, transparent)' : 'transparent', opacity: sky === i ? 1 : 0.5 }}>{s.k}</button>
        ))}
        <span className="ml-auto text-[10.5px] opacity-45">{cur.feel}</span>
      </div>
      <Hairline className="my-3" />
      <div className="flex justify-between">
        {cur.t.map((t, i) => {
          const on = i === hour;
          return (
            <button key={i} onClick={() => setHour(i)} className="flex flex-col items-center gap-1.5 px-0.5" aria-label={`${(i * 3 + 9) % 24}:00, ${t} degrees`}>
              <Mono className="!text-[8px]" style={{ opacity: on ? 0.8 : 0.3 }}>{(i * 3 + 9) % 24}h</Mono>
              <span className="rounded-full" style={{ width: on ? 7 : 4, height: on ? 7 : 4, background: on ? ACC : 'color-mix(in srgb, var(--fg) 35%, transparent)', boxShadow: on ? `0 0 8px ${ACC}` : undefined, transition: `all .35s ${SPRING}` }} />
              <span className="font-mono text-[9px] tabular-nums" style={{ opacity: on ? 1 : 0.6 }}>{t}°</span>
            </button>
          );
        })}
      </div>
    </Glass>
  );
}
function CloudGlyph() {
  return <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M12.5 12H3.8A3.3 3.3 0 013.3 5.5 4.6 4.6 0 0112.2 6a3 3 0 01.3 6z" /></svg>;
}

/* 18 — Now Playing */
function PlayerDemo() {
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(48);
  const [liked, setLiked] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((v) => (v + 1) % 212), 1000);
    return () => clearInterval(id);
  }, [playing]);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return (
    <Glass radius="26px" lens className="w-[266px] p-3.5">
      <div className="flex items-center gap-3">
        <div className="relative grid size-[52px] shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(from 0deg, ${ACC}, #111 40%, #222 60%, ${ACC})`, animation: playing ? 'k-spin 4s linear infinite' : 'none' }}>
          <span className="grid size-[16px] place-items-center rounded-full bg-[#0a0a0a]"><span className="size-1 rounded-full bg-white/40" /></span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13.5px] font-semibold">glyph — doto.play()</div>
          <Mono className="opacity-40 !text-[9px]">Led array · side a</Mono>
        </div>
        <button aria-label="like" onClick={() => setLiked(!liked)} className="spring shrink-0" style={{ color: liked ? ACC : undefined }}>
          <Star size={15} fill={liked ? 'currentColor' : 'none'} className={liked ? 'a-heart' : ''} />
        </button>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="font-mono text-[9px] opacity-45">{fmt(t)}</span>
        <div className="h-[3px] flex-1 overflow-hidden rounded-full" style={{ background: 'color-mix(in srgb, var(--fg) 12%, transparent)' }}>
          <div className="h-full rounded-full" style={{ width: `${(t / 212) * 100}%`, background: ACC, transition: 'width 1s linear' }} />
        </div>
        <span className="font-mono text-[9px] opacity-45">3:32</span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex h-5 items-end gap-[3px]">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className="w-[2.5px] origin-bottom rounded-full" style={{ height: '100%', background: ACC, transform: 'scaleY(.2)', animation: playing ? `eq ${.7 + i * .1}s ease-in-out ${i * .1}s infinite alternate` : 'none' }} />
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <button aria-label="prev" className="spring opacity-60 hover:opacity-100"><ChevronLeft size={17} /></button>
          <button aria-label="play" onClick={() => setPlaying(!playing)} className="spring grid size-10 place-items-center rounded-full text-[#0a0a0a]"
            style={{ background: ACC, boxShadow: `0 6px 22px -8px ${ACC}` }}>
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button aria-label="next" className="spring opacity-60 hover:opacity-100"><ChevronRight size={17} /></button>
        </div>
      </div>
    </Glass>
  );
}
const PauseIcon = () => <svg width="13" height="13" viewBox="0 0 12 12" fill="currentColor"><rect x="1.5" width="3" height="12" rx="1" /><rect x="7.5" width="3" height="12" rx="1" /></svg>;
const PlayIcon = () => <svg width="13" height="13" viewBox="0 0 12 12" fill="currentColor" className="ml-[2px]"><path d="M2 1.2v9.6c0 .8.9 1.3 1.6.9l7-4.8a1 1 0 000-1.8l-7-4.8C2.9-.1 2 .4 2 1.2z" /></svg>;

/* 19 — Swap Card */
const RATE = 3142.02;
function SwapDemo() {
  const [flip, setFlip] = useState(false);
  const [eth, setEth] = useState(1.24);
  const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rows = [
    { cur: 'ETH', amt: eth.toFixed(4), sub: 'Ethereum' },
    { cur: 'USD', amt: money(eth * RATE), sub: 'US Dollar' },
  ];
  const order = flip ? [rows[1], rows[0]] : rows;      // pay / get genuinely swap
  return (
    <div className="relative w-[256px]">
      <Glass radius="26px" className="p-3.5">
        <div className="flex items-center justify-between">
          <Mono className="opacity-45">Exchange</Mono>
          <Mono className="opacity-35">1 ETH ≈ {money(RATE)}</Mono>
        </div>
        <div className="relative mt-2 flex flex-col gap-2">
          {order.map((r, i) => (
            <div key={r.cur} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: 'color-mix(in srgb, var(--fg) 6%, transparent)' }}>
              <span className="grid size-8 shrink-0 place-items-center rounded-full font-mono text-[9px] font-bold"
                style={{ background: i === 0 ? `color-mix(in srgb, ${ACC} 16%, transparent)` : 'color-mix(in srgb, var(--fg) 12%, transparent)', color: i === 0 ? ACC : undefined }}>{r.cur}</span>
              <div className="min-w-0 flex-1">
                <div key={r.amt} className="morph-in font-dot text-[17px] leading-none tabular-nums">{r.amt}</div>
                <Mono className="opacity-35 !text-[8px]">{i === 0 ? 'you pay' : 'you get'} · {r.sub}</Mono>
              </div>
            </div>
          ))}
          {/* rows are equal height, so the seam is exactly the container's centre */}
          <button onClick={() => setFlip(!flip)} aria-label="Swap direction"
            className="absolute left-1/2 top-1/2 grid size-9 place-items-center rounded-full transition-transform active:scale-90"
            style={{ transform: 'translate(-50%,-50%)', background: 'var(--surface)', boxShadow: `inset 0 0 0 1px ${LINE}, var(--drop)` }}>
            <ArrowLeftRight size={14} style={{ color: ACC, transform: `rotate(${flip ? 180 : 0}deg)`, transition: `transform .5s ${SPRING}` }} />
          </button>
        </div>
        <button onClick={() => setEth((v) => (v >= 2 ? 0.25 : +(v + 0.25).toFixed(2)))}
          className="mt-3 w-full rounded-full py-2.5 text-[12px] font-bold transition-transform active:scale-[.98]" style={{ background: ACC, color: INK }}>
          Swap now
        </button>
      </Glass>
    </div>
  );
}

/* 20 — Add to Cart */
function CartDemo() {
  const [n, setN] = useState(0);
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(false), 900);
    return () => clearTimeout(t);                      // was leaking a timer per click
  }, [flash]);
  const bump = (d: number) => { setN((v) => Math.max(0, v + d)); if (d > 0) setFlash(true); };
  return (
    <Glass radius="26px" lens className="w-[256px] p-3.5">
      <div className="flex items-center gap-3">
        <div className="grid size-[54px] shrink-0 place-items-center rounded-2xl" style={{ background: `linear-gradient(140deg, color-mix(in srgb, ${ACC} 26%, transparent), color-mix(in srgb, ${ACC} 6%, transparent))` }}>
          <ShoppingBag size={20} style={{ color: ACC }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[13.5px] font-semibold">Glyph Case</div>
          <Mono className="opacity-40 !text-[9px]">Transparent · matte</Mono>
          <div className="mt-1 font-dot text-[15px]">$49</div>
        </div>
      </div>
      {/* single morphing shell: pill → stepper, so width + colour animate */}
      <div className="relative mt-3.5 h-11 overflow-hidden rounded-full"
        style={{ background: n ? 'color-mix(in srgb, var(--fg) 8%, transparent)' : ACC, transition: 'background .45s ease' }}>
        <button onClick={() => bump(1)} aria-label="Add to cart"
          className="absolute inset-0 grid place-items-center text-[12px] font-bold"
          style={{ color: INK, opacity: n ? 0 : 1, transform: `scale(${n ? 0.9 : 1})`, pointerEvents: n ? 'none' : 'auto', transition: `opacity .3s, transform .45s ${SPRING}` }}>
          Add to cart
        </button>
        <div className="absolute inset-0 flex items-center justify-between p-1"
          style={{ opacity: n ? 1 : 0, transform: `scale(${n ? 1 : 0.9})`, pointerEvents: n ? 'auto' : 'none', transition: `opacity .3s .05s, transform .45s ${SPRING}` }}>
          <button aria-label="Decrease" onClick={() => bump(-1)} className="grid size-9 place-items-center rounded-full transition-transform active:scale-90"><Minus size={15} /></button>
          <span key={n} className="morph-in font-dot text-[17px] tabular-nums" style={{ color: ACC }}>{n}</span>
          <button aria-label="Increase" onClick={() => bump(1)} className="grid size-9 place-items-center rounded-full transition-transform active:scale-90" style={{ background: ACC, color: INK }}><Plus size={15} strokeWidth={2.6} /></button>
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <Mono className="opacity-35">Free shipping</Mono>
        <span key={flash ? 'f' : String(n)} className="morph-in font-mono text-[10px] tabular-nums" style={{ color: flash ? ACC : undefined, opacity: flash ? 1 : 0.45 }}>
          {flash ? 'ADDED +1' : `$${n * 49}`}
        </span>
      </div>
    </Glass>
  );
}

/* 21 — Notification Card */
function NotifyDemo() {
  return (
    <Glass radius="26px" lens className="w-[258px] p-3.5">
      <div className="flex items-center gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-2xl" style={{ background: `color-mix(in srgb, ${ACC} 16%, transparent)` }}>
          <MessageCircle size={16} style={{ color: ACC }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold">Glyph Interface</div>
          <div className="text-[11px] opacity-50">Flip to see who's calling</div>
        </div>
        <Mono className="opacity-30 !text-[8px]">now</Mono>
      </div>
      <div className="mt-3 flex justify-center gap-[3px]">
        {Array.from({ length: 28 }).map((_, i) => (
          <span key={i} className="size-1 rounded-full"
            style={{ background: (i * 7919) % 7 < 3 ? ACC : 'color-mix(in srgb, var(--fg) 18%, transparent)', animation: (i * 7919) % 7 < 3 ? `k-breathe 2.4s ease-in-out ${(i * 7919) % 900}ms infinite` : 'none' }} />
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button className="spring flex-1 rounded-full py-1.5 text-[11px] font-medium" style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}>Ignore</button>
        <button className="spring flex-1 rounded-full py-1.5 text-[11px] font-bold text-[#0a0a0a]" style={{ background: ACC }}>Flip phone</button>
      </div>
    </Glass>
  );
}

/* 22 — Stat Tile */
const WEEKS = [[42, 68, 55, 80, 36, 92, 60], [30, 44, 72, 61, 85, 40, 52], [66, 50, 78, 90, 58, 64, 71]];
function StatDemo() {
  const [week, setWeek] = useState(0);
  const [pin, setPin] = useState<number | null>(null);
  const [auto, setAuto] = useState(0);
  const bars = WEEKS[week];
  useEffect(() => {
    if (pin != null) return;
    const id = setInterval(() => setAuto((x) => (x + 1) % 7), 1400);
    return () => clearInterval(id);
  }, [pin]);
  const i = pin ?? auto;
  const hours = (bars[i] / 100) * 9;
  const total = bars.reduce((a, b) => a + b, 0) / 100 * 9;
  return (
    <Glass radius="26px" className="w-[244px] p-4">
      <div className="flex items-start justify-between">
        <div>
          <Mono className="opacity-45">Deep focus · {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}{pin != null ? ' · pinned' : ''}</Mono>
          <div key={`${week}${i}`} className="tick mt-1 font-dot text-[27px] leading-none tabular-nums">{Math.floor(hours)}<span className="text-sm opacity-50">h {String(Math.round((hours % 1) * 60)).padStart(2, '0')}m</span></div>
        </div>
        <button onClick={() => { setWeek((w) => (w + 1) % WEEKS.length); setPin(null); }} aria-label="Next week" className="grid size-8 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${ACC} 14%, transparent)`, color: ACC }}>
          <Zap size={14} className="a-flicker" style={{ ['--dur' as string]: '4s' }} />
        </button>
      </div>
      <div className="mt-4 flex h-[52px] items-end gap-1.5">
        {bars.map((h, n) => (
          <button key={`${week}-${n}`} onClick={() => setPin(pin === n ? null : n)} onPointerEnter={() => setPin(n)} aria-label={`Day ${n + 1}`}
            className="grow-y flex-1 rounded-full" style={{ height: `${h}%`, animationDelay: `${n * 40}ms`, background: n === i ? ACC : 'color-mix(in srgb, var(--fg) 18%, transparent)', boxShadow: n === i ? `0 0 12px ${ACC}88` : 'none', transition: 'background .25s, box-shadow .25s' }} />
        ))}
      </div>
      <div className="mt-2.5 flex justify-between">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, n) => <Mono key={n} className="!text-[8px]" style={{ color: n === i ? ACC : undefined, opacity: n === i ? 1 : 0.3 }}>{d}</Mono>)}
      </div>
      <div className="mt-3 flex items-center justify-between border-t pt-2.5" style={{ borderColor: 'color-mix(in srgb, var(--fg) 10%, transparent)' }}>
        <Mono className="opacity-40 !text-[8.5px]">Week {week + 1} total</Mono>
        <span className="font-mono text-[10.5px] tabular-nums">{total.toFixed(1)}h</span>
      </div>
    </Glass>
  );
}

/* ════════════════════════ NAVIGATION ════════════════════════ */

/* 23 — Liquid Tabs */
function TabsDemo() {
  const tabs = [{ i: Sparkles, l: 'Glyphs' }, { i: Zap, l: 'Lights' }, { i: Bell, l: 'Sound' }];
  const [t, setT] = useState(0);
  return (
    <Glass radius="22px" className="w-[248px] p-2">
      <div className="relative flex">
        <span aria-hidden className="morph-spring absolute top-0 h-full rounded-2xl" style={{ width: `${100 / 3}%`, transform: `translateX(${t * 100}%)`, background: `color-mix(in srgb, ${ACC} 15%, transparent)`, boxShadow: `inset 0 0 0 .5px ${ACC}55` }} />
        {tabs.map(({ i: I, l }, n) => (
          <button key={l} onClick={() => setT(n)} className={`spring relative z-10 flex flex-1 flex-col items-center gap-1.5 rounded-2xl py-3 ${n === t ? '' : 'opacity-45'}`}>
            <I size={16} style={{ color: n === t ? ACC : undefined }} />
            <Mono className="!text-[8px]">{l}</Mono>
          </button>
        ))}
      </div>
      <div key={t} className="blur-in px-3 pb-2 pt-1 text-[11px] opacity-55">
        {['460 animated glyph icons', '3 LED zones · 8 patterns', 'Dot chimes & haptics'][t]}
      </div>
    </Glass>
  );
}

/* 24 — Floating Tab Bar (iOS 26) */
function TabBarDemo() {
  const items = [{ i: House, l: 'Home' }, { i: Compass, l: 'Explore' }, { i: Plus, l: 'Create' }, { i: Bell, l: 'Alerts' }, { i: User, l: 'You' }];
  const [t, setT] = useState(0);
  return (
    <Glass radius="99px" className="w-[286px] p-1.5">
      <div className="relative flex">
        <span aria-hidden className="morph-spring pointer-events-none absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${100 / items.length}%`, transform: `translateX(${t * 100}%)`, background: 'color-mix(in srgb, var(--fg) 9%, transparent)' }} />
        {items.map(({ i: I, l }, n) => (
          <button key={l} onClick={() => setT(n)} className="relative z-10 flex h-[54px] flex-1 flex-col items-center justify-center gap-1 active:scale-90 transition-transform"
            style={{ color: n === t ? ACC : undefined }}>
            <I size={17} strokeWidth={n === t ? 2.3 : 1.8} />
            <span className="font-mono text-[7.5px] uppercase tracking-[.12em] transition-opacity" style={{ opacity: n === t ? 1 : 0.45 }}>{l}</span>
          </button>
        ))}
      </div>
    </Glass>
  );
}

/* 25 — Page Dots */
function PaginationDemo() {
  const [p, setP] = useState(2);
  const n = 5;
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        {Array.from({ length: n }).map((_, i) => (
          <button key={i} aria-label={`page ${i + 1}`} onClick={() => setP(i)}
            className="spring h-2 rounded-full"
            style={{ width: i === p ? 24 : 8, background: i === p ? ACC : 'color-mix(in srgb, var(--fg) 22%, transparent)', transitionTimingFunction: 'cubic-bezier(.34,1.5,.55,1)' }} />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button aria-label="prev" onClick={() => setP(Math.max(0, p - 1))} className="spring grid size-8 place-items-center rounded-full disabled:opacity-25" disabled={!p}
          style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}><ChevronLeft size={15} /></button>
        <Mono className="w-14 whitespace-nowrap text-center opacity-50">{p + 1} / {n}</Mono>
        <button aria-label="next" onClick={() => setP(Math.min(n - 1, p + 1))} className="spring grid size-8 place-items-center rounded-full disabled:opacity-25" disabled={p === n - 1}
          style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}><ChevronRight size={15} /></button>
      </div>
    </div>
  );
}

/* ════════════════════════ FEEDBACK ════════════════════════ */

/* 26 — Glass Toast */
function ToastDemo() {
  const { toast } = useStore();
  return (
    <div className="flex flex-col items-center gap-3">
      <Glass radius="99px" className="flex items-center gap-2.5 py-2.5 pl-2.5 pr-4" style={{ boxShadow: '0 18px 40px -20px rgba(0,0,0,.6)' }}>
        <span className="grid size-6 shrink-0 place-items-center rounded-full" style={{ background: ACC }}>
          <Check size={13} strokeWidth={3.2} className="text-[#0a0a0a]" />
        </span>
        <span className="text-[12.5px]">Glyph pack installed</span>
      </Glass>
      <button onClick={() => toast('Real toast fired at screen bottom')} className="spring rounded-full px-4 py-1.5 font-mono text-[10px] uppercase tracking-[.2em]"
        style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}>Fire real toast</button>
    </div>
  );
}

/* 27 — iOS Alert */
function AlertDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="relative grid h-full min-h-[190px] w-full place-items-center">
      {open && (
        <div className="absolute inset-0 grid place-items-center rounded-3xl" onClick={() => setOpen(false)}>
          <Glass radius="30px" className="glass-blur w-[248px] overflow-hidden p-0" >
            <div onClick={(e) => e.stopPropagation()}>
              <div className="px-5 pb-4 pt-5 text-center">
                <div className="mx-auto mb-3 grid size-11 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${ACC} 16%, transparent)` }}>
                  <span className="size-2.5 rounded-full blink" style={{ background: ACC }} />
                </div>
                <div className="text-[14.5px] font-semibold">Enable Glyph Interface?</div>
                <p className="mt-1.5 text-[12px] leading-relaxed opacity-55">LED strips will mirror notifications in real time.</p>
              </div>
              <div className="flex" style={{ borderTop: '.5px solid color-mix(in srgb, var(--fg) 14%, transparent)' }}>
                <button onClick={() => setOpen(false)} className="spring flex-1 py-3 text-[13px]" style={{ borderRight: '.5px solid color-mix(in srgb, var(--fg) 14%, transparent)' }}>Later</button>
                <button onClick={() => setOpen(false)} className="spring flex-1 py-3 text-[13px] font-semibold" style={{ color: ACC }}>Enable</button>
              </div>
            </div>
          </Glass>
        </div>
      )}
      {!open && (
        <button onClick={() => setOpen(true)} className="spring rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[.2em]"
          style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}>Show alert</button>
      )}
    </div>
  );
}

/* 28 — Bottom Sheet */
function SheetDemo() {
  const [open, setOpen] = useState(true);
  const [tall, setTall] = useState(false);
  return (
    <div className="relative h-full min-h-[210px] w-full overflow-hidden rounded-3xl" style={{ background: 'linear-gradient(180deg, color-mix(in srgb, var(--accent) 10%, transparent), transparent 70%)' }}>
      {open && (
        <div className="absolute inset-x-2 bottom-2" style={{ animation: 'sheetUp .55s cubic-bezier(.16,1,.3,1)' }}>
          <Glass radius="30px" className="glass-blur p-4 pb-5">
            <button aria-label="collapse sheet" onClick={() => setTall(!tall)} className="mx-auto mb-3.5 block h-1 w-9 rounded-full" style={{ background: 'color-mix(in srgb, var(--fg) 28%, transparent)' }} />
            <div className="flex items-center gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-2xl" style={{ background: `color-mix(in srgb, ${ACC} 16%, transparent)` }}><Zap size={16} style={{ color: ACC }} /></div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold">Glyph Composer</div>
                <div className="text-[11px] opacity-50">Design your LED patterns</div>
              </div>
              {tall && (
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full led" style={{ animation: `k-breathe 1.6s ${i * .2}s infinite` }} />)}
                </div>
              )}
            </div>
            {tall && <div className="blur-in mt-3.5 grid grid-cols-4 gap-2">{[Mic, Camera, Plane, Sparkles].map((I, i) => <div key={i} className="grid h-11 place-items-center rounded-2xl" style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}><I size={15} /></div>)}</div>}
            <button onClick={() => { setOpen(false); setTimeout(() => setOpen(true), 900); }} className="spring mt-4 w-full rounded-full py-2.5 text-[12.5px] font-bold text-[#0a0a0a]" style={{ background: ACC }}>
              {tall ? 'Save pattern' : 'Continue'}
            </button>
          </Glass>
        </div>
      )}
      {!open && (
        <button onClick={() => setOpen(true)} className="spring absolute inset-0 grid place-items-center font-mono text-[10px] uppercase tracking-[.2em] opacity-50">Show sheet</button>
      )}
    </div>
  );
}

/* 29 — Snackbar */
function SnackbarDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative grid h-full min-h-[190px] w-full place-items-center">
      <button onClick={() => { setOpen(true); setTimeout(() => setOpen(false), 3400); }} className="spring rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[.2em]"
        style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}>Delete widget</button>
      {open && (
        <Glass radius="20px" className="morph-in absolute inset-x-3 bottom-2.5 flex items-center gap-3 py-2.5 pl-3.5 pr-2.5">
          <span className="size-1.5 shrink-0 rounded-full led" />
          <span className="flex-1 text-[12px]">Widget removed</span>
          <button onClick={() => setOpen(false)} className="spring shrink-0 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[.16em]" style={{ color: ACC }}>Undo</button>
        </Glass>
      )}
    </div>
  );
}

/* 30 — Skeleton */
function SkeletonDemo() {
  const [state, setState] = useState<'loading' | 'ready'>('loading');
  useEffect(() => {
    if (state !== 'loading') return;
    const t = setTimeout(() => setState('ready'), 2200);
    return () => clearTimeout(t);
  }, [state]);
  const bone = { background: 'color-mix(in srgb, var(--fg) 9%, transparent)' };
  const ready = state === 'ready';
  return (
    <button onClick={() => setState(ready ? 'loading' : 'ready')} aria-label={ready ? 'Reload' : 'Skip loading'} className="w-[252px] text-left">
      <Glass radius="24px" className="relative overflow-hidden p-4">
        {/* skeleton layer */}
        <div className="transition-opacity duration-500" style={{ opacity: ready ? 0 : 1 }}>
          <div className="flex items-center gap-3">
            <div className="shimmer size-11 shrink-0 rounded-full" style={bone} />
            <div className="flex-1 space-y-2"><div className="shimmer h-3 w-3/4 rounded-full" style={bone} /><div className="shimmer h-3 w-1/2 rounded-full" style={bone} /></div>
          </div>
          <div className="shimmer mt-4 h-[74px] rounded-2xl" style={bone} />
          <div className="mt-3 flex gap-2"><div className="shimmer h-7 flex-1 rounded-full" style={bone} /><div className="shimmer h-7 w-16 rounded-full" style={{ background: 'color-mix(in srgb, var(--fg) 14%, transparent)' }} /></div>
        </div>
        {/* real content crossfades in, staggered */}
        <div className="absolute inset-4 transition-opacity duration-500" style={{ opacity: ready ? 1 : 0, pointerEvents: 'none' }}>
          {ready && <>
            <div className="blur-in flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full font-mono text-[11px] font-bold" style={{ background: ACC, color: INK }}>RH</span>
              <div><div className="text-[13.5px] font-semibold leading-tight">RealHackers</div><div className="font-mono text-[9.5px] uppercase tracking-[.18em] opacity-45">Shipped glyph pack</div></div>
            </div>
            <div className="blur-in mt-4 grid h-[74px] place-items-center rounded-2xl" style={{ animationDelay: '90ms', background: `linear-gradient(135deg, color-mix(in srgb, ${ACC} 28%, transparent), transparent 70%)`, backgroundImage: 'radial-gradient(circle, color-mix(in srgb, var(--fg) 14%, transparent) 1px, transparent 1.3px)', backgroundSize: '10px 10px' }}>
              <span className="font-dot text-[22px]">525 ICONS</span>
            </div>
            <div className="blur-in mt-3 flex gap-2" style={{ animationDelay: '180ms' }}>
              <span className="grid h-7 flex-1 place-items-center rounded-full text-[11px]" style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}>Tap to reload</span>
              <span className="grid h-7 w-16 place-items-center rounded-full text-[11px] font-bold" style={{ background: ACC, color: INK }}>Open</span>
            </div>
          </>}
        </div>
      </Glass>
    </button>
  );
}

/* 31 — Arc Loader */
type LoadState = 'sync' | 'done' | 'error';
function LoaderDemo() {
  const [st, setSt] = useState<LoadState>('sync');
  const [n, setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN((v) => (v + 1) % 4), 420); return () => clearInterval(id); }, []);
  useEffect(() => {
    if (st === 'sync') return;
    const t = setTimeout(() => setSt('sync'), 2200);
    return () => clearTimeout(t);
  }, [st]);
  const next = () => setSt(st === 'sync' ? 'done' : st === 'done' ? 'error' : 'sync');
  const col = st === 'done' ? GREEN : st === 'error' ? '#ff3b30' : ACC;
  return (
    <button onClick={next} className="flex flex-col items-center gap-4" aria-label="Cycle loader state">
      <div className="relative size-[60px]">
        <svg viewBox="0 0 48 48" className="size-full" style={{ animation: st === 'sync' ? 'k-spin 1.1s cubic-bezier(.5,.15,.5,.85) infinite' : 'none', transition: 'transform .5s' }}>
          <circle cx="24" cy="24" r="20" fill="none" stroke={col} strokeWidth="3.2" strokeLinecap="round"
            strokeDasharray={st === 'sync' ? '46 130' : '126 126'} style={{ transition: `stroke-dasharray .6s ${SPRING}, stroke .3s` }} />
        </svg>
        <span className="absolute inset-0 grid place-items-center">
          {st === 'sync' && <span className="size-1.5 rounded-full led" />}
          {st === 'done' && <Check size={20} strokeWidth={3} className="morph-in" style={{ color: GREEN }} />}
          {st === 'error' && <span className="morph-in font-dot text-[22px] leading-none" style={{ color: '#ff3b30' }}>!</span>}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => <span key={i} className="rounded-full" style={{ width: st === 'sync' && n === i ? 14 : 5, height: 5, background: st !== 'sync' ? col : n === i ? ACC : 'color-mix(in srgb, var(--fg) 25%, transparent)', transition: `width .35s ${SPRING}, background .3s` }} />)}
      </div>
      <Mono key={st} className="blur-in" style={{ color: st === 'sync' ? undefined : col, opacity: st === 'sync' ? 0.4 : 1 }}>
        {st === 'sync' ? 'Syncing · tap' : st === 'done' ? 'Synced' : 'Failed · retrying'}
      </Mono>
    </button>
  );
}

/* 32 — Striped Progress */
function ProgressDemo() {
  const [v, setV] = useState(72);
  return (
    <button onClick={() => setV(v >= 100 ? 12 : v + 21)} className="spring w-[232px] text-left" title="Tap to advance">
      <div className="mb-2 flex justify-between">
        <Mono className="opacity-45">Installing glyph os</Mono>
        <span className="font-mono text-[10px]" style={{ color: ACC }}>{v}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full" style={{ background: 'color-mix(in srgb, var(--fg) 10%, transparent)' }}>
        <div className="h-full rounded-full" style={{
          width: `${v}%`,
          background: `repeating-linear-gradient(-45deg, ${ACC} 0 7px, transparent 7px 14px)`,
          backgroundSize: '20px 100%', animation: 'barber .8s linear infinite',
          transition: 'width .8s cubic-bezier(.16,1,.3,1)',
        }} />
      </div>
      <Mono className="mt-2 block opacity-30">Tap the bar to fast-forward</Mono>
    </button>
  );
}

/* 33 — Progress Ring */
function RingDemo() {
  const [v, setV] = useState(0.68);
  const [drag, setDrag] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const C = 2 * Math.PI * 30;
  const set = useCallback((cx: number, cy: number) => {
    const r = box.current!.getBoundingClientRect();
    const a = (Math.atan2(cy - (r.top + r.height / 2), cx - (r.left + r.width / 2)) * 180) / Math.PI + 90;
    setV(((a + 360) % 360) / 360);
  }, []);
  const key = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05 }[e.key];
    if (d) { e.preventDefault(); setV((x) => Math.max(0, Math.min(1, x + d))); }
  };
  const end = v * 360, kx = 36 + Math.sin((end * Math.PI) / 180) * 30, ky = 36 - Math.cos((end * Math.PI) / 180) * 30;
  const stop = () => setDrag(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={box} role="slider" tabIndex={0} aria-label="Charge level" aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100}
        className="relative grid size-[112px] cursor-grab touch-none place-items-center outline-none active:cursor-grabbing"
        onPointerDown={(e) => { setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX, e.clientY); }}
        onPointerMove={(e) => drag && set(e.clientX, e.clientY)} onPointerUp={stop} onPointerCancel={stop} onKeyDown={key}>
        <svg viewBox="0 0 72 72" className="size-full overflow-visible">
          <circle cx="36" cy="36" r="30" fill="none" strokeWidth="6" stroke="color-mix(in srgb, var(--fg) 10%, transparent)" />
          <circle cx="36" cy="36" r="30" fill="none" strokeWidth="6" stroke={ACC} strokeLinecap="round" transform="rotate(-90 36 36)"
            strokeDasharray={C} strokeDashoffset={C * (1 - v)} style={{ transition: drag ? 'none' : `stroke-dashoffset .7s ${SPRING}`, filter: `drop-shadow(0 0 5px ${ACC}77)` }} />
          <circle cx={kx} cy={ky} r={drag ? 6 : 4.5} fill="#fafafa" stroke={ACC} strokeWidth="2.5" style={{ transition: drag ? 'r .15s' : `cx .7s ${SPRING}, cy .7s ${SPRING}, r .2s` }} />
        </svg>
        <div className="pointer-events-none absolute text-center">
          <div className="font-dot text-[20px] leading-none tabular-nums">{Math.round(v * 100)}<span className="text-[10px] opacity-60">%</span></div>
          <Mono className="opacity-40 !text-[7.5px]">charged</Mono>
        </div>
      </div>
      <div className="flex gap-1.5">
        {[0.25, 0.5, 0.8, 1].map((p) => (
          <button key={p} onClick={() => setV(p)} className="rounded-full px-2.5 py-1 font-mono text-[9px]" style={{ background: Math.abs(v - p) < 0.01 ? 'var(--fg)' : FAINT, color: Math.abs(v - p) < 0.01 ? 'var(--bg)' : undefined }}>{p * 100}</button>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════ LISTS ════════════════════════ */

/* 34 — iOS Grouped List */
function ListRowDemo() {
  const [wifi, setWifi] = useState(true);
  const [bt, setBt] = useState(false);
  const rows: { icon: typeof Wifi; t: string; s: string; kind: 'toggle' | 'link'; v?: boolean; set?: (b: boolean) => void }[] = [
    { icon: Wifi, t: 'Wi-Fi', s: 'Doto Mesh', kind: 'toggle', v: wifi, set: setWifi },
    { icon: Bluetooth, t: 'Bluetooth', s: bt ? 'Ear (open) · connected' : 'Off', kind: 'toggle', v: bt, set: setBt },
    { icon: Moon, t: 'Focus', s: '22:00 — 07:00', kind: 'link' },
    { icon: Bell, t: 'Glyph notifications', s: '3 patterns', kind: 'link' },
  ];
  return (
    <Glass radius="22px" className="w-[264px] overflow-hidden p-0" >
      <div className="ios-list">
        {rows.map(({ icon: I, t, s, kind, v, set }, i) => (
          <div key={t} className="flex items-center gap-3 px-3.5 py-2.5">
            <span className="grid size-[30px] shrink-0 place-items-center rounded-[9px]" style={{ background: `color-mix(in srgb, ${i === 0 ? ACC : 'var(--fg)'} ${i === 0 ? 16 : 8}%, transparent)`, color: i === 0 ? ACC : undefined }}>
              <I size={14} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium">{t}</div>
              <div className="truncate text-[10.5px] opacity-45">{s}</div>
            </div>
            {kind === 'toggle' ? (
              <button role="switch" aria-checked={v} aria-label={t} onClick={() => set?.(!v)} className="relative h-[26px] w-[44px] shrink-0 rounded-full spring"
                style={{ background: v ? ACC : 'color-mix(in srgb, var(--fg) 16%, transparent)' }}>
                <span className="spring absolute top-[3px] size-5 rounded-full bg-[#fafafa] shadow-[0_1px_4px_rgba(0,0,0,.3)]" style={{ left: v ? 21 : 3 }} />
              </button>
            ) : <ChevronRight size={14} className="shrink-0 opacity-30" />}
          </div>
        ))}
      </div>
    </Glass>
  );
}

/* 35 — Add Member */
const ROSTER = ['JN', 'MK', 'AD', 'TW', 'RS'];
function MembersDemo() {
  const [sel, setSel] = useState(['JN', 'AD']);
  const [fan, setFan] = useState(false);
  const toggle = (p: string) => setSel((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]));
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex" onPointerEnter={() => setFan(true)} onPointerLeave={() => setFan(false)}>
        {ROSTER.map((p, i) => {
          const on = sel.includes(p);
          return (
            <button key={p} aria-label={`${on ? 'Remove' : 'Add'} ${p}`} aria-pressed={on} onClick={() => toggle(p)}
              onFocus={() => setFan(true)} onBlur={() => setFan(false)}
              className="grid size-[42px] place-items-center rounded-full border-2 font-mono text-[10.5px]"
              style={{
                borderColor: 'var(--stage)', zIndex: i,
                marginLeft: i === 0 ? 0 : fan ? 4 : -10,          // the actual fan-out
                background: on ? ACC : 'color-mix(in srgb, var(--fg) 16%, transparent)',
                color: on ? INK : undefined,
                transform: `translateY(${on ? -4 : 0}px)`,
                transition: `margin-left .42s ${SPRING} ${i * 25}ms, transform .42s ${SPRING}, background .3s`,
              }}>
              {p}
            </button>
          );
        })}
        <button aria-label="Invite someone" onClick={() => setSel(sel.length === ROSTER.length ? [] : [...ROSTER])}
          className="grid size-[42px] place-items-center rounded-full border-2"
          style={{ borderColor: 'var(--stage)', zIndex: ROSTER.length, marginLeft: fan ? 4 : -10, background: 'color-mix(in srgb, var(--fg) 9%, transparent)', transition: `margin-left .42s ${SPRING} ${ROSTER.length * 25}ms` }}>
          <Plus size={15} className="opacity-60" style={{ transform: `rotate(${sel.length === ROSTER.length ? 45 : 0}deg)`, transition: `transform .4s ${SPRING}` }} />
        </button>
      </div>
      <div className="flex min-h-[26px] flex-wrap items-center justify-center gap-1.5">
        {sel.length === 0
          ? <Mono className="opacity-40">No members yet</Mono>
          : sel.map((p) => (
            <span key={p} className="morph-in rounded-full px-2.5 py-1 font-mono text-[9px]" style={{ background: `color-mix(in srgb, ${ACC} 14%, transparent)`, color: ACC }}>{p}</span>
          ))}
      </div>
    </div>
  );
}

/* 36 — Chat Bubbles */
type Msg = { id: number; me: boolean; t: string };
const REPLIES = ['The animations are unreal', 'Liquid glass + dot matrix ✨', 'Ship it 🚀', 'Can you add a dark variant?', 'Glyph lights on, obviously'];
function ChatDemo() {
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 1, me: false, t: 'Did you ship the glyph pack?' }, { id: 2, me: true, t: 'Just pushed v1.0 🎉' }]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const idc = useRef(2), replyIdx = useRef(0), list = useRef<HTMLDivElement>(null);
  useEffect(() => { list.current?.scrollTo({ top: 9999, behavior: 'smooth' }); }, [msgs, typing]);
  const send = (text: string) => {
    const t = text.trim(); if (!t) return;
    setMsgs((m) => [...m.slice(-5), { id: ++idc.current, me: true, t }]);
    setDraft('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m.slice(-5), { id: ++idc.current, me: false, t: REPLIES[replyIdx.current++ % REPLIES.length] }]);
    }, 1100 + Math.random() * 600);
  };
  return (
    <div className="flex w-[268px] flex-col gap-2">
      <div ref={list} className="flex h-[150px] flex-col justify-end gap-2 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {msgs.map((m) => (
          <div key={m.id} className={`flex shrink-0 ${m.me ? 'justify-end' : 'justify-start'}`}>
            <div className="blur-in max-w-[78%] px-3.5 py-2 text-[12.5px] leading-snug" style={{ borderRadius: m.me ? '18px 18px 6px 18px' : '18px 18px 18px 6px', background: m.me ? ACC : 'color-mix(in srgb, var(--fg) 9%, transparent)', color: m.me ? INK : undefined }}>{m.t}</div>
          </div>
        ))}
        {typing && (
          <div className="flex shrink-0 justify-start">
            <div className="blur-in flex gap-1 px-3.5 py-3" style={{ borderRadius: '18px 18px 18px 6px', background: 'color-mix(in srgb, var(--fg) 9%, transparent)' }}>
              {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full" style={{ background: 'color-mix(in srgb, var(--fg) 50%, transparent)', animation: `k-breathe 1.1s ${i * 0.16}s infinite` }} />)}
            </div>
          </div>
        )}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(draft); }} className="flex items-center gap-2 rounded-full p-1 pl-3.5" style={{ background: FAINT, boxShadow: `inset 0 0 0 .5px ${LINE}` }}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message…" aria-label="Message" className="w-full bg-transparent text-[12.5px] outline-none placeholder:opacity-35" />
        <button type="submit" aria-label="Send" disabled={!draft.trim()} className="grid size-8 shrink-0 place-items-center rounded-full disabled:opacity-30" style={{ background: ACC, color: INK }}><Send size={13} /></button>
      </form>
    </div>
  );
}

/* 37 — Accordion */
function AccordionDemo() {
  const QA = [
    ['What is the Glyph Interface?', 'An LED matrix on the back that mirrors calls, timers and charging states.'],
    ['Does it drain the battery?', 'No — the LEDs draw under 0.4W and only fire on mapped events.'],
  ];
  const [open, setOpen] = useState(0);
  return (
    <div className="w-[262px] space-y-2">
      {QA.map(([q, a], i) => (
        <Glass key={q} radius="18px" className="overflow-hidden p-0">
          <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left">
            <span className="text-[12.5px] font-medium">{q}</span>
            <span className="spring grid size-5 shrink-0 place-items-center rounded-full" style={{ background: open === i ? ACC : 'color-mix(in srgb, var(--fg) 10%, transparent)' }}>
              <ChevronDown size={11} strokeWidth={3} className="spring" style={{ transform: open === i ? 'rotate(180deg)' : 'none', color: open === i ? INK : undefined }} />
            </span>
          </button>
          <div className="grid transition-all duration-[420ms] ease-out" style={{ gridTemplateRows: open === i ? '1fr' : '0fr' }}>
            <div className="overflow-hidden"><p className="px-3.5 pb-3.5 text-[11.5px] leading-relaxed opacity-55">{a}</p></div>
          </div>
        </Glass>
      ))}
    </div>
  );
}

/* 38 — Context Menu */
function MenuDemo() {
  const [open, setOpen] = useState(false);
  const { toast } = useStore();
  const items = [
    { i: Copy, l: 'Duplicate' }, { i: Share2, l: 'Share' }, { i: Sparkles, l: 'Remix glyph' }, { i: Trash2, l: 'Delete', d: true },
  ];
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} aria-label="menu" className="glass spring grid size-11 place-items-center rounded-full" style={{ borderRadius: '50%' }}>
        <MoreHorizontal size={17} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <Glass radius="18px" className="morph-in absolute left-1/2 top-13 z-20 w-[168px] -translate-x-1/2 p-1.5">
            {items.map(({ i: I, l, d }, n) => (
              <button key={l} onClick={() => { setOpen(false); toast(`${l} · demo action`); }}
                className={`blur-in flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12.5px] hover:bg-white/10 ${d ? '' : ''}`}
                style={{ color: d ? ACC : undefined, animationDelay: `${n * 38}ms` }}>
                <I size={13} /> {l}
              </button>
            ))}
          </Glass>
        </>
      )}
    </div>
  );
}

const LEGACY_NODES: Record<string, ComponentType> = {
  switch: LiquidSwitchDemo,
  segmented: SegmentedDemo,
  slider: SliderDemo,
  dial: DialDemo,
  joystick: JoystickDemo,
  chip: ChipDemo,
  stepper: StepperDemo,
  rating: RatingDemo,
  volume: VolumeDemo,
  search: SearchDemo,
  otp: OtpDemo,
  composer: ComposerDemo,
  input: InputDemo,
  keypad: KeypadDemo,
  balance: BalanceDemo,
  task: TaskDemo,
  'weather-card': WeatherCardDemo,
  player: PlayerDemo,
  swap: SwapDemo,
  cart: CartDemo,
  notify: NotifyDemo,
  stat: StatDemo,
  tabs: TabsDemo,
  tabbar: TabBarDemo,
  pagination: PaginationDemo,
  toast: ToastDemo,
  alert: AlertDemo,
  sheet: SheetDemo,
  snackbar: SnackbarDemo,
  skeleton: SkeletonDemo,
  loader: LoaderDemo,
  progress: ProgressDemo,
  ring: RingDemo,
  listrow: ListRowDemo,
  members: MembersDemo,
  chat: ChatDemo,
  accordion: AccordionDemo,
  menu: MenuDemo,
};

export const KIT_NODES: Record<string, ComponentType> = {
  ...LEGACY_NODES,
  ...KIT_NODES_2,
  ...Object.fromEntries(KIT_COMPONENTS.map((k) => [k.id, k.Comp])),
};

export type KitId = keyof typeof KIT_NODES;

