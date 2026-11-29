import { useStore } from '../store';
import { ANIMS } from '../lib/icons';

const SWATCHES = ['#ff1f2c', '#ffb800', '#00d46a', '#3e8bff', '#b44bff', '#f2f1ec'];

export default function ControlBar() {
  const s = useStore();
  const onIcons = s.tab === 'icons';

  return (
    <div className="sticky top-[62px] z-40 border-b border-line bg-bg/90 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-2.5 sm:px-8">
        <div className="mr-auto flex items-center gap-2">
          <span className="lbl text-muted">Accent</span>
          <div className="flex items-center gap-1.5">
            {SWATCHES.map((c) => (
              <button
                key={c}
                onClick={() => s.setAccent(c)}
                aria-label={`accent ${c}`}
                className="spring size-[18px] rounded-full"
                style={{
                  background: c,
                  transform: s.accent === c ? 'scale(1.18)' : 'scale(1)',
                  boxShadow: s.accent === c ? `0 0 0 2px var(--bg), 0 0 0 3.5px ${c}` : 'inset 0 0 0 1px rgba(128,128,128,.3)',
                }}
              />
            ))}
            <label
              className="spring relative size-[18px] cursor-pointer overflow-hidden rounded-full"
              style={{ background: 'conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)' }}
              title="Custom accent"
            >
              <input type="color" value={s.accent} onChange={(e) => s.setAccent(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
            </label>
          </div>
        </div>

        {onIcons && (
          <>
            <label className="flex items-center gap-2">
              <span className="lbl text-muted">Size</span>
              <input type="range" min={16} max={56} value={s.size} onChange={(e) => s.setSize(+e.target.value)} className="w-24" />
              <span className="w-8 font-mono text-[11px] text-muted">{s.size}</span>
            </label>
            <label className="flex items-center gap-2">
              <span className="lbl text-muted">Stroke</span>
              <input type="range" min={1} max={2.75} step={0.05} value={s.stroke} onChange={(e) => s.setStroke(+e.target.value)} className="w-20" />
              <span className="w-7 font-mono text-[11px] text-muted">{s.stroke.toFixed(1)}</span>
            </label>
            <select
              value={s.anim}
              onChange={(e) => s.setAnim(e.target.value)}
              className="cursor-pointer rounded-full border border-line bg-bg px-3 py-1.5 font-mono text-[11px] outline-none focus:border-accent"
            >
              {ANIMS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
            </select>
            <div className="flex items-center rounded-full border border-line p-0.5">
              {[0.5, 1, 2].map((v) => (
                <button key={v} onClick={() => s.setSpeed(v)}
                  className={`spring rounded-full px-2.5 py-1 font-mono text-[11px] ${s.speed === v ? 'bg-fg text-bg' : 'text-muted'}`}>{v}×</button>
              ))}
            </div>
            <button
              onClick={() => s.setDotted(!s.dotted)}
              className={`spring rounded-full border px-3 py-1.5 font-mono text-[11px] ${s.dotted ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-fg'}`}
            >
              Dotted
            </button>
            {s.dotted && (
              <label className="flex items-center gap-2">
                <span className="lbl text-muted">Density</span>
                <input type="range" min={2} max={6} step={0.1} value={s.dotGap} onChange={(e) => s.setDotGap(+e.target.value)} className="w-20" />
              </label>
            )}
            <button
              onClick={() => s.setMotion(s.motion === 'always' ? 'hover' : 'always')}
              className={`spring rounded-full border px-3 py-1.5 font-mono text-[11px] ${s.motion === 'always' ? 'border-accent/60 text-accent' : 'border-line text-muted'}`}
            >
              {s.motion === 'always' ? 'Motion on' : 'On hover'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
