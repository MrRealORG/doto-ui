import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import {
  Sun, Cloud, CloudFog, Zap, Play, Pause, SkipBack, SkipForward, Star,
  Wifi, Bluetooth, Flashlight, Moon, Mic, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { Glass, Mono } from './Glass';
import { WIDGET_NODES_2 } from './Widgets2';
import { KIT_WIDGETS } from '../kit/registry';

const ACC = 'var(--accent)';
const INK = '#0a0a0a';
const GREEN = '#00d46a';
const FAINT = 'color-mix(in srgb, var(--fg) 8%, transparent)';
const SPRING = 'cubic-bezier(.34,1.4,.5,1)';

/* ─── Analog clock ─── */
function ClockGlyph() {
  const [now, setNow] = useState(() => new Date());
  const [sweep, setSweep] = useState(true);
  useEffect(() => {
    if (!sweep) { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }
    let raf = 0; const tick = () => { setNow(new Date()); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sweep]);
  const ms = sweep ? now.getMilliseconds() / 1000 : 0;
  const s = (now.getSeconds() + ms) / 60, m = (now.getMinutes() + s) / 60, h = ((now.getHours() % 12) + m) / 12;
  return (
    <button onClick={() => setSweep(!sweep)} className="flex flex-col items-center gap-2" aria-label={sweep ? 'Switch to ticking seconds' : 'Switch to sweeping seconds'}>
      <svg viewBox="0 0 160 160" className="size-36">
        {Array.from({ length: 60 }).map((_, i) => {
          const a = (i / 60) * Math.PI * 2, big = i % 5 === 0, r = big ? 62 : 67;
          return <circle key={i} cx={80 + Math.sin(a) * r} cy={80 - Math.cos(a) * r} r={big ? 2.3 : 1.05} fill="currentColor" opacity={big ? 0.85 : 0.3} />;
        })}
        <line x1="80" y1="80" x2={80 + Math.sin(h * 6.2832) * 32} y2={80 - Math.cos(h * 6.2832) * 32} stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <line x1="80" y1="80" x2={80 + Math.sin(m * 6.2832) * 48} y2={80 - Math.cos(m * 6.2832) * 48} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="80" y1="88" x2={80 + Math.sin(s * 6.2832) * 56} y2={88 - Math.cos(s * 6.2832) * 60} stroke={ACC} strokeWidth="1.4" strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 3px ${ACC})`, transition: sweep ? 'none' : 'all .25s cubic-bezier(.34,1.8,.5,1)' }} />
        <circle cx="80" cy="80" r="3.6" fill={ACC} />
      </svg>
      <Mono className="opacity-40 !text-[8px]">{sweep ? 'sweep · tap to tick' : 'tick · tap to sweep'}</Mono>
    </button>
  );
}

/* ─── Digital dot clock ─── */
function DotClock() {
  const [now, setNow] = useState(() => new Date());
  const [h24, setH24] = useState(true);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const pad = (n: number) => String(n).padStart(2, '0');
  const hrs = h24 ? now.getHours() : now.getHours() % 12 || 12;
  return (
    <button onClick={() => setH24(!h24)} className="text-center" aria-label={`Switch to ${h24 ? '12' : '24'} hour clock`}>
      <Glass radius="22px" className="px-6 py-4">
        <div className="flex items-end justify-center gap-1.5">
          <span key={h24 ? '24' : '12'} className="blur-in font-dot text-[42px] leading-none tracking-wide tabular-nums">
            {pad(hrs)}<span className="blink" style={{ color: ACC }}>:</span>{pad(now.getMinutes())}
          </span>
          {!h24 && <Mono className="blur-in mb-1.5 !text-[9px]" style={{ color: ACC }}>{now.getHours() >= 12 ? 'pm' : 'am'}</Mono>}
        </div>
        <div className="mt-3 flex justify-center gap-[3px]">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="size-[4.5px] rounded-full" style={{ background: i < Math.floor(now.getSeconds() / 2.5) ? ACC : 'color-mix(in srgb, var(--fg) 20%, transparent)', transition: 'background .4s, transform .3s', transform: i === Math.floor(now.getSeconds() / 2.5) - 1 ? 'scale(1.5)' : 'scale(1)' }} />
          ))}
        </div>
      </Glass>
      <Mono className="mt-3 block opacity-45">{now.toLocaleDateString('en', { weekday: 'short', day: '2-digit', month: 'short' })} · {h24 ? '24h' : '12h'}</Mono>
    </button>
  );
}

/* ─── Weather ─── */
const WX = [
  { k: 'Partly cloudy', base: 24, hours: [18, 19, 21, 24, 26, 27, 25, 22] },
  { k: 'Clear', base: 29, hours: [21, 23, 26, 29, 31, 31, 29, 26] },
  { k: 'Rain', base: 14, hours: [12, 12, 13, 14, 14, 13, 12, 11] },
];
function WeatherW() {
  const [i, setI] = useState(0);
  const w = WX[i];
  return (
    <button onClick={() => setI((x) => (x + 1) % WX.length)} aria-label="Cycle weather" className="text-left">
      <Glass radius="24px" className="w-[228px] p-4">
        <div className="flex items-center gap-4">
          <div className="relative grid size-[54px] shrink-0 place-items-center">
            <Sun size={52} strokeWidth={1.2} className="spin-slow absolute" style={{ color: ACC, opacity: i === 2 ? 0.25 : 1, transform: `scale(${i === 2 ? 0.7 : 1})`, transition: `opacity .5s, transform .6s ${SPRING}` }} />
            <span className="absolute -bottom-1 -right-1.5 rounded-full p-[3px]" style={{ background: 'color-mix(in srgb, var(--fg) 14%, transparent)', opacity: i === 1 ? 0 : 1, transform: `scale(${i === 1 ? 0.4 : i === 2 ? 1.25 : 1})`, transition: `all .5s ${SPRING}` }}>
              <Cloud size={14} fill="currentColor" strokeWidth={0} />
            </span>
            {i === 2 && [0, 1, 2, 3].map((d) => <span key={d} className="absolute bottom-0 w-px" style={{ left: 16 + d * 8, height: 8, background: '#5ec4e6', borderRadius: 2, animation: `k-rain 1s ${d * 0.22}s linear infinite` }} />)}
          </div>
          <div className="min-w-0">
            <div key={w.base} className="tick font-dot text-[40px] leading-none tabular-nums">{w.base}°</div>
            <Mono className="mt-1 block opacity-45 !text-[8px]">{w.k}</Mono>
          </div>
        </div>
        <div className="mt-3.5 flex justify-between border-t pt-3" style={{ borderColor: 'color-mix(in srgb, var(--fg) 10%, transparent)' }}>
          {w.hours.map((t, k) => (
            <div key={k} className="flex flex-col items-center gap-1">
              <span className="rounded-full" style={{ width: k === 3 ? 5.5 : 3.5, height: k === 3 ? 5.5 : 3.5, background: k === 3 ? ACC : 'color-mix(in srgb, var(--fg) 35%, transparent)', boxShadow: k === 3 ? `0 0 7px ${ACC}` : undefined }} />
              <span key={t} className="blur-in font-mono text-[8.5px] opacity-60 tabular-nums" style={{ animationDelay: `${k * 30}ms` }}>{t}°</span>
            </div>
          ))}
        </div>
      </Glass>
    </button>
  );
}

/* ─── Battery ─── */
function BatteryW() {
  const [charging, setCharging] = useState(true);
  const [level, setLevel] = useState(78);
  const C = 2 * Math.PI * 44;
  return (
    <div className="flex flex-col items-center gap-3">
      <button onClick={() => setLevel((l) => (l >= 97 ? 23 : l + 19))} className="press relative grid place-items-center" aria-label="battery level">
        <svg viewBox="0 0 100 100" className="size-[124px] -rotate-90">
          <circle cx="50" cy="50" r="44" fill="none" strokeWidth="6" stroke="currentColor" opacity="0.1" />
          <circle cx="50" cy="50" r="44" fill="none" stroke={ACC} strokeWidth="6" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - level / 100)}
            style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.16,1,.3,1)', filter: `drop-shadow(0 0 5px ${ACC}88)` }} />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <Zap size={17} className={`mx-auto ${charging ? 'a-flicker' : 'opacity-30'}`} fill={ACC} color={ACC} />
            <div className="mt-0.5 font-dot text-2xl leading-none tabular-nums">{level}</div>
            <Mono className="opacity-40 !text-[7.5px]">percent</Mono>
          </div>
        </div>
      </button>
      <button onClick={() => setCharging(!charging)}
        className={`spring rounded-full px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[.2em] ${charging ? '' : 'opacity-55'}`}
        style={{ background: charging ? `color-mix(in srgb, ${ACC} 16%, transparent)` : 'color-mix(in srgb, var(--fg) 8%, transparent)', color: charging ? ACC : undefined }}>
        {charging ? 'charging' : 'on battery'}
      </button>
    </div>
  );
}

/* ─── Vinyl player ─── */
function MusicW() {
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(48);
  const [liked, setLiked] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((v) => (v + 1) % 212), 1000);
    return () => clearInterval(id);
  }, [playing]);
  const fmt = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  return (
    <Glass radius="26px" className="w-[268px] p-3.5">
      <div className="flex items-center gap-3">
        <div className="relative grid size-[52px] shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(from 0deg, ${ACC}, #151515 42%, #232323 58%, ${ACC})`, animation: playing ? 'k-spin 4.5s linear infinite' : 'none' }}>
          <span className="grid size-4 place-items-center rounded-full bg-[#0a0a0a]"><span className="size-1 rounded-full bg-white/40" /></span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13.5px] font-semibold">glyph — doto.play()</div>
          <Mono className="mt-0.5 block opacity-40 !text-[8px]">Led array · side a</Mono>
        </div>
        <button onClick={() => setLiked(!liked)} aria-label="like" className="spring shrink-0" style={{ color: liked ? ACC : undefined }}>
          <Star size={15} fill={liked ? 'currentColor' : 'none'} className={liked ? 'a-heart' : ''} />
        </button>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="font-mono text-[9px] opacity-45 tabular-nums">{fmt(t)}</span>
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
        <div className="flex items-center gap-2">
          <button aria-label="previous" className="spring opacity-55 hover:opacity-100"><SkipBack size={16} /></button>
          <button onClick={() => setPlaying(!playing)} aria-label="play"
            className="spring grid size-10 place-items-center rounded-full"
            style={{ background: ACC, color: INK, boxShadow: `0 6px 22px -8px ${ACC}` }}>
            {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" className="ml-0.5" />}
          </button>
          <button aria-label="next" className="spring opacity-55 hover:opacity-100"><SkipForward size={16} /></button>
        </div>
      </div>
    </Glass>
  );
}

