import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { WIDGET_COUNT } from '../../lib/wcode';
import { COMPONENT_COUNT } from '../../lib/ccode';
import { ramp } from './scenes';

/** SCENE 6 — 3D Z-space widget pop-out with live clock, ring and wave pad. */
export default function SceneWidgets({ t }: { t: number }) {
  const flash = ramp(t, 0, 400);
  const layers = ramp(t, 400, 2000);
  const showClock = ramp(t, 1200, 1800);
  const showRing = ramp(t, 1500, 2100);
  const showWave = ramp(t, 1800, 2400);
  const copy = ramp(t, 2300, 2900);
  const done = ramp(t, 3600, 4100);
  const [secs, setSecs] = useState(0);
  const dots = Array.from({ length: 16 }, (_, i) => 0.2 + Math.abs(Math.sin(i * 0.7)) * 0.8);

  useEffect(() => {
    if (showClock < 0.5) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [showClock]);
  const clock = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  return (
    <div className="relative grid h-full w-full place-items-center" style={{ perspective: 1000 }}>
      <div className="absolute inset-x-0 top-[11%] text-center font-dot"
        style={{ fontSize: 'clamp(18px,3vw,34px)', color: '#fff', opacity: flash * (1 - ramp(t, 500, 900)) }}>
        Live interactive widgets
      </div>

      <div className="relative flex h-[280px] w-full items-center justify-center">
        {[
          { label: '02 · Widgets', count: WIDGET_COUNT, i: 0 },
          { label: '03 · Components', count: COMPONENT_COUNT, i: 1 },
        ].map((c) => (
          <div key={c.label} className="absolute"
            style={{ transform: `translateX(${(c.i - 0.5) * 250}px) translateZ(${((1 - layers) * -200).toFixed(1)}px) translateY(${((1 - layers) * 60 + Math.sin(t / 800 + c.i * 1.5) * 4).toFixed(1)}px)`,
              opacity: layers, zIndex: 2 - c.i }}>
            <div className="w-[180px] rounded-2xl border border-white/10 p-3 backdrop-blur-[20px]"
              style={{ background: 'rgba(18,18,18,.7)', boxShadow: '0 30px 60px -30px rgba(0,0,0,.9)' }}>
              <div className="flex items-center justify-between">
                <span className="font-dot text-[12px] text-white">{c.label}</span>
                <span className="size-1.5 rounded-full" style={{ background: '#ff1e1e', boxShadow: '0 0 6px #ff1e1e' }} />
              </div>
              <div className="mt-1 font-mono text-[9.5px] text-[#888]">{c.count} pieces</div>
            </div>
          </div>
        ))}

        <div className="absolute z-10 w-[min(280px,72vw)] overflow-hidden rounded-[24px] border border-white/10 p-4 backdrop-blur-[20px]"
          style={{ background: 'rgba(18,18,18,.82)', transform: `translateZ(${((layers - 1) * -180).toFixed(1)}px) translateY(${(Math.sin(t / 900) * 3).toFixed(1)}px)`,
            boxShadow: '0 50px 80px -30px rgba(0,0,0,.95)' }}>
          <div className="flex items-center justify-between">
            <span className="font-dot text-[26px] leading-none tabular-nums text-white">{showClock > 0.5 ? clock : '00:00'}</span>
            <span className="size-2 rounded-full" style={{ background: '#ff1e1e', boxShadow: '0 0 6px #ff1e1e' }} />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="relative size-10">
              <svg viewBox="0 0 44 44" className="size-full -rotate-90">
                <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="3.5" />
                <circle cx="22" cy="22" r="18" fill="none" stroke="#ff1e1e" strokeWidth="3.5" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 18} strokeDashoffset={2 * Math.PI * 18 * (1 - showRing * 0.8)}
                  style={{ transition: 'stroke-dashoffset 1s ease', filter: 'drop-shadow(0 0 3px #ff1e1e)' }} />
              </svg>
              <div className="absolute inset-0 grid place-items-center"><Zap size={12} color="#ff1e1e" fill="#ff1e1e" /></div>
            </div>
            <div className="text-[10px] font-medium text-white/70">Audio ring</div>
          </div>
          <div className="mt-2 flex h-[40px] items-end gap-[2.5px]" aria-hidden>
            {dots.map((h, i) => (
              <span key={i} className="flex-1 origin-bottom rounded-full"
                style={{ height: '100%', background: i % 4 === 0 ? '#ff1e1e' : 'rgba(255,255,255,.5)', transform: `scaleY(${showWave > 0.3 ? h : 0.1})`,
                  animation: showWave > 0.5 ? `eq ${0.6 + (i % 5) * 0.1}s ease-in-out ${i * 0.07}s infinite alternate` : 'none' }} />
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-black"
              style={{ opacity: copy, transform: `scale(${copy > 0 ? 1 : 0.94})` }}>
              {copy > 0.6 ? <>Copied</> : <>Copy</>}
            </span>
            <span className="rounded-full border border-white/15 px-3.5 py-1.5 text-[11px] font-medium text-white/70"
              style={{ opacity: done, transform: `scale(${done > 0 ? 1 : 0.94})` }}>
              {done > 0.6 ? 'Done' : 'Done'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
