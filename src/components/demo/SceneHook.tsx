import { ease, ramp } from './scenes';

/** SCENE 1 — macro pull-back, lens blur snapping into razor focus. */
export default function SceneHook({ t }: { t: number }) {
  const focus = ramp(t, 300, 1200);
  const v2 = ramp(t, 1500, 2000);
  const sub = ramp(t, 2000, 2600);
  const blur = (1 - focus) * 14;
  const zoom = 2.6 - ease(focus) * 1.6;
  return (
    <div className="relative grid h-full w-full place-items-center px-8 text-center">
      <div style={{ transform: `scale(${zoom.toFixed(3)})`, filter: `blur(${blur.toFixed(2)}px)`, opacity: 0.25 + focus * 0.75 }}>
        <div className="text-[clamp(26px,4.6vw,54px)] font-semibold leading-[1.05] tracking-[-0.03em] text-white">Design system</div>
        <div className="mt-3 font-dot leading-none"
          style={{ fontSize: 'clamp(52px,10vw,120px)', color: '#ff1e1e', transform: `scale(${(0.7 + ease(v2) * 0.3).toFixed(3)})`,
            opacity: v2, textShadow: `0 0 ${ease(v2) * 58}px rgba(255,30,30,${(0.85 * ease(v2)).toFixed(2)})` }}>v2</div>
      </div>
      <div className="absolute inset-x-0 bottom-[16%] text-center font-mono text-[clamp(10px,1.2vw,13px)] uppercase tracking-[.42em] text-[#888]"
        style={{ opacity: sub, transform: `translateY(${((1 - ease(sub)) * 10).toFixed(1)}px)` }}>
        Web · Android · iOS
      </div>
    </div>
  );
}