/* ─── Steps ─── */
function StepsW() {
  const goal = 10000;
  const [target, setTarget] = useState(7234);
  const [n, setN] = useState(0);
  const [burst, setBurst] = useState(0);
  useEffect(() => {
    let raf = 0; const from = n, t0 = performance.now(), dur = 900;
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / dur); setN(Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  const C = 2 * Math.PI * 34, done = n >= goal;
  const add = () => { setTarget((t) => Math.min(goal + 1500, t + 850)); setBurst((b) => b + 1); };
  return (
    <div className="flex flex-col items-center gap-2.5">
      <button onClick={add} aria-label="Add steps" className="relative grid place-items-center">
        <svg viewBox="0 0 84 84" className="size-[124px] -rotate-90">
          <circle cx="42" cy="42" r="34" fill="none" strokeWidth="5" stroke="currentColor" opacity="0.1" />
          <circle cx="42" cy="42" r="34" fill="none" stroke={done ? GREEN : ACC} strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, n / goal))} style={{ filter: `drop-shadow(0 0 4px ${done ? GREEN : ACC}77)`, transition: 'stroke .4s' }} />
        </svg>
        {burst > 0 && <span key={burst} className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: `0 0 0 2px ${done ? GREEN : ACC}`, animation: 'ring-out .6s cubic-bezier(.16,1,.3,1) both' }} />}
        <div className="absolute text-center">
          <Mono className="block opacity-45 !text-[8px]">steps</Mono>
          <div className="mt-1 font-dot text-xl leading-none tabular-nums">{n.toLocaleString()}</div>
          <Mono className="mt-0.5 block !text-[7px]" style={{ color: done ? GREEN : undefined, opacity: done ? 1 : 0.4 }}>{done ? 'goal hit' : 'of 10,000'}</Mono>
        </div>
      </button>
      <div className="flex gap-1.5">
        <button onClick={add} className="rounded-full px-3 py-1.5 font-mono text-[9px] uppercase tracking-[.16em]" style={{ background: `color-mix(in srgb, ${ACC} 14%, transparent)`, color: ACC }}>+ walk</button>
        <button onClick={() => setTarget(0)} className="rounded-full px-3 py-1.5 font-mono text-[9px] uppercase tracking-[.16em]" style={{ background: FAINT }}>reset</button>
      </div>
    </div>
  );
}

