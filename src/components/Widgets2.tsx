import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Heart, Moon, TrendingUp, TrendingDown } from 'lucide-react';
import { Glass, Mono } from './Glass';

const ACC = 'var(--accent)';
const FAINT = 'color-mix(in srgb, var(--fg) 8%, transparent)';
const SPRING = 'cubic-bezier(.34,1.4,.5,1)';

/* ─── Glyph matrix: paint with your pointer ─── */
const N = 11;
const HEART = ['00000000000', '00110001100', '01111011110', '01111111110', '01111111110', '00111111100', '00011111000', '00001110000', '00000100000', '00000000000', '00000000000'];
function MatrixW() {
  const [cells, setCells] = useState<boolean[]>(() => Array(N * N).fill(false).map((_, i) => HEART[Math.floor(i / N)][i % N] === '1'));
  const box = useRef<HTMLDivElement>(null);
  const mode = useRef<boolean | null>(null);
  const at = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * N), y = Math.floor(((e.clientY - r.top) / r.height) * N);
    return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1;
  };
  const paint = (i: number) => {
    if (i < 0 || mode.current == null) return;
    setCells((c) => (c[i] === mode.current ? c : c.map((v, k) => (k === i ? mode.current! : v))));
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={box} className="grid touch-none select-none gap-[5px] rounded-[20px] p-3" style={{ gridTemplateColumns: `repeat(${N}, 1fr)`, width: 214, background: '#060606', boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.1)' }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const i = at(e); if (i >= 0) { mode.current = !cells[i]; paint(i); } }}
        onPointerMove={(e) => paint(at(e))} onPointerUp={() => (mode.current = null)} onPointerCancel={() => (mode.current = null)}>
        {cells.map((on, i) => (
          <span key={i} className="aspect-square rounded-full" style={{ background: on ? ACC : 'rgba(255,255,255,.1)', boxShadow: on ? `0 0 8px ${ACC}` : 'none', transform: on ? 'scale(1.08)' : 'scale(.82)', transition: `transform .25s ${SPRING}, background .2s, box-shadow .2s` }} />
        ))}
      </div>
      <div className="flex gap-1.5">
        {[['Clear', () => setCells(Array(N * N).fill(false))], ['Heart', () => setCells(Array(N * N).fill(false).map((_, i) => HEART[Math.floor(i / N)][i % N] === '1'))], ['Random', () => setCells(Array(N * N).fill(false).map(() => Math.random() > 0.72))]].map(([l, fn]) => (
          <button key={l as string} onClick={fn as () => void} className="spring rounded-full px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[.16em]" style={{ background: FAINT }}>{l as string}</button>
        ))}
      </div>
    </div>
  );
}

