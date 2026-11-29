import { ALL, ICON_COUNT } from '../../lib/icons';
import { WIDGET_COUNT } from '../../lib/wcode';
import { COMPONENT_COUNT } from '../../lib/ccode';
import { ease, ramp } from './scenes';

const CURSOR = 'M4 2 L4 13.5 L7.2 10.6 L8.8 14.4 L10.8 13.5 L9.2 9.8 L12.5 9.8 Z';

/** SCENE 4 — 3D isometric dashboard tilt, cursor glide, 0.95 click bounce. */
export default function SceneDashboard({ t }: { t: number }) {
  const tilt = ramp(t, 500, 2000);
  const glint = ramp(t, 3350, 3800);
  const stats = ramp(t, 400, 1300);
  const glide = ramp(t, 2000, 3500);
  const icons = ALL.slice(0, 12);
  return (
    <div className="relative grid h-full w-full place-items-center">
      <div className="relative w-[min(640px,84vw)] overflow-hidden rounded-[28px] border border-white/10 p-6 backdrop-blur-[20px]"
        style={{ background: 'rgba(18,18,18,.6)',
          transform: `perspective(1100px) rotateX(${(18 - ease(tilt) * 18).toFixed(2)}deg) rotateY(${(-15 + ease(tilt) * 15).toFixed(2)}deg) translateZ(${(-140 + ease(tilt) * 140).toFixed(1)}px) scale(${(0.92 + ease(tilt) * 0.08).toFixed(3)})`,
          boxShadow: '0 40px 80px -30px rgba(0,0,0,.9)' }}>
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            <span className="size-2 rounded-full" style={{ background: '#ff1e1e', boxShadow: '0 0 6px #ff1e1e' }} />
            <span className="size-2 rounded-full bg-white/25" />
            <span className="size-2 rounded-full bg-white/25" />
          </div>
          <div className="font-dot text-[13px] tracking-[.14em] text-white">DOTO UI</div>
        </div>
        <div className="mt-3 font-mono text-[clamp(13px,1.6vw,16px)] tracking-[.08em] text-[#888]" style={{ opacity: stats }}>
          {ICON_COUNT} icons · {WIDGET_COUNT} widgets · {COMPONENT_COUNT} components
        </div>
        <div className="mt-4 grid grid-cols-6 gap-2">
          {icons.map((d, i) => {
            const Icon = d.comp;
            return (
              <div key={d.name} className="grid aspect-square place-items-center rounded-2xl border border-white/10 bg-white/[.03]"
                style={{ opacity: ramp(t, 500 + i * 55, 800 + i * 55), transform: `translateY(${((1 - ramp(t, 500 + i * 55, 800 + i * 55)) * 8).toFixed(1)}px)` }}>
                <Icon size={16} strokeWidth={1.5} className={i % 5 === 0 ? 'text-[#ff1e1e]' : 'text-white/60'} />
              </div>
            );
          })}
        </div>
        <div className="relative mt-5 flex items-center gap-3">
          <div className="relative" style={{ transform: `scale(${glint > 0 ? 0.95 : 1})`, transition: 'transform .2s cubic-bezier(.34,1.56,.64,1)' }}>
            <span className="inline-block rounded-full bg-white px-5 py-2.5 text-[12px] font-semibold text-black">Open ↗</span>
            {glint > 0 && (
              <span className="pointer-events-none absolute inset-0 rounded-full border border-[#ff1e1e]"
                style={{ boxShadow: '0 0 14px rgba(255,30,30,.6)', animation: 'blink .5s steps(2) 2' }} />
            )}
          </div>
          <span className="rounded-full border border-white/15 px-5 py-2.5 text-[12px] font-medium text-white/70">Start</span>
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <div className="absolute" style={{ left: `${10 + glide * 26}%`, top: `${glide * 6}%`, transform: 'translate(-50%,-50%)' }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="white" style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.6))' }}><path d={CURSOR} /></svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
