import { ramp } from './scenes';

const NAV_TABS = ['Index', 'Icons', 'Widgets', 'Components'];

/** SCENE 2 — horizontal pan across the nav bar, frosted pill sliding, lock on "Components". */
export default function SceneNavbar({ t }: { t: number }) {
  const idx = t < 900 ? 0 : t < 1800 ? 1 : t < 2700 ? 2 : 3;
  const pill = Math.max(0, Math.min(100, (t / 3000) * 118));
  const locked = t > 2700;
  const panX = -idx * 20;
  return (
    <div className="w-full overflow-hidden px-6">
      <div className="mx-auto w-full max-w-[900px]" style={{ transform: `translateX(${panX}%)`, transition: 'transform .8s cubic-bezier(0.22, 1, 0.36, 1)' }}>
        <div className="flex items-center justify-between border-b border-white/10 px-3 pb-3">
          <div className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: '#ff1e1e', boxShadow: '0 0 8px #ff1e1e' }} />
            <span className="font-dot text-[13px] tracking-[.14em] text-white">DOTO UI</span>
          </div>
          <div className="flex items-center gap-6 text-[11px] font-medium">
            {NAV_TABS.map((n, i) => (
              <span key={n} className="relative px-1 py-1" style={{ color: idx === i ? '#fff' : '#666' }}>
                {n}
                {idx === i && <span className="absolute -bottom-[7px] left-1/2 size-[3px] -translate-x-1/2 rounded-full" style={{ background: '#ff1e1e', boxShadow: '0 0 6px #ff1e1e' }} />}
                {locked && idx === i && (
                  <span className="absolute inset-[-7px] -z-10 rounded-[12px] border border-[#ff1e1e]"
                    style={{ boxShadow: '0 0 16px rgba(255,30,30,.4), inset 0 0 8px rgba(255,30,30,.2)', animation: 'blink 1s steps(2) 3' }} />
                )}
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <span className="size-3 rounded-full border border-white/30" />
            <span className="size-3 rounded-full border border-white/30" />
          </div>
        </div>
        {/* frosted-glass pill sliding across the tabs */}
        <div className="mt-3 flex h-[38px] w-full rounded-full border border-white/10 p-1"
          style={{ background: 'rgba(18,18,18,.75)', backdropFilter: 'blur(20px)' }}>
          <div className="relative flex-1">
            <div className="absolute top-0 h-[30px] rounded-full transition-all duration-[900ms] ease-out"
              style={{ width: 'calc(33.333% - 4px)', transform: `translateX(${(pill / 33.333).toFixed(2)}%)`,
                background: 'rgba(255,255,255,.12)', boxShadow: '0 0 20px rgba(255,30,30,.25), inset 0 0 0 .5px rgba(255,255,255,.16)' }}>
              <span className="absolute left-3 top-1/2 size-[5px] -translate-y-1/2 rounded-full" style={{ background: '#ff1e1e', boxShadow: '0 0 6px #ff1e1e' }} />
            </div>
          </div>
        </div>
        <div className="mt-4 flex gap-2 font-mono text-[9px] uppercase tracking-[.2em]" style={{ opacity: ramp(t, 2000, 2600) }}>
          {['01', '02', '03'].map((s) => <span key={s} className="rounded-full border border-white/10 px-3 py-1 text-[#888]">{s}</span>)}
        </div>
      </div>
    </div>
  );
}