/* ─── ECG ─── */
const BEAT = (o: number) => `L${o + 14},30 L${o + 18},26 L${o + 22},30 L${o + 28},30 L${o + 31},37 L${o + 35},5 L${o + 39},49 L${o + 43},30 L${o + 52},30 L${o + 56},25 L${o + 60},30`;
const ZONES = [{ k: 'Rest', bpm: 62 }, { k: 'Walk', bpm: 94 }, { k: 'Run', bpm: 148 }];
function EcgW() {
  const [zone, setZone] = useState(0);
  const [bpm, setBpm] = useState(62);
  useEffect(() => {
    const id = setInterval(() => setBpm((b) => { const t = ZONES[zone].bpm; const d = t - b; return Math.abs(d) < 2 ? t + Math.round((Math.random() - 0.5) * 3) : b + Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 4)); }), 400);
    return () => clearInterval(id);
  }, [zone]);
  const d = useMemo(() => `M0,30 ${Array.from({ length: 10 }, (_, i) => BEAT(i * 60)).join(' ')}`, []);
  const hot = bpm > 120;
  return (
    <Glass radius="24px" className="w-[236px] p-4">
      <div className="flex items-start justify-between">
        <div>
          <Mono className="opacity-45">Heart rate</Mono>
          <div className="mt-1 font-dot text-[36px] leading-none tabular-nums" style={{ color: hot ? ACC : undefined, transition: 'color .5s' }}>{bpm}<span className="ml-1 text-sm opacity-50">bpm</span></div>
        </div>
        <Heart size={18} fill={ACC} color={ACC} className="a-heart" style={{ ['--dur' as string]: `${60 / bpm}s` }} />
      </div>
      <div className="relative mt-3 h-[54px] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_88%,transparent)]">
        <svg width="600" height="54" viewBox="0 0 600 54" className="absolute left-0 top-0" style={{ animation: `ecg ${(60 / bpm) * 2}s linear infinite`, willChange: 'transform' }}>
          <path d={d} fill="none" stroke={ACC} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 4px ${ACC})` }} />
        </svg>
      </div>
      <div className="mt-3 flex gap-1.5">
        {ZONES.map((z, i) => (
          <button key={z.k} onClick={() => setZone(i)} className="flex-1 rounded-full py-1.5 font-mono text-[9px] uppercase tracking-[.16em]"
            style={{ background: zone === i ? ACC : FAINT, color: zone === i ? '#0a0a0a' : undefined }}>{z.k}</button>
        ))}
      </div>
    </Glass>
  );
}

/* ─── World clock ─── */
const CITIES: [string, string][] = [['Tokyo', 'Asia/Tokyo'], ['London', 'Europe/London'], ['New York', 'America/New_York'], ['Sydney', 'Australia/Sydney'], ['Dubai', 'Asia/Dubai']];
function WorldW() {
  const [now, setNow] = useState(() => new Date());
  const [home, setHome] = useState(1);
  const [page, setPage] = useState(0);
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const offset = (tz: string) => { const f = (z: string) => +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: z }).format(now) % 24; return ((f(tz) - f(CITIES[home][1]) + 36) % 24) - 12; };
  const shown = [0, 1, 2].map((i) => CITIES[(page * 3 + i) % CITIES.length]);
  return (
    <Glass radius="24px" className="w-[236px] overflow-hidden p-0">
      {shown.map(([c, tz], i) => {
        const idx = CITIES.findIndex((x) => x[0] === c);
        const hr = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: tz }).format(now) % 24;
        const day = hr >= 6 && hr < 19, isHome = idx === home, off = offset(tz);
        return (
          <button key={c} onClick={() => setHome(idx)} className="flex w-full items-center justify-between px-4 py-3 text-left" aria-label={`Set ${c} as home`}
            style={{ borderTop: i ? '.5px solid color-mix(in srgb, var(--fg) 11%, transparent)' : undefined, background: isHome ? 'color-mix(in srgb, var(--fg) 5%, transparent)' : 'transparent', transition: 'background .3s' }}>
            <div className="flex items-center gap-2.5">
              <span className="size-2 rounded-full" style={{ background: day ? ACC : 'color-mix(in srgb, var(--fg) 25%, transparent)', boxShadow: day ? `0 0 8px ${ACC}` : 'none', transition: 'all .4s' }} />
              <div><div className="text-[13px] font-medium leading-tight">{c}</div><Mono className="opacity-40 !text-[8px]">{isHome ? 'home' : `${off >= 0 ? '+' : ''}${off}h`}</Mono></div>
            </div>
            <span className="font-dot text-[22px] tabular-nums">{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz })}</span>
          </button>
        );
      })}
      <button onClick={() => setPage((p) => (p + 1) % 2)} className="w-full py-2 font-mono text-[8.5px] uppercase tracking-[.2em] opacity-40 hover:opacity-100" style={{ borderTop: '.5px solid color-mix(in srgb, var(--fg) 11%, transparent)' }}>more cities</button>
    </Glass>
  );
}

/* ─── Stocks ─── */
function StocksW() {
  const [pts, setPts] = useState<number[]>(() => { let v = 100; return Array.from({ length: 32 }, () => (v += (Math.random() - 0.46) * 3)); });
  const [bias, setBias] = useState(0.04);
  const [hov, setHov] = useState<number | null>(null);
  const [held, setHeld] = useState(0);
  useEffect(() => { const id = setInterval(() => setPts((p) => [...p.slice(1), p[p.length - 1] + (Math.random() - 0.5 + bias) * 3]), 900); return () => clearInterval(id); }, [bias]);
  const min = Math.min(...pts), max = Math.max(...pts), last = pts[pts.length - 1], up = last >= pts[0];
  const y = (v: number) => 4 + (1 - (v - min) / (max - min || 1)) * 44;
  const i = hov ?? pts.length - 1, shown = pts[i];
  const col = up ? ACC : 'color-mix(in srgb, var(--fg) 55%, transparent)';
  return (
    <Glass radius="24px" className="w-[236px] p-4">
      <div className="flex items-start justify-between">
        <div><Mono className="opacity-45">DOTO · Doto Labs</Mono>
          <div className="mt-1 font-dot text-[30px] leading-none tabular-nums">{shown.toFixed(2)}</div></div>
        <span className="flex items-center gap-1 rounded-full px-2 py-1 font-mono text-[9.5px] tabular-nums" style={{ background: up ? `color-mix(in srgb, ${ACC} 14%, transparent)` : FAINT, color: up ? ACC : undefined }}>
          {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}{(((last - pts[0]) / pts[0]) * 100).toFixed(2)}%
        </span>
      </div>
      <svg viewBox="0 0 200 52" className="mt-3 w-full cursor-crosshair touch-none overflow-visible"
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHov(Math.round(((e.clientX - r.left) / r.width) * (pts.length - 1))); }} onPointerLeave={() => setHov(null)}>
        <polyline points={pts.map((v, k) => `${(k / (pts.length - 1)) * 200},${y(v)}`).join(' ')} fill="none" stroke={col} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        {hov != null && <line x1={(i / 31) * 200} x2={(i / 31) * 200} y1="0" y2="52" stroke="color-mix(in srgb, var(--fg) 25%, transparent)" strokeWidth=".7" strokeDasharray="2 2" />}
        <circle cx={(i / 31) * 200} cy={y(shown)} r={hov != null ? 4 : 3} fill={col} style={{ transition: 'cx .15s, cy .15s' }} />
      </svg>
      <div className="mt-3 flex items-center gap-1.5">
        <button onClick={() => { setBias(0.14); setHeld((h) => h + 1); }} className="flex-1 rounded-full py-1.5 font-mono text-[9px] uppercase tracking-[.16em]" style={{ background: `color-mix(in srgb, ${ACC} 14%, transparent)`, color: ACC }}>Buy</button>
        <button onClick={() => { setBias(-0.1); setHeld((h) => Math.max(0, h - 1)); }} className="flex-1 rounded-full py-1.5 font-mono text-[9px] uppercase tracking-[.16em]" style={{ background: FAINT }}>Sell</button>
        <span className="w-12 text-right font-mono text-[9px] opacity-45 tabular-nums">{held} held</span>
      </div>
    </Glass>
  );
}

/* ─── Sleep — dot-matrix hypnogram ─── */
function SleepW() {
  const stages = useMemo(() => [0, 1, 2, 3, 3, 3, 2, 2, 1, 2, 3, 3, 2, 2, 1, 2, 2, 1, 1, 2, 1, 0, 1, 0], []);
  const names = ['Awake', 'REM', 'Light', 'Deep'];
  const [on, setOn] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => { const t = setTimeout(() => setOn(true), 150); return () => clearTimeout(t); }, []);
  const mins = (r: number) => stages.filter((s) => s === r).length * 18.5;
  const fmt = (m: number) => `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, '0')}m`;
  return (
    <Glass radius="24px" className="w-[256px] p-4">
      <div className="flex items-start justify-between">
        <div>
          <Mono className="opacity-45">{sel == null ? 'Sleep' : names[sel]}</Mono>
          <div key={sel ?? 'all'} className="blur-in mt-1 font-dot text-[28px] leading-none tabular-nums">{fmt(sel == null ? stages.length * 18.5 : mins(sel))}</div>
        </div>
        <Moon size={18} style={{ color: ACC }} className="a-breathe" />
      </div>
      <div className="mt-3 flex gap-2">
        <div className="flex flex-col justify-between py-[1px]">
          {names.map((n, r) => <button key={n} onClick={() => setSel(sel === r ? null : r)} className="text-left"><Mono className="!text-[7px] !tracking-[.12em] leading-none" style={{ opacity: sel == null || sel === r ? 0.7 : 0.25, color: sel === r ? ACC : undefined }}>{n}</Mono></button>)}
        </div>
        <div className="grid flex-1 gap-[3px]" style={{ gridTemplateColumns: `repeat(${stages.length}, 1fr)` }}>
          {[0, 1, 2, 3].map((r) => stages.map((s, c) => {
            const lit = s === r, dim = sel != null && sel !== r;
            return <span key={`${r}-${c}`} className="aspect-square rounded-full" style={{ background: lit ? (r === 3 || sel === r ? ACC : 'var(--fg)') : 'color-mix(in srgb, var(--fg) 9%, transparent)', opacity: lit ? (on ? (dim ? 0.18 : r === 3 || sel === r ? 1 : 0.7) : 0) : 1, transform: lit && !on ? 'scale(0)' : `scale(${lit && sel === r ? 1.25 : 1})`, transition: `opacity .4s ${c * 25}ms, transform .5s ${SPRING} ${c * 25}ms, background .3s` }} />;
          }))}
        </div>
      </div>
    </Glass>
  );
}

export const WIDGET_NODES_2: Record<string, ComponentType> = { matrix: MatrixW, ecg: EcgW, world: WorldW, stocks: StocksW, sleep: SleepW };
