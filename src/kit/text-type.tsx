import { useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

const LINES = [
  'Doto UI speaks in dots.',
  'Monochrome. One accent. No noise.',
  'Glyph interface, live in the browser.',
];

/** Typewriter — types a line out character by character with a blinking caret, then advances. */
export default function TextType() {
  const [line, setLine] = useState(0);
  const [chars, setChars] = useState(0);

  useEffect(() => {
    const text = LINES[line];
    let c = 0;
    let id: number;
    const type = () => {
      c++;
      setChars(c);
      sfx.tick();
      if (c < text.length) {
        id = window.setTimeout(type, 55 + Math.random() * 40);
      } else {
        id = window.setTimeout(() => { setLine((l) => (l + 1) % LINES.length); setChars(0); }, 1400);
      }
    };
    id = window.setTimeout(type, 500);
    return () => clearTimeout(id);
  }, [line]);

  const text = LINES[line];
  const shown = text.slice(0, chars);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex h-[52px] items-center rounded-[26px] px-6" style={{ background: '#070708', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)' }}>
        <span className="font-dot text-[24px] tracking-wide" style={{ color: 'var(--fg)' }}>
          {shown}
          <span className="type-caret" style={{ background: 'var(--accent)' }} />
        </span>
      </div>
      <div className="flex gap-1.5">
        {LINES.map((_, i) => (
          <span key={i} className="h-1.5 rounded-full transition-all duration-300"
            style={{ width: i === line ? 20 : 8, background: i === line ? 'var(--accent)' : 'color-mix(in srgb, var(--fg) 25%, transparent)' }} />
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'text-type',
  title: 'Text Type',
  group: 'motion',
  desc: 'A typewriter types each line out character by character with a blinking caret, then loops.',
  android: `@Composable
fun TextType() {
    // Typewriter effect
}`,
  ios: `struct TextType: View {
    var body: some View {
        Text(typed).font(.custom("Doto", size: 24))
    }
}`,
};
