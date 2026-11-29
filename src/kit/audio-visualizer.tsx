import { useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

const MODES = [
  { id: 'off', label: 'Off', icon: 'moon' as const },
  { id: 'transparency', label: 'Pass-Thru', icon: 'wind' as const },
  { id: 'anc', label: 'Max ANC', icon: 'bolt' as const },
];

export default function AudioVisualizer() {
  const [activeMode, setActiveMode] = useState(2);
  const [eqLevels, setEqLevels] = useState([40, 65, 85, 95, 70, 55, 80, 60, 45, 90, 75, 50]);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setEqLevels((prev) =>
        prev.map((val) => {
          const delta = (Math.random() - 0.5) * 40;
          return Math.max(15, Math.min(100, Math.round(val + delta)));
        })
      );
    }, 120);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const toggleMode = (idx: number) => {
    setActiveMode(idx);
    sfx.click(800 + idx * 120);
  };

  return (
    <div className="w-[280px] p-4 rounded-[26px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DotIcon name="music" className="size-4 text-red-500" />
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/50">Spatial ANC Studio</span>
        </div>
        <button
          onClick={() => {
            setIsPlaying(!isPlaying);
            sfx.pop();
          }}
          className="size-6 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-[10px] font-mono"
        >
          {isPlaying ? 'II' : '▶'}
        </button>
      </div>

      {/* 12-Band Dynamic EQ Visualizer */}
      <div className="h-[70px] w-full bg-black/40 rounded-[18px] p-2.5 flex items-end justify-between gap-1 border border-white/5">
        {eqLevels.map((lvl, idx) => (
          <div key={idx} className="flex-1 h-full flex items-end">
            <div
              className="w-full rounded-full transition-all duration-100"
              style={{
                height: `${isPlaying ? lvl : 10}%`,
                background: idx % 3 === 0 ? 'var(--accent)' : 'rgba(255, 255, 255, 0.75)',
                boxShadow: idx % 3 === 0 ? '0 0 8px rgba(255, 31, 44, 0.6)' : 'none'
              }}
            />
          </div>
        ))}
      </div>

      {/* ANC Noise Mode Selector Buttons */}
      <div className="grid grid-cols-3 gap-1.5">
        {MODES.map((m, idx) => {
          const isSelected = activeMode === idx;
          return (
            <button
              key={m.id}
              onClick={() => toggleMode(idx)}
              className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 border transition-all ${
                isSelected
                  ? 'bg-red-500/15 border-red-500/50 text-white shadow-[0_0_12px_rgba(255,31,44,0.3)]'
                  : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
              }`}
            >
              <DotIcon name={m.icon} className="size-4" />
              <span className="font-mono text-[8px] tracking-wider uppercase font-semibold">
                {m.label}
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
  id: 'audio-visualizer',
  title: 'Spatial Audio Studio',
  group: 'widget',
  desc: '12-band live synthesized audio spectrum equalizer with iOS-style noise cancellation mode switcher.',
  android: `@Composable
fun AudioVisualizer() {
    // 12-band graphic equalizer
}`,
  ios: `struct AudioVisualizer: View {
    // Realtime audio spectrum analyzer
}`
};
