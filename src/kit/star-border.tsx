import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

const SIZE = 200;

/** Classic "star border" — a conic gradient rotated behind a masked shape. */
export default function StarBorder() {
  const ref = useRef<HTMLDivElement>(null);
  const [speed, setSpeed] = useState(4);

  useEffect(() => {
    let raf = 0, a = 0, visible = true, running = false;
    const spin = () => {
      if (!visible) { running = false; return; }
      raf = requestAnimationFrame(spin);
      a = (a + (360 / (speed * 60))) % 360;
      ref.current?.style.setProperty('--rot', `${a}deg`);
    };
    const start = () => { if (!running && visible) { running = true; raf = requestAnimationFrame(spin); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); });
    io.observe(ref.current!); start();
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [speed]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div ref={ref} className="relative rounded-[26px] p-[1.5px] overflow-hidden"
        style={{ width: SIZE, height: 128, ['--rot' as string]: '0deg' }}>
        {/* rotating light ring, clipped to a hairline border */}
        <span className="absolute inset-[-120%]"
          style={{
            background: `conic-gradient(from var(--rot), transparent 0deg, transparent 130deg, color-mix(in srgb, var(--accent) 90%, transparent) 168deg, #fff 180deg, color-mix(in srgb, var(--accent) 90%, transparent) 192deg, transparent 230deg)`,
            animation: 'none',
          }} />
        {/* inner face sits above the ring, leaving only the edge glowing */}
        <div className="absolute inset-[1.5px] rounded-[24.5px] overflow-hidden"
          style={{ background: 'var(--surface)' }}>
          {/* inner echo ring, slower + fainter */}
          <span className="absolute inset-[-140%] opacity-40"
            style={{
              background: `conic-gradient(from calc(var(--rot) * -1), transparent 0deg, transparent 150deg, color-mix(in srgb, var(--fg) 55%, transparent) 180deg, transparent 210deg)`,
            }} />
          <div className="relative grid h-full place-items-center text-center">
            <div>
              <div className="font-dot text-[19px] leading-none">Star Border</div>
              <div className="mt-1.5 font-mono text-[8.5px] uppercase tracking-[.22em] opacity-40">{speed}s / rev</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {[2, 4, 7, 12].map((s) => (
          <button key={s} onClick={() => { setSpeed(s); sfx.tick(); }}
            className="spring rounded-full px-2.5 py-1 font-mono text-[9px]"
            style={{ background: speed === s ? 'var(--fg)' : 'color-mix(in srgb, var(--fg) 8%, transparent)', color: speed === s ? 'var(--bg)' : undefined }}>
            {s}s
          </button>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'star-border', title: 'Star Border', group: 'motion',
  desc: 'A conic light ring rotated by rAF behind a hairline mask, with a slower counter-rotating echo.',
  android: `@Composable
fun StarBorder() {
    val angle by rememberInfiniteTransition().animateFloat(0f, 360f,
        infiniteRepeatable(tween(4000, easing = LinearEasing)))
    Box(Modifier.size(200.dp, 128.dp).clip(RoundedCornerShape(26.dp))) {
        Box(Modifier.matchParentSize().rotate(angle).background(
            Brush.sweepGradient(listOf(Color.Transparent, Color.Transparent,
                Accent, Color.White, Accent, Color.Transparent))))
        Box(Modifier.padding(1.5.dp).matchParentSize().clip(RoundedCornerShape(24.5.dp))
            .background(Surface), contentAlignment = Alignment.Center) {
            Text("Star Border", fontFamily = DotMatrix, fontSize = 19.sp) }
    }
}`,
  ios: `struct StarBorder: View {
    @State private var angle = 0.0
    var body: some View {
        ZStack {
            AngularGradient(colors: [.clear, .clear, .red, .white, .red, .clear],
                center: .center, startAngle: .degrees(angle), endAngle: .degrees(angle + 360))
            RoundedRectangle(cornerRadius: 24.5).fill(.regularMaterial).padding(1.5)
            Text("Star Border").font(.custom("Doto", size: 19))
        }
        .frame(width: 200, height: 128)
        .clipShape(RoundedRectangle(cornerRadius: 26))
        .onAppear { withAnimation(.linear(duration: 4).repeatForever(autoreverses: false)) { angle = 360 } }
    }
}`,
};