/* ─── Compass ─── */
function CompassW() {
  const [rot, setRot] = useState(32);
  const deg = ((rot % 360) + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return (
    <div className="flex flex-col items-center gap-3">
      <button onClick={() => setRot((r) => r + 40 + Math.floor(Math.random() * 260))} aria-label="Spin compass"
        className="glass relative size-[128px] transition-transform active:scale-[.97]" style={{ borderRadius: '50%' }}>
        {Array.from({ length: 36 }).map((_, i) => (i % 9 === 0 ? null : (
          <span key={i} className="absolute left-1/2 top-1/2 h-[5px] w-px rounded-full"
            style={{ background: 'color-mix(in srgb, var(--fg) 26%, transparent)', transform: `translate(-50%,-50%) rotate(${i * 10}deg) translateY(-52px)` }} />
        )))}
        {['N', 'E', 'S', 'W'].map((d, i) => {
          const a = (i * Math.PI) / 2;
          return <span key={d} className="absolute font-mono text-[9.5px] font-semibold"
            style={{ left: `calc(50% + ${(Math.sin(a) * 51).toFixed(1)}px)`, top: `calc(50% - ${(Math.cos(a) * 51).toFixed(1)}px)`, transform: 'translate(-50%,-50%)', color: d === 'N' ? ACC : 'var(--muted)' }}>{d}</span>;
        })}
        <div className="absolute inset-0 grid place-items-center" style={{ transform: `rotate(${rot}deg)`, transition: 'transform 1.1s cubic-bezier(.3,1.45,.4,1)' }}>
          <svg width="16" height="76" viewBox="0 0 16 76" aria-hidden>
            <path d="M8 0 L14.5 38 L1.5 38 Z" style={{ fill: ACC, filter: `drop-shadow(0 0 5px ${ACC})` }} />
            <path d="M1.5 38 L14.5 38 L8 76 Z" style={{ fill: 'color-mix(in srgb, var(--fg) 28%, transparent)' }} />
          </svg>
        </div>
        <span className="absolute left-1/2 top-1/2 size-2.5 rounded-full bg-fg" style={{ transform: 'translate(-50%,-50%)', boxShadow: '0 0 0 3px var(--surface)' }} />
      </button>
      <Mono className="tabular-nums opacity-60">{deg}° {dirs[Math.round(deg / 45) % 8]}</Mono>
    </div>
  );
}

/* ─── Quick toggles ─── */
function TogglesW() {
  const items = [
    { id: 'wifi', icon: Wifi }, { id: 'bt', icon: Bluetooth },
    { id: 'torch', icon: Flashlight }, { id: 'dnd', icon: Moon },
  ];
  const [on, setOn] = useState<string[]>(['wifi']);
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {items.map(({ id, icon: Icon }) => {
        const a = on.includes(id);
        return (
          <button key={id} onClick={() => setOn((s) => (a ? s.filter((x) => x !== id) : [...s, id]))} aria-label={id}
            className={`glass spring grid size-14 place-items-center ${a ? '' : 'opacity-65 hover:opacity-100'}`}
            style={{ borderRadius: '50%', background: a ? ACC : undefined, color: a ? INK : undefined, boxShadow: a ? `0 10px 32px -10px ${ACC}` : undefined }}>
            <Icon size={21} strokeWidth={a ? 2.2 : 1.7} />
          </button>
        );
      })}
    </div>
  );
}

