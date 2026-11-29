import { useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

const CHANNELS = [
  { id: '1', title: 'Main Call Audio', speaker: 'Earpiece + Bottom', icon: 'phone' as const, vol: 85 },
  { id: '2', title: 'Media & Playback', speaker: 'Dual Stereo', icon: 'music' as const, vol: 60 },
  { id: '3', title: 'System Haptics', speaker: 'Taptic Coil', icon: 'bell' as const, vol: 100 },
];

export default function AudioRouteHub() {
  const [channels, setChannels] = useState(CHANNELS);

  const updateVol = (id: string, val: number) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === id ? { ...c, vol: val } : c))
    );
    sfx.tick();
  };

  return (
    <div className="w-[280px] p-4 rounded-[26px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DotIcon name="music" className="size-4 text-white/80" />
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/50">Audio Matrix Router</span>
        </div>
        <span className="font-mono text-[9px] text-white/40">3 Channels</span>
      </div>

      {/* Channel Sliders */}
      <div className="space-y-3">
        {channels.map((chan) => (
          <div key={chan.id} className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2 text-white/90">
                <DotIcon name={chan.icon} className="size-3 text-red-500" />
                <span className="font-semibold">{chan.title}</span>
              </div>
              <span className="font-mono text-[10px] text-white/50">{chan.vol}%</span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="100"
                value={chan.vol}
                onChange={(e) => updateVol(chan.id, +e.target.value)}
                className="w-full accent-red-500 cursor-pointer h-1.5 bg-white/10 rounded-full"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'audio-route-hub',
  title: 'Hardware Audio Routing Hub',
  group: 'controls',
  desc: 'Multi-channel audio mixing board managing simultaneous earpiece, stereo and haptic transducer volume levels.',
  android: `@Composable
fun AudioRouteHub() {
    // Audio mixer
}`,
  ios: `struct AudioRouteHub: View {
    // Audio mixer
}`
};
