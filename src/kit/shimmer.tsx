import { useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

/** Skeleton shimmer — a light band sweeps across placeholder blocks, then loads into real content. */
export default function Shimmer() {
  const [loaded, setLoaded] = useState(false);

  const reset = () => { setLoaded(false); sfx.tick(); setTimeout(() => setLoaded(true), 1600); };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-[300px] rounded-[26px] p-5" style={{ background: '#0b0b0d', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)' }}>
        {loaded ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full" style={{ background: 'var(--accent)' }}>
                <span className="font-dot text-sm text-[#0a0a0a]">RH</span>
              </span>
              <div className="flex-1">
                <div className="text-[13px] font-semibold text-white/90">RealHackers</div>
                <div className="font-mono text-[9px] uppercase tracking-widest text-white/40">System Architect</div>
              </div>
              <span className="rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest" style={{ background: 'color-mix(in srgb, var(--accent) 16%, transparent)', color: 'var(--accent)' }}>
                Loaded
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[12, 24, 36].map((n) => (
                <div key={n} className="flex flex-col items-center gap-1 rounded-xl p-3" style={{ background: 'var(--soft)' }}>
                  <span className="font-dot text-lg" style={{ color: 'var(--accent)' }}>{n}</span>
                  <span className="font-mono text-[8px] uppercase tracking-widest text-white/40">stat</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="shimmer-block size-11 shrink-0 rounded-full" />
              <div className="flex-1">
                <span className="shimmer-block block h-3 w-1/2 rounded-full" />
                <span className="shimmer-block mt-2 block h-2 w-1/3 rounded-full" />
              </div>
              <span className="shimmer-block h-5 w-14 shrink-0 rounded-full" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => <span key={i} className="shimmer-block h-14 rounded-xl" />)}
            </div>
          </div>
        )}
      </div>
      <button
        onClick={reset}
        className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 font-mono text-[9px] uppercase tracking-widest text-white/60 transition-colors hover:text-white"
      >
        Re-run shimmer
      </button>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'shimmer',
  title: 'Shimmer Loader',
  group: 'motion',
  desc: 'A light band sweeps across skeleton blocks, then the layout resolves into real content.',
  android: `@Composable
fun Shimmer() {
    // Skeleton shimmer
}`,
  ios: `struct Shimmer: View {
    var body: some View {
        // Shimmering skeleton placeholder
    }
}`,
};
