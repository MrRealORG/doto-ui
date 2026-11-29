import { useEffect, useRef, useState } from 'react';
import { ACC, FAINT } from './tokens';
import type { KitMeta } from './registry';

const NOISE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/=';
const WORDS = ['DOTO UI', 'GLYPH', 'DOT MATRIX', 'INTERFACE', 'TRANSPARENT'];

type Ch = { c: string; done: boolean };

/** Resolves characters left-to-right through random noise, one rAF at a time. */
function useScramble(target: string) {
  const [chars, setChars] = useState<Ch[]>(() => target.split('').map((c) => ({ c, done: true })));
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    current.current = target;
    const len = Math.max(from.length, target.length);
    const plan = Array.from({ length: len }, (_, i) => ({
      from: from[i] ?? '', to: target[i] ?? '',
      start: Math.floor(Math.random() * 8), end: 12 + i * 2 + Math.floor(Math.random() * 10),
    }));
    let frame = 0, raf = 0;
    const tick = () => {
      let done = 0;
      setChars(plan.map((p) => {
        if (frame >= p.end) { done++; return { c: p.to, done: true }; }
        if (frame >= p.start) return { c: p.to === ' ' ? ' ' : NOISE[(Math.random() * NOISE.length) | 0], done: false };
        return { c: p.from, done: true };
      }));
      if (done < plan.length) { frame++; raf = requestAnimationFrame(tick); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return chars;
}

function Scrambled({ text, className = '' }: { text: string; className?: string }) {
  const chars = useScramble(text);
  return (
    <span className={className} aria-label={text}>
      {chars.map((ch, i) => (
        <span key={i} aria-hidden className="inline-block w-[1ch] text-center"
          style={{ color: ch.done ? undefined : ACC, opacity: ch.done ? 1 : 0.75 }}>{ch.c === ' ' ? '\u00a0' : ch.c}</span>
      ))}
    </span>
  );
}

export default function TextScramble() {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2600);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex flex-col items-center gap-5">
      <Scrambled text={WORDS[i]} className="font-dot text-[34px] leading-none" />
      <button onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}
        className="rounded-full px-4 py-2 font-mono text-[11px] tracking-[.14em] transition-colors"
        style={{ background: hover ? ACC : FAINT, color: hover ? '#0a0a0a' : undefined }}>
        <Scrambled text={hover ? 'ACCESS GRANTED' : 'HOVER TO DECODE'} />
      </button>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'scramble', title: 'Text Scramble', group: 'motion',
  desc: 'Words decode letter by letter through random glyphs. Hover the pill to decrypt it.',
  android: `@Composable
fun Scramble(target: String) {
    var shown by remember { mutableStateOf(target) }
    LaunchedEffect(target) {
        val from = shown
        val ends = target.indices.map { 12 + it * 2 + Random.nextInt(10) }
        var frame = 0
        while (frame <= (ends.maxOrNull() ?: 0)) {
            shown = target.mapIndexed { i, c ->
                if (frame >= ends[i] || c == ' ') c else NOISE.random() }.joinToString("")
            frame++; delay(16)
        }
    }
    Text(shown, fontFamily = DotMatrix, fontSize = 34.sp)
}`,
  ios: `struct Scramble: View {
    var target: String
    @State private var shown = ""
    let noise = Array("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/=")
    var body: some View {
        Text(shown).font(.custom("Doto", size: 34)).monospaced()
            .task(id: target) {
                let ends = target.indices.map { _ in Int.random(in: 12...30) }
                for frame in 0...(ends.max() ?? 0) {
                    shown = String(target.enumerated().map { i, c in
                        frame >= ends[i] || c == " " ? c : noise.randomElement()! })
                    try? await Task.sleep(for: .milliseconds(16))
                }
            }
    }
}`,
};
