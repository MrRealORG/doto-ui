import { useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

const MODES = [
  { id: 'normal', name: 'Standard', desc: 'Active cooling off', rpm: 0 },
  { id: 'boost', name: 'Glyph Turbo', desc: 'Overclocked cooling', rpm: 4800 },
  { id: 'frost', name: 'Liquid Sub-zero', desc: 'Cryo-chamber active', rpm: 6500 },
];

export default function CryoCooler() {
  const [activeMode, setActiveMode] = useState(1);
  const [temp, setTemp] = useState(24.5);
  const [fanAngle, setFanAngle] = useState(0);

  const cur = MODES[activeMode];

  useEffect(() => {
    const id = setInterval(() => {
      setFanAngle((a) => (a + (cur.rpm > 0 ? cur.rpm / 60 : 0)) % 360);
      setTemp((t) => {
        const target = activeMode === 0 ? 38.2 : activeMode === 1 ? 24.5 : 16.4;
        const diff = target - t;
        return +(t + diff * 0.1).toFixed(1);
      });
    }, 50);
    return () => clearInterval(id);
  }, [activeMode, cur.rpm]);

  const select = (idx: number) => {
    setActiveMode(idx);
    sfx.shutter();
  };

  return (
    <div className="w-[260px] p-4 rounded-[26px] bg-[#0d0d10] border border-white/10 shadow-2xl flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DotIcon name="wind" className="size-5 text-cyan-400" />
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/50">Cryo-Engine</span>
        </div>
        <span className="size-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#38bdf8]" />
      </div>

      {/* Fan & Temp Dial */}
      <div className="flex items-center justify-between px-2 py-1">
        <div className="relative size-16 shrink-0 grid place-items-center">
          {/* Spinning fan graphic */}
          <div 
            className="absolute inset-0 border border-cyan-500/20 rounded-full"
            style={{ transform: `rotate(${fanAngle}deg)` }}
          >
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <span 
                key={deg} 
                className="absolute top-1/2 left-1/2 w-3.5 h-[3px] bg-cyan-400/80 rounded-full origin-left -translate-y-1/2"
                style={{ transform: `rotate(${deg}deg) translateX(4px)` }}
              />
            ))}
          </div>
          <span className="size-4 rounded-full bg-cyan-500/30 border border-cyan-400 shadow-[0_0_12px_#38bdf8]" />
        </div>

        <div className="text-right">
          <div className="font-dot text-[34px] leading-none text-white tracking-wider tabular-nums">
            {temp}°
          </div>
          <span className="font-mono text-[9px] text-cyan-400 tracking-wider">
            {cur.rpm > 0 ? `${cur.rpm} RPM` : 'STANDBY'}
          </span>
        </div>
      </div>

      {/* Mode selectors */}
      <div className="grid grid-cols-3 gap-1.5 pt-1">
        {MODES.map((m, idx) => {
          const isAct = activeMode === idx;
          return (
            <button
              key={m.id}
              onClick={() => select(idx)}
              className={`py-2 px-1 rounded-xl text-center flex flex-col items-center gap-0.5 border transition-all ${
                isAct
                  ? 'bg-cyan-500/15 border-cyan-400/60 text-white shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                  : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
              }`}
            >
              <span className="font-semibold text-[11px] leading-tight">{m.name.split(' ')[0]}</span>
              <span className="font-mono text-[7px] tracking-wider uppercase opacity-60">
                {idx === 0 ? 'Quiet' : idx === 1 ? 'Fast' : 'Max'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'cryo-cooler',
  title: 'Cryo Cooling Unit',
  group: 'widget',
  desc: 'Interactive dot-matrix thermal dissipation widget with variable RPM tachometer fan and real-time core chilling.',
  android: `@Composable
fun CryoCooler() {
    // Tachometer widget
}`,
  ios: `struct CryoCooler: View {
    // Dynamic cooling engine
}`
};
