import { useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

/** Shimmer sweep across display text — a light band sweeps left to right on a loop. */
export default function ShinyText() {
  const [text, setText] = useState('DOTO UI');

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative overflow-hidden px-2 py-1">
        <span
          className="shiny-sweep select-none font-dot"
          style={{
            fontSize: '48px',
            letterSpacing: '0.04em',
            background: 'linear-gradient(110deg, var(--fg) 20%, #ffffff 40%, var(--accent) 50%, var(--fg) 70%)',
            backgroundSize: '250% 100%',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            animation: 'shiny-sweep 3s linear infinite',
          }}
        >
          {text}
        </span>
      </div>

      <input
        value={text}
        onChange={(e) => { setText(e.target.value.slice(0, 16)); sfx.tick(); }}
        className="w-56 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-center font-mono text-[12px] uppercase tracking-widest text-fg outline-none focus:border-accent"
        aria-label="Shiny text content"
      />

      <div className="flex gap-2">
        {['DOTO UI', 'GLYPH OS', 'MONOCHROME'].map((t) => (
          <button
            key={t}
            onClick={() => { setText(t); sfx.pop(); }}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[9px] uppercase tracking-widest text-white/60 transition-colors hover:text-fg"
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'shiny-text',
  title: 'Shiny Text',
  group: 'motion',
  desc: 'A light band sweeps across display text on a loop — a pure-CSS shimmer with an editable label.',
  android: `@Composable
fun ShinyText() {
    // Shimmer text
}`,
  ios: `struct ShinyText: View {
    var body: some View {
        Text("DOTO UI").font(.custom("Doto", size: 48)).foregroundStyle(
            .linearGradient(colors: [.primary, .white, .red], startPoint: .leading, endPoint: .trailing)
        )
    }
}`,
};
