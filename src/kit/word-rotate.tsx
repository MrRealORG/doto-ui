import { useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

const WORDS = ['MONOCHROME', 'GLYPH OS', 'DOT MATRIX', 'DOTO UI', 'TRANSPARENT', 'LED ARRAY'];

/** Word rotator — a display word flips out, the next flips in, on a loop. */
export default function WordRotate() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIdx((i) => (i + 1) % WORDS.length), 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-[52px] overflow-hidden" style={{ perspective: 600 }}>
        <span
          key={idx}
          className="word-flip-in select-none font-dot"
          style={{ fontSize: '40px', letterSpacing: '0.05em', color: 'var(--fg)' }}
        >
          {WORDS[idx]}
        </span>
      </div>

      <div className="flex gap-1.5">
        {WORDS.map((_, i) => (
          <button
            key={i}
            onClick={() => { setIdx(i); sfx.tick(); }}
            className="h-1.5 rounded-full transition-all duration-300"
            style={{ width: i === idx ? 22 : 8, background: i === idx ? 'var(--accent)' : 'color-mix(in srgb, var(--fg) 25%, transparent)' }}
            aria-label={`Show word ${i + 1}`}
            aria-pressed={i === idx}
          />
        ))}
      </div>
      <span className="font-mono text-[9px] uppercase tracking-[.2em] text-white/40">auto-rotating display</span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'word-rotate',
  title: 'Word Rotate',
  group: 'motion',
  desc: 'A display word flips out and the next flips in on a timer — with manual dot selectors.',
  android: `@Composable
fun WordRotate() {
    // Rotating word
}`,
  ios: `struct WordRotate: View {
    var body: some View {
        Text("MONOCHROME").font(.custom("Doto", size: 40)).transition(.asymmetric(insertion: .flip, removal: .flip))
    }
}`,
};
