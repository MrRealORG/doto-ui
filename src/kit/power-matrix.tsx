import { useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

const APPS = [
  { name: 'Terminal', usage: 38, color: '#ff1f2c', icon: 'bolt' as const },
  { name: 'Safari', usage: 28, color: '#3b82f6', icon: 'wind' as const },
  { name: 'Figma', usage: 22, color: '#a855f7', icon: 'sun' as const },
  { name: 'System', usage: 12, color: '#71717a', icon: 'moon' as const },
];

export default function PowerMatrix() {
  const [level, setLevel] = useState(84);
  const [isCharging, setIsCharging] = useState(false);
  const [watts, setWatts] = useState(45);

  useEffect(() => {
    if (!isCharging) return;
    const id = setInterval(() => {
      setLevel((l) => (l >= 100 ? 100 : l + 1));
      setWatts(45 + Math.floor(Math.random() * 8));
    }, 1000);
    return () => clearInterval(id);
  }, [isCharging]);

  const toggleCharge = () => {
    setIsCharging(!isCharging);
    sfx.shutter();
  };

  return (
    <div className="w-[260px] p-4 rounded-[26px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DotIcon name="battery" className="size-4 text-emerald-400" />
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/50">Glyph Power Hub</span>
        </div>
        <button
          onClick={toggleCharge}
          className={`px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 ${
            isCharging ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-white/5 text-white/40'
          }`}
        >
          {isCharging && <span className="size-1.5 rounded-full bg-emerald-400 animate-ping" />}
          {isCharging ? `${watts}W Fast` : 'Battery'}
        </button>
      </div>

      {/* Main Charge Ring with segmented dots */}
      <div className="flex items-center justify-between px-2">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="font-dot text-[38px] leading-none text-white tabular-nums">
              {level}
            </span>
            <span className="font-mono text-xs text-white/50">%</span>
          </div>
          <span className="font-mono text-[9px] text-emerald-400 block mt-1 tracking-wider">
            {isCharging ? '~32m to Full' : '8h 42m Remaining'}
          </span>
        </div>

        {/* 10-Cell Stack Indicator */}
        <div className="flex items-center gap-1 bg-black/40 p-1.5 rounded-xl border border-white/5">
          {Array.from({ length: 8 }).map((_, i) => {
            const isFilled = i < Math.floor(level / 12.5);
            return (
              <span
                key={i}
                className="w-2 h-7 rounded-sm transition-all duration-300"
                style={{
                  background: isFilled ? (isCharging ? '#00d46a' : 'var(--accent)') : 'rgba(255,255,255,0.08)',
                  boxShadow: isFilled && isCharging ? '0 0 8px #00d46a' : 'none',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* App drain breakdown */}
      <div className="space-y-1.5 pt-1 border-t border-white/5">
        <div className="flex justify-between text-[9px] font-mono text-white/40 uppercase">
          <span>Top Consumers</span>
          <span>Drain Rate</span>
        </div>
        {APPS.map((app) => (
          <div key={app.name} className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-1.5 text-white/80">
              <span className="size-1.5 rounded-full" style={{ background: app.color }} />
              <span>{app.name}</span>
            </div>
            <span className="font-mono text-[10px] text-white/40">{app.usage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'power-matrix',
  title: 'Power Matrix & Battery Hub',
  group: 'widget',
  desc: 'Real-time wattage power distribution monitor with hardware 8-cell LED bar and application drain telemetry.',
  android: `@Composable
fun PowerMatrix() {
    // Battery monitoring telemetry
}`,
  ios: `struct PowerMatrix: View {
    // Battery and power consumption hub
}`
};
