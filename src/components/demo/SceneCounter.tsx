import { ANIMS } from '../../lib/icons';
import { Bell, Heart, Loader } from 'lucide-react';
import { ease, ramp } from './scenes';

const CHIPS = [Loader, Bell, Heart];
const CURSOR = 'M4 2 L4 13.5 L7.2 10.6 L8.8 14.4 L10.8 13.5 L9.2 9.8 L12.5 9.8 Z';

/** SCENE 5 — vertical glass card, counter roll, slider drag, save click. */
export default function SceneCounter({ t }: { t: number }) {
  const enter = ramp(t, 0, 800);
  const count = ramp(t, 300, 2200);
  const cursor = ramp(t, 1700, 2400);
  const save = ramp(t, 2800, 3500);
  const counter = Math.round(ease(count) * 668);
  return (
    <div className="relative flex h-full w-full items-center justify-center gap-8 px-8">
      <div className="relative w-[min(300px,80vw)] overflow-hidden rounded-[28px] border border-white/10 p-5 backdrop-blur-[20px]"
        style={{ background: 'rgba(18,18,18,.75)',
          transform: `perspective(900px) rotateX(${(18 - enter * 18).toFixed(2)}deg) rotateY(${(-12 + enter * 12).toFixed(2)}deg) translateY(${((1 - enter) * 30).toFixed(1)}px)`,
          boxShadow: '0 40px 80px -30px rgba(0,0,0,.9)' }}>
        <div className="flex items-center justify-between">
          <span className="font-dot text-[15px] text-white">01 · Icons &amp; Glyphs</span>
          <span className="size-2 rounded-full" style={{ background: '#ff1e1e', boxShadow: '0 0 6px #ff1e1e' }} />
        </div>
        <div className="mt-4 flex h-[68px] items-end">
          <span className="font-dot leading-none tabular-nums" style={{ fontSize: 'clamp(34px,5vw,58px)', color: '#ff1e1e', textShadow: '0 0 30px rgba(255,30,30,.6)' }}>{counter}</span>
          <span className="ml-2 mb-1 font-mono text-[11px] text-[#888]">pieces</span>
        </div>
        <div className="mt-1 font-mono text-[9px] uppercase tracking-[.2em] text-[#666]">525 glyphs · 14 motion modes</div>
        <div className="mt-4">
          <div className="mb-2 flex justify-between font-mono text-[9px] uppercase tracking-[.18em] text-[#888]">
            <span>Render mode</span><span>{cursor > 0.5 ? 'Dot-Matrix' : 'Solid'}</span>
          </div>
          <div className="relative h-[4px] w-full rounded-full bg-white/10">
            <div className="h-full rounded-full" style={{ width: `${cursor * 100}%`, background: '#ff1e1e', boxShadow: '0 0 8px #ff1e1e', transition: 'width .8s cubic-bezier(0.22, 1, 0.36, 1)' }} />
            <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#ff1e1e] bg-black"
              style={{ left: `${cursor * 100}%`, transition: 'left .8s cubic-bezier(0.22, 1, 0.36, 1)' }} />
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <div className="absolute" style={{ left: `${cursor * 100}%`, top: 0, transform: 'translate(-50%,-130%)' }}>
                <svg width="16" height="16" viewBox="0 0 18 18" fill="white" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.6))' }}><path d={CURSOR} /></svg>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[12px] font-semibold text-black"
            style={{ opacity: save, transform: `scale(${save > 0 ? 1 : 0.95})` }}>
            {save > 0.6 ? <>Done</> : 'Save'}
          </span>
        </div>
      </div>
      <div className="hidden flex-col gap-2 sm:flex">
        {ANIMS.slice(1, 4).map((a, i) => {
          const Icon = CHIPS[i];
          return (
            <div key={a.id} className="flex items-center gap-2.5 rounded-2xl border border-white/10 px-4 py-2.5 backdrop-blur-[20px]"
              style={{ background: 'rgba(18,18,18,.6)', opacity: ramp(t, 600 + i * 300, 1000 + i * 300),
                transform: `translateX(${((1 - ramp(t, 600 + i * 300, 1000 + i * 300)) * 30).toFixed(1)}px) translateY(${(Math.sin(t / 900 + i) * 4).toFixed(1)}px)` }}>
              <span className={`glyph ${a.id} text-[#ff1e1e]`} style={{ ['--dur' as string]: '2s' }}><Icon size={15} strokeWidth={1.5} /></span>
              <span className="font-mono text-[9.5px] uppercase tracking-[.14em] text-white/60">{a.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
