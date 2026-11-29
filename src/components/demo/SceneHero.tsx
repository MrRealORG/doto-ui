import { ease, ramp } from './scenes';

/** SCENE 3 — LED flash, horizontal motion blur, DOTO / UI lock-in. */
export default function SceneHero({ t }: { t: number }) {
  const inT = ramp(t, 100, 700);
  const ui = ramp(t, 700, 1500);
  const badge = ramp(t, 1100, 1600);
  return (
    <div className="relative grid h-full w-full place-items-center">
      <div className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,30,30,.28) 1.5px, transparent 2px)', backgroundSize: '26px 26px',
          opacity: ramp(t, 0, 500) * 0.55, mixBlendMode: 'screen' }} />
      <div className="relative flex flex-col items-center">
        <div className="font-dot leading-[0.86]"
          style={{ fontSize: 'clamp(46px,10vw,132px)', color: '#fff', transform: `translateX(${((1 - ease(inT)) * -180).toFixed(1)}px) scale(${(1.06 - ease(inT) * 0.06).toFixed(3)})`,
            filter: `blur(${((1 - ease(inT)) * 8).toFixed(2)}px)`, opacity: ease(inT), textShadow: '0 0 40px rgba(255,255,255,.3)' }}>DOTO</div>
        <div className="font-dot leading-[0.86]"
          style={{ fontSize: 'clamp(46px,10vw,132px)', color: '#ff1e1e', transform: `translateX(${((1 - ease(ui)) * 180).toFixed(1)}px) scale(${(1.06 - ease(ui) * 0.06).toFixed(3)})`,
            filter: `blur(${((1 - ease(ui)) * 8).toFixed(2)}px)`, opacity: ease(ui), textShadow: `0 0 ${ease(ui) * 60}px rgba(255,30,30,.85)` }}>UI</div>
        <div className="absolute -bottom-9 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[.2em] text-white backdrop-blur-[20px]"
          style={{ background: 'rgba(18,18,18,.7)', opacity: badge, transform: `translateY(${((1 - ease(badge)) * 8).toFixed(1)}px) scale(${(0.94 + ease(badge) * 0.06).toFixed(3)})` }}>
          Introducing Doto UI
        </div>
      </div>
    </div>
  );
}
