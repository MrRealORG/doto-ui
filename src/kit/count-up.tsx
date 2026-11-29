import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

/** Count up — a number eases from 0 to a target, replayable. */
export default function CountUp() {
  const [value, setValue] = useState(0);
  const rafRef = useRef(0);

  const animateTo = (to: number) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const from = 0;
    const dur = 1600;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(from + (to - from) * eased));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => { animateTo(525); return () => cancelAnimationFrame(rafRef.current); }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-end gap-1">
        <span className="font-dot text-[64px] leading-none tabular-nums" style={{ color: 'var(--accent)' }}>{value}</span>
        <span className="mb-2 font-mono text-[12px] uppercase tracking-widest text-white/40">animated</span>
      </div>
      <div className="flex gap-2">
        {[525, 1000, 42, 9999].map((n) => (
          <button
            key={n}
            onClick={() => { animateTo(n); sfx.tick(); }}
            className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] tabular-nums text-white/70 transition-colors hover:text-white"
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'count-up',
  title: 'Count Up',
  group: 'motion',
  desc: 'A number eases up from zero to a target with an ease-out curve — with selectable targets.',
  android: `@Composable
fun CountUp() {
    // Animated counter
}`,
  ios: `struct CountUp: View {
    var body: some View {
        Text("\\(value).formatted().contentTransition(.numericText())
    }
}`,
};
