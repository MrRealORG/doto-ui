import { useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

/** Blur reveal — the display word blurs in from soft focus to sharp, on demand. */
export default function BlurText() {
  const [on, setOn] = useState(true);

  const replay = () => { setOn(false); sfx.tick(); requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex h-[56px] items-center overflow-hidden">
        <span
          className="select-none font-dot"
          style={{
            fontSize: '46px',
            letterSpacing: '0.05em',
            color: 'var(--fg)',
            filter: on ? 'blur(0px)' : 'blur(14px)',
            opacity: on ? 1 : 0,
            transform: on ? 'scale(1)' : 'scale(1.08)',
            transition: 'filter 0.9s cubic-bezier(.16,1,.3,1), opacity 0.7s ease, transform 0.9s cubic-bezier(.16,1,.3,1)',
          }}
        >
          BLUR REVEAL
        </span>
      </div>
      <button
        onClick={replay}
        className="rounded-full border border-white/10 bg-white/5 px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-white/60 transition-colors hover:text-white"
      >
        Replay reveal
      </button>
      <span className="font-mono text-[9px] uppercase tracking-[.2em] text-white/40">soft focus to sharp</span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'blur-text',
  title: 'Blur Reveal',
  group: 'motion',
  desc: 'A display word resolves from soft blur to sharp focus with a subtle scale, on demand.',
  android: `@Composable
fun BlurReveal() {
    // Blur-to-sharp reveal
}`,
  ios: `struct BlurReveal: View {
    var body: some View {
        Text("BLUR REVEAL").font(.custom("Doto", size: 46)).blur(radius: blurred ? 14 : 0)
    }
}`,
};
