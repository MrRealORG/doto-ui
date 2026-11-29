import { useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

export default function SolarCompass() {
  const [angle, setAngle] = useState(135);
  const [elev, setElev] = useState(42);
  const [isLive, setIsLive] = useState(true);

  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      setAngle((a) => (a + 1) % 360);
      const sine = Math.sin((angle * Math.PI) / 180);
      setElev(Math.round(30 + sine * 35));
    }, 150);
    return () => clearInterval(interval);
  }, [isLive, angle]);

  const scrub = (delta: number) => {
    setIsLive(false);
    setAngle((a) => (a + delta + 360) % 360);
    sfx.tick();
  };

  return (
    <div className="w-[260px] p-4 rounded-[26px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DotIcon name="sun" className="size-4 text-amber-400" />
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/50">Solar Azimuth</span>
        </div>
        <button
          onClick={() => {
            setIsLive(!isLive);
            sfx.pop();
          }}
          className={`px-2 py-0.5 rounded-full font-mono text-[8px] uppercase tracking-wider transition-all ${
            isLive ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'bg-white/5 text-white/40'
          }`}
        >
          {isLive ? 'Live Orbit' : 'Manual'}
        </button>
      </div>

      {/* Solar Dial */}
      <div className="relative size-[140px] m-auto flex items-center justify-center">
        {/* Outer compass ring with ticks */}
        <div className="absolute inset-0 border border-white/10 rounded-full flex items-center justify-center">
          <span className="absolute top-1 text-[8px] font-mono text-white/40">N</span>
          <span className="absolute bottom-1 text-[8px] font-mono text-white/40">S</span>
          <span className="absolute right-1.5 text-[8px] font-mono text-white/40">E</span>
          <span className="absolute left-1.5 text-[8px] font-mono text-white/40">W</span>
        </div>

        {/* Orbit track */}
        <div className="absolute size-[100px] border border-dashed border-amber-500/30 rounded-full" />

        {/* Sun planet indicator moving on orbit */}
        <div
          className="absolute size-[100px] pointer-events-none transition-transform duration-100"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 size-4 rounded-full bg-amber-400 shadow-[0_0_12px_#fbbf24] flex items-center justify-center">
            <span className="size-1 rounded-full bg-white" />
          </div>
        </div>

        {/* Center readouts */}
        <div className="text-center z-10">
          <span className="font-dot text-[26px] leading-none text-white tabular-nums block">
            {angle}°
          </span>
          <span className="font-mono text-[9px] text-amber-400 block mt-1 tracking-wider">
            {elev}° ALT
          </span>
        </div>
      </div>

      {/* Manual Stepper Controls */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          onClick={() => scrub(-15)}
          className="flex-1 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 font-mono text-[10px] transition-all"
        >
          -15° East
        </button>
        <button
          onClick={() => scrub(15)}
          className="flex-1 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 font-mono text-[10px] transition-all"
        >
          +15° West
        </button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'solar-compass',
  title: 'Solar Orbit Compass',
  group: 'widget',
  desc: 'Real-time solar celestial tracker mapping solar azimuth and elevation with manual orbital step scrubber.',
  android: `@Composable
fun SolarCompass() {
    // Solar azimuth dial
}`,
  ios: `struct SolarCompass: View {
    // Sun position tracking compass
}`
};