/* ─── Screen time ─── */
function ScreenTimeW() {
  const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const [bars, setBars] = useState([42, 68, 55, 80, 36, 92, 60]);
  const [hot, setHot] = useState(3);
  useEffect(() => {
    const id = setInterval(() => setHot((h) => (h + 1) % 7), 1500);
    return () => clearInterval(id);
  }, []);
  return (
    <button onClick={() => setBars(bars.map(() => 20 + Math.floor(Math.random() * 80)))} className="press flex items-end gap-2 h-[124px]" title="Tap to re-roll">
      {bars.map((h, i) => (
        <div key={i} className="flex flex-col items-center gap-1.5">
          <span className="w-3.5 origin-bottom rounded-full morph-spring"
            style={{ height: `${h}px`, background: i === hot ? ACC : 'color-mix(in srgb, var(--fg) 20%, transparent)', transform: i === hot ? 'scaleY(1)' : 'scaleY(.94)' }} />
          <Mono className={`!text-[8px] ${i === hot ? '' : 'opacity-30'}`}>{DAYS[i]}</Mono>
        </div>
      ))}
    </button>
  );
}

/* ─── Calendar ─── */
function CalendarW() {
  const d = new Date();
  const [off, setOff] = useState(0);
  const cur = new Date(d.getFullYear(), d.getMonth() + off, 1);
  const first = cur.getDay();
  const days = new Date(cur.getFullYear(), cur.getMonth() + 1, 0).getDate();
  const isToday = (n: number) => off === 0 && n === d.getDate();
  return (
    <Glass radius="22px" className="w-[212px] p-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <button onClick={() => setOff(off - 1)} aria-label="prev month" className="spring grid size-6 place-items-center rounded-full hover:bg-white/10"><ChevronLeft size={13} /></button>
        <Mono className="!text-[9px]">{cur.toLocaleString('en', { month: 'short' })} {cur.getFullYear()}</Mono>
        <button onClick={() => setOff(off + 1)} aria-label="next month" className="spring grid size-6 place-items-center rounded-full hover:bg-white/10"><ChevronRight size={13} /></button>
      </div>
      <div key={off} className="blur-in grid grid-cols-7 gap-[3px] text-center font-mono text-[10px]">
        {Array.from({ length: first }).map((_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: days }).map((_, i) => (
          <span key={i} className="spring grid size-[23px] place-items-center rounded-full"
            style={isToday(i + 1)
              ? { background: ACC, color: INK, fontWeight: 700 }
              : { color: 'color-mix(in srgb, var(--fg) 55%, transparent)' }}>
            {i + 1}
          </span>
        ))}
      </div>
    </Glass>
  );
}

