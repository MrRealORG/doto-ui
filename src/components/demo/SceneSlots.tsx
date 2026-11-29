import { ICON_COUNT } from '../../lib/icons';
import { WIDGET_COUNT } from '../../lib/wcode';
import { COMPONENT_COUNT } from '../../lib/ccode';

const SLOTS = [
  `${ICON_COUNT} Icons`, `${WIDGET_COUNT} Widgets`, `${COMPONENT_COUNT} Components`,
  'React 19', 'Tailwind v4', 'Engineered by RealHackers',
];
const ROW = 90;
const LOCK = SLOTS.length - 1;

/** SCENE 7 — slot-machine typography cycling on a CRT grid. */
export default function SceneSlots({ t }: { t: number }) {
  const idx = t < 1750 ? Math.floor(t / 350) : LOCK;
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-30"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.07) 1px, transparent 1.2px)', backgroundSize: '20px 20px' }} />
      <div className="relative h-[90px] overflow-hidden" style={{ width: 'min(420px,86vw)' }}>
        <div className="absolute inset-x-0" style={{ transform: `translateY(-${idx * ROW}px)`, transition: 'transform .22s cubic-bezier(0.22, 1, 0.36, 1)' }}>
          {SLOTS.map((s, i) => (
            <div key={s} className="grid h-[90px] place-items-center">
              <span className="whitespace-nowrap font-dot leading-none"
                style={{ fontSize: 'clamp(26px,4.5vw,54px)', color: i === LOCK ? '#ff1e1e' : '#fff',
                  textShadow: i === LOCK ? '0 0 34px rgba(255,30,30,.7)' : '0 0 20px rgba(255,255,255,.2)' }}>{s}</span>
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-6" style={{ background: 'linear-gradient(180deg, #050505, transparent)' }} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6" style={{ background: 'linear-gradient(0deg, #050505, transparent)' }} />
      </div>
    </div>
  );
}
