import { useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

const PALETTES: Record<string, string[]> = {
  Doto: ['#ff1f2c', '#ff7a3c', '#ffd23c', '#ff1f2c'],
  Aurora: ['#00d46a', '#38bdf8', '#a855f7', '#00d46a'],
  Mono: ['#f4f4f2', '#8a8a8a', '#f4f4f2', '#8a8a8a'],
  Ocean: ['#0ea5e9', '#22d3ee', '#38bdf8', '#0ea5e9'],
};

/** Flowing gradient text — the gradient fill scrolls continuously along the glyphs. */
export default function GradientText() {
  const [key, setKey] = useState('Doto');

  const palette = PALETTES[key];
  const stops = palette.map((c, i) => `${c} ${((i / (palette.length - 1)) * 200).toFixed(0)}%`).join(', ');

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="overflow-hidden px-2 py-1">
        <span
          className="gradient-flow select-none font-dot"
          style={{
            fontSize: '44px',
            letterSpacing: '0.04em',
            background: `linear-gradient(90deg, ${stops}, ${palette[0]})`,
            backgroundSize: '200% 100%',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            animation: 'gradient-flow 3.5s linear infinite',
          }}
        >
          FLOWING GRADIENT
        </span>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {Object.keys(PALETTES).map((k) => (
          <button
            key={k}
            onClick={() => { setKey(k); sfx.pop(); }}
            className={`flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-widest transition-colors ${
              key === k ? 'border-fg text-fg' : 'border-white/10 text-white/50 hover:text-fg'
            }`}
          >
            <span className="h-3 w-6 rounded-full" style={{ background: `linear-gradient(90deg, ${PALETTES[k].slice(0, -1).join(', ')})` }} />
            {k}
          </button>
        ))}
      </div>
      <span className="font-mono text-[9px] uppercase tracking-[.2em] text-white/40">flowing gradient fill</span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'gradient-text',
  title: 'Gradient Text',
  group: 'motion',
  desc: 'A gradient fill scrolls continuously along the glyphs — with switchable palettes.',
  android: `@Composable
fun GradientText() {
    // Flowing gradient text
}`,
  ios: `struct GradientText: View {
    var body: some View {
        Text("FLOWING GRADIENT")
            .font(.custom("Doto", size: 44))
            .foregroundStyle(LinearGradient(colors: [.red, .orange, .yellow, .red], startPoint: .leading, endPoint: .trailing))
    }
}`,
};