/* ─── Focus timer ─── */
function TimerW() {
  const total = 25 * 60;
  const [left, setLeft] = useState(total);
  const [run, setRun] = useState(false);
  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => setLeft((v) => (v > 0 ? v - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [run]);
  const C = 2 * Math.PI * 40;
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="flex items-center gap-3.5">
      <button onClick={() => setRun(!run)} className="press relative grid place-items-center" aria-label="timer">
        <svg viewBox="0 0 96 96" className="size-[116px] -rotate-90">
          <circle cx="48" cy="48" r="40" fill="none" strokeWidth="4" stroke="currentColor" opacity="0.1" />
          <circle cx="48" cy="48" r="40" fill="none" stroke={ACC} strokeWidth="4" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - left / total)}
            style={{ transition: 'stroke-dashoffset 1s linear', filter: `drop-shadow(0 0 4px ${ACC}66)` }} />
        </svg>
        <span className="absolute font-dot text-lg tabular-nums">{mm}:{ss}</span>
      </button>
      <div className="flex flex-col gap-2">
        <button onClick={() => setRun(!run)} className="spring rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[.16em]"
          style={{ background: ACC, color: INK }}>{run ? 'pause' : 'start'}</button>
        <button onClick={() => { setRun(false); setLeft(total); }}
          className="spring rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[.16em]"
          style={{ background: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}>reset</button>
      </div>
    </div>
  );
}

