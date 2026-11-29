import { ease, ramp } from './scenes';

/** SCENE 8 — brand sign-off on pitch black. */
export default function SceneSignoff({ t }: { t: number }) {
  const url = ramp(t, 1000, 1800);
  const lock = ramp(t, 4500, 5800);
  const final = ramp(t, 5200, 6500);
  return (
    <div className="relative grid h-full w-full place-items-center px-6 text-center">
      <div className="absolute top-[22%]">
        <div className="flex items-end gap-2" style={{ opacity: url, transform: `translateY(${((1 - ease(url)) * 10).toFixed(1)}px)` }}>
          <span className="font-dot leading-none" style={{ fontSize: 'clamp(34px,7vw,84px)', color: '#fff', textShadow: '0 0 40px rgba(255,255,255,.35)' }}>DOTO</span>
          <span className="font-dot leading-none" style={{ fontSize: 'clamp(34px,7vw,84px)', color: '#ff1e1e', textShadow: '0 0 34px rgba(255,30,30,.75)' }}>UI</span>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-[34%] text-center" style={{ opacity: url, transform: `translateY(${((1 - ease(url)) * 8).toFixed(1)}px)` }}>
        <span className="font-mono" style={{ fontSize: 'clamp(14px,2.6vw,26px)', color: '#fff' }}>
          realhackers<span className="font-semibold" style={{ color: '#ff1e1e', textShadow: '0 0 20px rgba(255,30,30,.55)' }}>.pages.dev</span>
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-[13%] text-center"
        style={{ opacity: final, transform: `translateY(${((1 - ease(final)) * 6).toFixed(1)}px) scale(${(0.96 + ease(final) * 0.04).toFixed(3)})` }}>
        <span className="whitespace-nowrap font-dot" style={{ fontSize: 'clamp(18px,3.4vw,40px)', color: '#fff', textShadow: '0 0 30px rgba(255,255,255,.25)' }}>
          DOTO UI — Engineered by <span style={{ color: '#ff1e1e' }}>RealHackers</span>
        </span>
      </div>
      {lock > 0 && lock < 0.35 && (
        <div className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(circle at 50% 40%, rgba(255,30,30,.2), transparent 70%)', animation: 'k-pop .7s ease-out both' }} />
      )}
    </div>
  );
}
