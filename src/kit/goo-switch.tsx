import { useState } from 'react';
import { sfx } from '../lib/sfx';
import { ACC, FAINT, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

export default function GooSwitch() {
  const [active, setActive] = useState(true);
  const [variant, setVariant] = useState(false);

  const togglePrimary = () => {
    const next = !active;
    setActive(next);
    if (next) sfx.on();
    else sfx.off();
    navigator.vibrate?.(10);
  };

  const toggleSecondary = () => {
    const next = !variant;
    setVariant(next);
    sfx.pop();
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* SVG Metaball Goo Filter Definition */}
      <svg className="absolute -top-[9999px] left-0 pointer-events-none" width="0" height="0">
        <defs>
          <filter id="goo-filter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.2" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Main Liquid Goo Switch */}
      <div className="flex items-center gap-4">
        <button
          role="switch"
          aria-checked={active}
          aria-label="Goo switch"
          onClick={togglePrimary}
          className="relative h-[44px] w-[82px] rounded-full p-1 transition-all duration-300"
          style={{
            background: active ? 'color-mix(in srgb, var(--accent) 22%, #121214)' : '#101012',
            boxShadow: active
              ? `inset 0 0 0 1px color-mix(in srgb, var(--accent) 50%, transparent), 0 8px 24px -6px color-mix(in srgb, var(--accent) 45%, transparent)`
              : `inset 0 0 0 1px ${LINE}`,
          }}
        >
          {/* Goo Liquid Container with Filter */}
          <div className="absolute inset-0 overflow-hidden rounded-full" style={{ filter: 'url(#goo-filter)' }}>
            {/* Base blob that stays anchored in track */}
            <span
              className="absolute top-[8px] size-[28px] rounded-full"
              style={{
                left: active ? 46 : 8,
                background: active ? ACC : '#f4f4f2',
                transition: `left .46s ${SPRING}, background-color .3s`,
              }}
            />
            {/* Trailing secondary droplet for extreme elastic stretch */}
            <span
              className="absolute top-[9px] size-[26px] rounded-full opacity-90"
              style={{
                left: active ? 46 : 8,
                background: active ? ACC : '#f4f4f2',
                transition: `left .64s cubic-bezier(.34,1.8,.5,1) .03s, background-color .3s`,
                transform: 'scale(0.88)',
              }}
            />
          </div>

          {/* Core tactile LED dot in the center of the knob */}
          <span
            className="pointer-events-none absolute top-[14px] z-10 size-4 rounded-full flex items-center justify-center transition-all"
            style={{
              left: active ? 52 : 14,
              transition: `left .46s ${SPRING}`,
            }}
          >
            <span
              className="size-1.5 rounded-full"
              style={{
                background: active ? '#ffffff' : 'rgba(0,0,0,0.4)',
                boxShadow: active ? '0 0 6px #ffffff' : 'none',
              }}
            />
          </span>
        </button>

        <div>
          <div className="text-[13.5px] font-semibold tracking-[-0.01em]">Elastic Goo</div>
        </div>
      </div>

      {/* Secondary mini liquid switch */}
      <div className="flex items-center gap-3.5 pt-2 border-t border-line/60 w-full justify-between px-2">
        <span className="text-[12px] text-muted font-medium">Haptic Viscosity</span>
        <button
          role="switch"
          aria-checked={variant}
          onClick={toggleSecondary}
          className="relative h-[28px] w-[50px] rounded-full p-0.5 transition-colors"
          style={{
            background: variant ? ACC : FAINT,
            boxShadow: `inset 0 0 0 1px ${LINE}`,
          }}
        >
          <span
            className="block size-6 rounded-full bg-white shadow-md transition-all"
            style={{
              transform: `translateX(${variant ? '22px' : '0px'}) scale(${variant ? 1.05 : 0.95})`,
              transition: `transform .38s ${SPRING}`,
            }}
          />
        </button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'goo-switch',
  title: 'Goo Switch',
  group: 'controls',
  desc: 'Organic liquid metaball switch with SVG alpha threshold filtering, dual-droplet elasticity, and iOS click haptics.',
  android: `@Composable
fun GooSwitch(checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    val lead by animateDpAsState(if (checked) 46.dp else 8.dp, spring(0.5f, Spring.StiffnessMedium))
    val tail by animateDpAsState(if (checked) 46.dp else 8.dp, spring(0.7f, Spring.StiffnessLow))
    Box(Modifier.size(82.dp, 44.dp).clip(CircleShape).background(if (checked) Accent else Color(0xFF101012)).clickable { onCheckedChange(!checked) }) {
        Box(Modifier.offset(tail, 9.dp).size(26.dp).clip(CircleShape).background(if (checked) Accent else Color.White))
        Box(Modifier.offset(lead, 8.dp).size(28.dp).clip(CircleShape).background(if (checked) Accent else Color.White))
    }
}`,
  ios: `struct GooSwitch: View {
    @Binding var on: Bool
    var body: some View {
        ZStack(alignment: .leading) {
            Capsule().fill(on ? Color.red.opacity(0.3) : Color(white: 0.08))
            Canvas { ctx, size in
                ctx.addFilter(.alphaThreshold(min: 0.5))
                ctx.addFilter(.blur(radius: 4.2))
                ctx.drawLayer { l in
                    for x in [on ? 46.0 : 8.0, on ? 46.0 : 8.0] {
                        l.fill(Path(ellipseIn: CGRect(x: x, y: 8, width: 28, height: 28)), with: .color(on ? .red : .white))
                    }
                }
            }
        }
        .frame(width: 82, height: 44)
        .animation(.spring(duration: 0.46, bounce: 0.45), value: on)
        .onTapGesture { on.toggle() }
    }
}`,
};