/* ─── Voice memo ─── */
function VoiceW() {
  const [rec, setRec] = useState(true);
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!rec) return;
    const id = setInterval(() => setSec((v) => v + 1), 1000);
    return () => clearInterval(id);
  }, [rec]);
  return (
    <Glass radius="22px" className="w-[236px] p-3.5">
      <div className="flex items-center gap-3">
        <button onClick={() => setRec(!rec)} aria-label="record"
          className={`press relative grid size-10 shrink-0 place-items-center rounded-full ${rec ? '' : 'opacity-60'}`}
          style={{ background: rec ? ACC : 'color-mix(in srgb, var(--fg) 10%, transparent)', color: rec ? INK : undefined }}>
          {rec && <span className="absolute inset-0 rounded-full border animate-ping [animation-duration:1.8s]" style={{ borderColor: ACC }} />}
          <Mic size={16} />
        </button>
        <div className="flex h-8 flex-1 items-center gap-[3px]">
          {Array.from({ length: 20 }).map((_, i) => (
            <span key={i} className="flex-1 origin-center rounded-full" style={{
              height: '100%', transform: 'scaleY(.22)', background: rec ? ACC : 'color-mix(in srgb, var(--fg) 20%, transparent)',
              animation: rec ? `eq ${.65 + (i % 5) * 0.12}s ease-in-out ${i * 47}ms infinite alternate` : 'none',
            }} />
          ))}
        </div>
        <span className="w-9 shrink-0 text-right font-mono text-[10px] opacity-55 tabular-nums">
          {String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}
        </span>
      </div>
    </Glass>
  );
}

