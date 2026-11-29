import { useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

const SCENES = [
  { id: 'focus', name: 'Work Studio', temp: '4200K', brightness: 80, active: true },
  { id: 'cinema', name: 'Cinema Glow', temp: '2700K', brightness: 35, active: false },
  { id: 'night', name: 'Sub-OLED', temp: '1900K', brightness: 12, active: false },
  { id: 'party', name: 'Neon Glyph', temp: 'RGB', brightness: 100, active: false },
];

export default function SmartLumens() {
  const [scenes, setScenes] = useState(SCENES);
  const [masterOn, setMasterOn] = useState(true);

  const toggleScene = (id: string) => {
    setScenes((prev) =>
      prev.map((s) => ({
        ...s,
        active: s.id === id ? !s.active : false,
      }))
    );
    sfx.click(850);
  };

  const toggleMaster = () => {
    if (masterOn) {
      sfx.off();
    } else {
      sfx.on();
    }
    setMasterOn(!masterOn);
  };

  const activeScene = scenes.find((s) => s.active);

  return (
    <div className="w-[260px] p-4 rounded-[26px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DotIcon name="sun" className="size-4 text-amber-400" />
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/50">Smart Lumens</span>
        </div>
        <button
          onClick={toggleMaster}
          className={`size-6 rounded-full border transition-all flex items-center justify-center ${
            masterOn ? 'bg-amber-400 border-amber-300 text-black shadow-[0_0_10px_#fbbf24]' : 'bg-white/5 border-white/10 text-white/40'
          }`}
        >
          <span className="text-[10px] font-bold">●</span>
        </button>
      </div>

      {/* Main Lighting Card */}
      <div
        className="p-3.5 rounded-[18px] border transition-all duration-300 relative overflow-hidden"
        style={{
          background: masterOn && activeScene ? 'linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(12, 12, 14, 0.9) 100%)' : '#141417',
          borderColor: masterOn && activeScene ? 'rgba(251, 191, 36, 0.3)' : 'rgba(255, 255, 255, 0.05)'
        }}
      >
        <div className="flex justify-between items-start">
          <div>
            <span className="text-[14px] font-semibold text-white block">
              {masterOn && activeScene ? activeScene.name : 'All Lights Muted'}
            </span>
            <span className="font-mono text-[9px] text-amber-400 mt-0.5 block">
              {masterOn && activeScene ? `${activeScene.temp} · ${activeScene.brightness}%` : 'Standby'}
            </span>
          </div>
          <span
            className="size-3 rounded-full transition-all duration-300"
            style={{
              background: masterOn && activeScene ? '#fbbf24' : '#3f3f46',
              boxShadow: masterOn && activeScene ? '0 0 12px #fbbf24' : 'none'
            }}
          />
        </div>

        {/* Ambient glow bar */}
        <div className="mt-3 h-1.5 w-full bg-black/40 rounded-full overflow-hidden p-0.5 border border-white/5">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: masterOn && activeScene ? `${activeScene.brightness}%` : '0%',
              background: '#fbbf24',
              boxShadow: '0 0 8px #fbbf24'
            }}
          />
        </div>
      </div>

      {/* 4 Preset Scene Chips */}
      <div className="grid grid-cols-2 gap-1.5">
        {scenes.map((s) => {
          const isAct = masterOn && s.active;
          return (
            <button
              key={s.id}
              onClick={() => toggleScene(s.id)}
              className={`p-2 rounded-xl text-left border transition-all ${
                isAct
                  ? 'bg-amber-400/15 border-amber-400/50 text-white shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                  : 'bg-white/5 border-white/5 text-white/50 hover:bg-white/10'
              }`}
            >
              <div className="text-[11px] font-medium truncate">{s.name}</div>
              <div className="font-mono text-[8px] text-white/40">{s.brightness}%</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'smart-lumens',
  title: 'Smart Lumens Lighting',
  group: 'widget',
  desc: 'Smart-home lighting studio with Kelvin temperature presets and ambient glow levels.',
  android: `@Composable
fun SmartLumens() {
    // Smart lighting controller
}`,
  ios: `struct SmartLumens: View {
    // HomeKit smart light widget
}`
};
