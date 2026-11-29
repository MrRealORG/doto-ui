import { useEffect, useState } from 'react';
import type { KitMeta } from './registry';

const WORDS = ['DOT MATRIX', 'GLYPH LIGHT', 'MONOCHROME', 'ONE ACCENT'];

export default function SplitText() {
  const [i, setI] = useState(0);
  const [key, setKey] = useState(0);
  useEffect(() => {
    const id = setInterval(() => { setI((v) => (v + 1) % WORDS.length); setKey((k) => k + 1); }, 2400);
    return () => clearInterval(id);
  }, []);
  const word = WORDS[i];

  return (
    <div className="flex flex-col items-center gap-5">
      <div key={key} className="flex select-none" aria-label={word}>
        {word.split('').map((ch, n) => (
          <span key={n} aria-hidden className="inline-block font-dot text-[32px] leading-none"
            style={{
              color: ch === ' ' ? 'transparent' : n % 4 === 3 ? 'var(--accent)' : 'var(--fg)',
              animation: `split-in .62s cubic-bezier(.16,1,.3,1) ${n * 45}ms both`,
              minWidth: ch === ' ' ? 14 : undefined,
            }}>
            {ch}
          </span>
        ))}
      </div>

      {/* the same idea, letters rising from a baseline mask */}
      <div key={`u${key}`} className="flex overflow-hidden">
        {word.split('').map((ch, n) => (
          <span key={n} aria-hidden className="inline-block font-mono text-[13px] tracking-[.2em] text-fg/60"
            style={{ animation: `rise-mask .6s cubic-bezier(.16,1,.3,1) ${n * 40 + 180}ms both` }}>
            {ch === ' ' ? '\u00a0' : ch}
          </span>
        ))}
      </div>

      <span className="font-mono text-[9px] uppercase tracking-[.22em] opacity-40">
        {WORDS.length} lines · auto-cycling
      </span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'split-text', title: 'Split Text', group: 'motion',
  desc: 'Letters stagger in with a rise-from-mask variant underneath. Two easing styles side by side.',
  android: `@Composable
fun SplitText(word: String) {
    Row {
        word.forEachIndexed { n, ch ->
            AnimatedVisibility(visible = true, enter = slideInVertically(
                animationSpec = tween(620, delayMillis = n * 45, easing = FastOutSlowInEasing),
                initialOffsetY = { it }) + fadeIn(tween(620, n * 45))) {
                Text(ch.toString(), fontFamily = DotMatrix, fontSize = 32.sp)
            }
        }
    }
}`,
  ios: `struct SplitText: View {
    var word = "DOT MATRIX"
    @State private var on = false
    var body: some View {
        HStack(spacing: 2) {
            ForEach(Array(word.enumerated()), id: \\.offset) { n, ch in
                Text(String(ch)).font(.custom("Doto", size: 32))
                    .foregroundStyle(n % 4 == 3 ? .red : .primary)
                    .offset(y: on ? 0 : 26)
                    .opacity(on ? 1 : 0)
                    .animation(.spring(duration: 0.62, bounce: 0.15).delay(Double(n) * 0.045), value: on)
            }
        }
        .onAppear { on = true }
    }
}`,
};