/* ─── Storage ─── */
const PARTS = [{ k: 'Apps', gb: 97, op: 1, acc: true }, { k: 'Media', gb: 69, op: 0.45, acc: false }, { k: 'System', gb: 31, op: 0.16, acc: false }];
function StorageW() {
  const [on, setOn] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => { const t = setTimeout(() => setOn(true), 250); return () => clearTimeout(t); }, []);
  const total = 256, used = PARTS.reduce((a, p) => a + p.gb, 0);
  const C = 2 * Math.PI * 38;
  let acc = 0;
  return (
    <div className="flex items-center gap-4">
      <button onClick={() => setSel(null)} className="relative shrink-0" aria-label="Clear selection">
        <svg viewBox="0 0 92 92" className="size-[112px] -rotate-90 overflow-visible">
          {PARTS.map((p, i) => {
            const off = acc, frac = p.gb / total; acc += frac;
            const mid = ((off + frac / 2) * 360 * Math.PI) / 180, pop = sel === i ? 4 : 0;
            return (
              <circle key={i} cx={46 + Math.cos(mid) * pop} cy={46 + Math.sin(mid) * pop} r="38" fill="none" strokeWidth={sel === i ? 10 : 8}
                stroke={p.acc ? ACC : 'currentColor'} opacity={sel != null && sel !== i ? p.op * 0.4 : p.op}
                strokeDasharray={`${C * frac * (on ? 1 : 0)} ${C}`} strokeDashoffset={-C * off}
                style={{ transition: `stroke-dasharray 1.1s ${i * 140}ms cubic-bezier(.16,1,.3,1), cx .4s ${SPRING}, cy .4s ${SPRING}, stroke-width .3s, opacity .3s` }} />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div key={sel ?? 'all'} className="blur-in">
            <div className="font-dot text-lg leading-none tabular-nums">{sel == null ? `${Math.round((used / total) * 100)}%` : `${PARTS[sel].gb}`}</div>
            <Mono className="mt-0.5 block opacity-40 !text-[7px]">{sel == null ? 'used' : 'GB'}</Mono>
          </div>
        </div>
      </button>
      <div className="space-y-1">
        {PARTS.map((p, i) => (
          <button key={p.k} onClick={() => setSel(sel === i ? null : i)} className="flex w-full items-center gap-2 rounded-full px-2 py-1 text-left" style={{ background: sel === i ? FAINT : 'transparent' }}>
            <span className="size-2 rounded-full" style={{ background: p.acc ? ACC : 'currentColor', opacity: p.op }} />
            <Mono className="!text-[8.5px] tracking-[.18em]">{p.k}</Mono>
            <span className="ml-auto font-mono text-[9.5px] opacity-60 tabular-nums">{p.gb} GB</span>
          </button>
        ))}
        <div className="px-2 pt-1 font-mono text-[8.5px] opacity-35">{total - used} GB free</div>
      </div>
    </div>
  );
}

/* ─── AQI ─── */
const AIR = [{ v: 42, k: 'Good', c: '#00d46a', n: 7 }, { v: 88, k: 'Moderate', c: '#ffd60a', n: 12 }, { v: 163, k: 'Unhealthy', c: '#ff3b30', n: 18 }];
function AqiW() {
  const [i, setI] = useState(0);
  const a = AIR[i];
  return (
    <button onClick={() => setI((x) => (x + 1) % AIR.length)} className="relative px-3 py-1.5 text-left" aria-label="Cycle air quality">
      {Array.from({ length: 18 }).map((_, k) => (
        <span key={k} className="absolute size-1.5 rounded-full" style={{
          left: `${4 + (k % 9) * 11}%`, top: `${14 + Math.floor(k / 9) * 44 + (k % 4) * 11}%`,
          background: k < a.n ? a.c : 'color-mix(in srgb, var(--fg) 26%, transparent)', opacity: k < a.n ? 0.6 : 0.3,
          transform: `scale(${k < a.n ? 1 : 0.6})`, transition: `all .5s ${SPRING} ${k * 20}ms`,
          animation: `drift ${2.6 + (k % 5) * 0.5}s ease-in-out ${k * 0.3}s infinite alternate`,
        }} />
      ))}
      <div className="relative flex items-center gap-3">
        <CloudFog size={40} strokeWidth={1.3} className="a-breathe" style={{ color: a.c, transition: 'color .5s' }} />
        <div>
          <div key={a.v} className="tick font-dot text-[34px] leading-none tabular-nums">{a.v}</div>
          <Mono className="mt-0.5 block font-bold" style={{ color: a.c, transition: 'color .5s' }}>AQI · {a.k}</Mono>
        </div>
      </div>
    </button>
  );
}

/* ─── Focus heatmap ─── */
function FocusW() {
  const seed = useMemo(() => Array.from({ length: 35 }, () => Math.random()), []);
  const [grid, setGrid] = useState<number[]>(seed);
  const [on, setOn] = useState(false);
  const paint = useRef<number | null>(null);
  useEffect(() => { const t = setTimeout(() => setOn(true), 120); return () => clearTimeout(t); }, []);
  const deep = grid.filter((v) => v > 0.78).length;
  const setCell = (i: number, v: number) => setGrid((g) => (g[i] === v ? g : g.map((x, k) => (k === i ? v : x))));
  return (
    <div>
      <div className="mb-2.5 flex items-baseline justify-between">
        <Mono className="opacity-45">Deep hours</Mono>
        <span key={deep} className="tick font-dot text-[18px] leading-none tabular-nums" style={{ color: ACC }}>{deep}</span>
      </div>
      <div className="grid touch-none select-none grid-cols-7 gap-2" onPointerLeave={() => (paint.current = null)}>
        {grid.map((v, i) => {
          const hot = v > 0.78;
          return (
            <button key={i} aria-label={`Day ${i + 1}${hot ? ', deep focus' : ''}`}
              onPointerDown={(e) => { paint.current = hot ? 0.3 : 0.95; setCell(i, paint.current); (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); }}
              onPointerEnter={() => { if (paint.current != null) setCell(i, paint.current); }}
              className="size-4 rounded-full"
              style={{ background: hot ? ACC : 'currentColor', opacity: on ? (hot ? 1 : 0.1 + v * 0.5) : 0, transform: on ? `scale(${hot ? 1.1 : 1})` : 'scale(0)', transitionDelay: on ? '0ms' : `${i * 20}ms`, transition: `all .4s ${SPRING}`, boxShadow: hot ? `0 0 10px ${ACC}88` : undefined }} />
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-center gap-2">
        <Mono className="opacity-40 !text-[8px]">paint to log</Mono>
        <span className="size-2 rounded-full" style={{ background: ACC }} />
        <button onClick={() => setGrid(seed)} className="font-mono text-[8px] uppercase tracking-[.18em] opacity-40 hover:opacity-100">reset</button>
      </div>
    </div>
  );
}

export const WIDGET_NODES: Record<string, ComponentType> = {
  ...WIDGET_NODES_2,
  ...Object.fromEntries(KIT_WIDGETS.map((k) => [k.id, k.Comp])),
  'clock-glyph': ClockGlyph,
  'clock-dot': DotClock,
  weather: WeatherW,
  battery: BatteryW,
  music: MusicW,
  steps: StepsW,
  compass: CompassW,
  toggles: TogglesW,
  screentime: ScreenTimeW,
  calendar: CalendarW,
  timer: TimerW,
  voice: VoiceW,
  storage: StorageW,
  aqi: AqiW,
  focus: FocusW,
};
