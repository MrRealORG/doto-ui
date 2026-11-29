import { useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';
import { ACC, FAINT, LINE } from './tokens';
import type { KitMeta } from './registry';

const PROFILES = [
  { id: 'glyph', name: 'Glyph Red', underglow: '#ff1f2c' },
  { id: 'chicklet', name: 'iOS Chicklet', underglow: '#ffffff' },
  { id: 'cyber', name: 'Cyber Cyan', underglow: '#38bdf8' },
];

export default function MechanicalKeycap() {
  const [profile, setProfile] = useState(0);
  const [activeKey, setActiveKey] = useState('CMD');
  const [isPressed, setIsPressed] = useState(false);
  const [underglow, setUnderglow] = useState(true);
  const [pressCount, setPressCount] = useState(42);

  const cur = PROFILES[profile];

  const press = (keyName: string) => {
    setActiveKey(keyName);
    setIsPressed(true);
    setPressCount((c) => c + 1);
    sfx.click(1400);

    setTimeout(() => {
      setIsPressed(false);
      sfx.tick();
    }, 120);
  };

  // Listen to physical keyboard events!
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      let label = e.key.toUpperCase();
      if (label === ' ') label = 'SPACE';
      if (label === 'META') label = 'CMD';
      if (label.length > 5) label = label.slice(0, 5);
      press(label);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="w-[280px] p-5 rounded-[28px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col items-center gap-5">
      {/* Header */}
      <div className="flex items-center justify-between w-full">
        <div>
          <span className="text-[13.5px] font-semibold text-fg tracking-tight">Mechanical Keycap</span>
        </div>
        <button
          onClick={() => {
            setUnderglow(!underglow);
            sfx.pop();
          }}
          className="size-7 rounded-full flex items-center justify-center border transition-all"
          style={{
            background: underglow ? 'color-mix(in srgb, var(--accent) 15%, transparent)' : FAINT,
            borderColor: underglow ? 'color-mix(in srgb, var(--accent) 40%, transparent)' : LINE,
            color: underglow ? ACC : 'var(--muted)',
          }}
        >
          <span className="text-[10px] font-bold">LED</span>
        </button>
      </div>

      {/* 3D Keycap Stage */}
      <div className="relative py-2 flex items-center justify-center">
        {/* LED Underglow spill */}
        <div
          className="absolute inset-0 rounded-3xl blur-xl transition-opacity duration-300 pointer-events-none"
          style={{
            background: cur.underglow,
            opacity: underglow ? (isPressed ? 0.7 : 0.25) : 0,
            transform: isPressed ? 'scale(1.2)' : 'scale(1)',
          }}
        />

        {/* 3D Mechanical Keycap Body */}
        <div
          onPointerDown={() => press(activeKey)}
          className="relative size-[100px] rounded-[24px] cursor-pointer select-none transition-transform duration-75 group"
          style={{
            transform: isPressed
              ? 'translateY(5px) scale(0.96)'
              : 'translateY(0px) scale(1)',
          }}
        >
          {/* Base bottom bezel shadow */}
          <div
            className="absolute inset-0 rounded-[24px] bg-[#1a1a1e] shadow-[0_12px_24px_rgba(0,0,0,0.8)] border border-white/10"
            style={{
              transform: 'translateY(6px)',
            }}
          />

          {/* Top Keycap surface */}
          <div
            className="relative size-full rounded-[24px] flex flex-col items-center justify-center p-3 border transition-colors"
            style={{
              background:
                profile === 0
                  ? 'linear-gradient(145deg, #18181c 0%, #0d0d10 100%)'
                  : profile === 1
                  ? 'linear-gradient(145deg, #24242a 0%, #16161a 100%)'
                  : 'linear-gradient(145deg, #0e1e28 0%, #081016 100%)',
              borderColor: isPressed
                ? cur.underglow
                : 'rgba(255, 255, 255, 0.16)',
              boxShadow: isPressed
                ? `inset 0 2px 4px rgba(0,0,0,0.6), 0 0 14px ${cur.underglow}44`
                : 'inset 0 1px 1px rgba(255,255,255,0.25), 0 4px 8px rgba(0,0,0,0.5)',
            }}
          >
            {/* Legend label in Nothing OS Dot font */}
            <span
              className="font-dot text-[22px] tracking-wider leading-none transition-colors"
              style={{
                color: isPressed ? cur.underglow : '#ffffff',
                textShadow: isPressed ? `0 0 10px ${cur.underglow}` : 'none',
              }}
            >
              {activeKey}
            </span>

            {/* Micro subtitle indicator */}
            <span className="font-mono text-[8px] text-white/40 tracking-[.2em] mt-1.5 uppercase">
              {profile === 0 ? 'DOTO' : profile === 1 ? 'CHERRY' : 'CYBER'}
            </span>
          </div>
        </div>
      </div>

      {/* Profile & Live Hardware Key Detector info */}
      <div className="flex items-center justify-between w-full pt-1 border-t border-line/60">
        <div className="flex items-center gap-1.5">
          {PROFILES.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => {
                setProfile(idx);
                sfx.pop();
              }}
              className={`px-2.5 py-1 rounded-full font-mono text-[9px] uppercase tracking-wider transition-all ${
                profile === idx
                  ? 'bg-white text-black font-semibold'
                  : 'bg-white/5 text-white/40 hover:text-white'
              }`}
            >
              {p.name.split(' ')[0]}
            </button>
          ))}
        </div>

        <span className="font-mono text-[9px] text-white/40 tabular-nums">
          {pressCount} clicks
        </span>
      </div>

      <span className="font-mono text-[8px] text-white/30 -mt-2 tracking-wider uppercase text-center">
        Type on physical keyboard or click to press
      </span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'mechanical-keycap',
  title: 'Mechanical Keycap Button',
  group: 'controls',
  desc: '3D mechanical keyboard switch button with key travel, LED underglow, physical keyboard detection, and dual-transient clack sound.',
  android: `@Composable
fun MechanicalKeycap() {
    // 3D tactile keycap
}`,
  ios: `struct MechanicalKeycap: View {
    // 3D interactive keycap
}`
};
