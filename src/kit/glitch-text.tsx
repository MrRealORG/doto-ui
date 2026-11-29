import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

const LINES = [
  'GLYPH INTERFACE',
  'DOT MATRIX OS',
];

export default function GlitchText() {
  const [glitch, setGlitch] = useState(false);
  const [line, setLine] = useState(0);
  const holdRef = useRef<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setGlitch(true);
      sfx.click(1600);
      setTimeout(() => setGlitch(false), 320);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  const startHold = () => {
    holdRef.current = window.setTimeout(() => {
      setLine((l) => (l + 1) % LINES.length);
      sfx.shutter();
      setGlitch(true);
      setTimeout(() => setGlitch(false), 400);
    }, 420);
  };
  const endHold = () => { if (holdRef.current) { clearTimeout(holdRef.current); holdRef.current = null; } };
  useEffect(() => endHold, []);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* RGB-split glitch headline */}
      <button onPointerDown={startHold} onPointerUp={endHold} onPointerLeave={endHold}
        onPointerCancel={endHold} onContextMenu={(e) => e.preventDefault()}
        className="group relative block select-none px-2 py-1">
        <span className="relative block font-dot text-[30px] leading-none tracking-[.06em]"
          style={{
            color: glitch ? 'var(--accent)' : 'var(--fg)',
            textShadow: glitch
              ? '-3px 0 rgba(0,200,255,.85), 3px 0 rgba(255,31,44,.85)'
              : 'none',
            transform: glitch ? 'translateX(-1px) skewX(-3deg)' : 'none',
            transition: glitch ? 'none' : 'color .5s, text-shadow .35s, transform .35s',
          }}>
          {LINES[line]}
        </span>
        {/* horizontal slice tear */}
        {glitch && (
          <>
            <span className="pointer-events-none absolute left-0 right-0 h-[3px]"
              style={{ top: '34%', background: 'var(--fg)', transform: 'translateX(-6px)', mixBlendMode: 'difference' }} />
            <span className="pointer-events-none absolute left-0 right-0 h-[2px]"
              style={{ top: '68%', background: 'var(--accent)', transform: 'translateX(7px)' }} />
          </>
        )}
        {/* scanlines overlay */}
        <span className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg, currentColor 0 1px, transparent 1px 3px)', mixBlendMode: 'overlay' }} />
      </button>

      {/* per-character scramble row */}
      <div className="flex gap-[3px]">
        {'DOTO UI'.split('').map((ch, i) => (
          <Scramble key={i} char={ch} idx={i} active={glitch} />
        ))}
      </div>

      <span className="font-mono text-[9px] uppercase tracking-[.22em] opacity-40">
        auto-glitches · hold to swap
      </span>
    </div>
  );
}

function Scramble({ char, idx, active }: { char: string; idx: number; active: boolean }) {
  const [shown, setShown] = useState(char);
  useEffect(() => {
    if (!active) { setShown(char); return; }
    const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*/<>=';
    let n = 0;
    const id = setInterval(() => {
      n++;
      setShown(n > 3 + idx ? char : pool[(Math.random() * pool.length) | 0]);
      if (n > 3 + idx) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [active, char, idx]);
  return (
    <span className="grid h-7 w-[18px] place-items-center rounded-[5px] font-mono text-[13px]"
      style={{
        background: 'color-mix(in srgb, var(--fg) 7%, transparent)',
        color: shown === char ? undefined : 'var(--accent)',
        transform: shown === char ? 'none' : `translateY(${(idx % 2 ? -1 : 1) * 2}px)`,
        transition: 'color .2s, transform .2s',
      }}>{shown}</span>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'glitch-text', title: 'Glitch Text', group: 'motion',
  desc: 'RGB-split tear with scanlines and a per-character scramble decode. Hold to swap lines.',
  android: `@Composable
fun GlitchText(label: String, glitch: Boolean) {
    Text(label, fontFamily = DotMatrix, fontSize = 30.sp, color = if (glitch) Accent else fg,
        style = LocalTextStyle.current.copy(
            shadow = Shadow(if (glitch) Color.Cyan else Color.Transparent, Offset(-3f, 0f), blurRadius = 0f)),
        modifier = Modifier.graphicsLayer {
            translationX = if (glitch) -1f else 0f
            transformOrigin = TransformOrigin(0.5f, 0.5f)
        })
}`,
  ios: `struct GlitchText: View {
    var label: String
    var glitch: Bool
    var body: some View {
        Text(label).font(.custom("Doto", size: 30)).tracking(2)
            .foregroundStyle(glitch ? .red : .primary)
            .overlay(Text(label).font(.custom("Doto", size: 30)).tracking(2)
                .foregroundStyle(.cyan).opacity(glitch ? 0.85 : 0).offset(x: -3))
            .overlay(Text(label).font(.custom("Doto", size: 30)).tracking(2)
                .foregroundStyle(.red).opacity(glitch ? 0.85 : 0).offset(x: 3))
            .offset(x: glitch ? -1 : 0)
    }
}`,
};
