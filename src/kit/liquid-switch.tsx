import { useState } from 'react';
import { sfx } from '../lib/sfx';
import { ACC, FAINT, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

export default function LiquidSwitch() {
  const [on, setOn] = useState(true);
  const [haptic, setHaptic] = useState(true);

  const toggle = () => {
    const next = !on;
    setOn(next);
    if (next) sfx.on();
    else sfx.off();
    navigator.vibrate?.(12);
  };

  return (
    <div className="flex flex-col items-center gap-5 w-[260px]">
      {/* Primary Switch with Liquid Glass Shell */}
      <div className="flex items-center justify-between w-full p-3 rounded-2xl bg-white/[0.03] border border-line">
        <div className="flex flex-col">
          <span className="text-[13.5px] font-semibold text-fg">Liquid Glass</span>
        </div>

        <button
          role="switch"
          aria-checked={on}
          aria-label="Liquid switch"
          onClick={toggle}
          className="relative h-[36px] w-[66px] rounded-full p-[3px] select-none transition-shadow duration-500"
          style={{
            background: on
              ? `linear-gradient(135deg, color-mix(in srgb, ${ACC} 45%, #18181c) 0%, color-mix(in srgb, ${ACC} 20%, #0e0e10) 100%)`
              : 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
            boxShadow: on
              ? `inset 0 0 0 .5px color-mix(in srgb, ${ACC} 60%, transparent), 0 8px 24px -6px color-mix(in srgb, ${ACC} 50%, transparent)`
              : `inset 0 0 0 .5px ${LINE}, 0 2px 8px rgba(0,0,0,0.4)`,
          }}
        >
          {/* Internal notch markings inside the track */}
          <div className="absolute inset-0 flex items-center justify-around px-4 pointer-events-none opacity-20">
            <span className="w-0.5 h-2 rounded-full bg-white" />
            <span className="w-0.5 h-2 rounded-full bg-white" />
            <span className="w-0.5 h-2 rounded-full bg-white" />
          </div>

          {/* Morphing Liquid Pill Thumb with Specular Sheen */}
          <span
            className="relative block h-[30px] rounded-full shadow-lg"
            style={{
              width: on ? '34px' : '30px',
              transform: `translateX(${on ? '26px' : '0px'})`,
              background: on
                ? '#fafafa'
                : 'linear-gradient(180deg, #ffffff 0%, #d4d4d8 100%)',
              boxShadow: '0 2px 10px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.8)',
              transition: `transform .44s ${SPRING}, width .3s ease`,
            }}
          >
            {/* LED Indicator inside the thumb */}
            <span
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-2 rounded-full"
              style={{
                background: on ? ACC : 'rgba(0,0,0,0.3)',
                boxShadow: on ? `0 0 6px ${ACC}` : 'none',
                transition: 'background-color .3s, box-shadow .3s',
              }}
            />
          </span>
        </button>
      </div>

      {/* Secondary Companion Control */}
      <div className="flex items-center justify-between w-full px-2">
        <span className="text-[12px] text-muted">Haptic Detent</span>
        <button
          onClick={() => {
            setHaptic(!haptic);
            sfx.click(1100);
          }}
          className="px-3 py-1 rounded-full font-mono text-[9px] uppercase tracking-wider transition-all"
          style={{
            background: haptic ? 'color-mix(in srgb, var(--accent) 15%, transparent)' : FAINT,
            color: haptic ? ACC : 'var(--muted)',
            boxShadow: haptic ? `inset 0 0 0 1px color-mix(in srgb, var(--accent) 40%, transparent)` : 'none',
          }}
        >
          {haptic ? 'HAPTIC ON' : 'MUTED'}
        </button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'liquid-switch',
  title: 'Liquid Switch',
  group: 'controls',
  desc: 'iOS 26 liquid glass track with fluid thumb elongation, internal track notches, and dot-matrix LED glow.',
  android: `@Composable
fun LiquidSwitch(checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    val x by animateDpAsState(if (checked) 26.dp else 0.dp, spring(0.55f, Spring.StiffnessMedium))
    val width by animateDpAsState(if (checked) 34.dp else 30.dp, spring(0.4f))
    Box(Modifier.size(66.dp, 36.dp).clip(CircleShape).background(if (checked) Accent.copy(0.4f) else Color(0xFF141416))) {
        Box(Modifier.offset(x = x).size(width, 30.dp).clip(CircleShape).background(Color.White))
    }
}`,
  ios: `struct LiquidSwitch: View {
    @Binding var on: Bool
    var body: some View {
        ZStack(alignment: on ? .trailing : .leading) {
            Capsule().fill(.ultraThinMaterial)
            Circle().fill(.white).frame(width: on ? 34 : 30, height: 30)
                .overlay(Circle().fill(on ? .red : .gray.opacity(0.3)).frame(width: 8))
                .padding(3)
        }
        .frame(width: 66, height: 36)
        .animation(.spring(duration: 0.44, bounce: 0.35), value: on)
        .onTapGesture { on.toggle() }
    }
}`,
};
