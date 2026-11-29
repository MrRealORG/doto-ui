import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { sfx } from '../lib/sfx';
import SceneHook from './demo/SceneHook';
import SceneNavbar from './demo/SceneNavbar';
import SceneHero from './demo/SceneHero';
import SceneDashboard from './demo/SceneDashboard';
import SceneCounter from './demo/SceneCounter';
import SceneWidgets from './demo/SceneWidgets';
import SceneSlots from './demo/SceneSlots';
import SceneSignoff from './demo/SceneSignoff';
import { SCENES, TOTAL, sceneTimes, fmt } from './demo/scenes';

type Status = 'idle' | 'playing' | 'paused' | 'ended';

export default function DemoAnimation() {
  const [status, setStatus] = useState<Status>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(true);
  const raf = useRef(0);
  const last = useRef(0);
  const elapsedRef = useRef(0);
  const statusRef = useRef<Status>('idle');
  statusRef.current = status;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const firedCues = useRef<Set<string>>(new Set());
  const lastSecs = useRef(-1);

  const play = (mute: boolean) => {
    mutedRef.current = mute;
    elapsedRef.current = 0;
    firedCues.current = new Set();
    lastSecs.current = -1;
    setMuted(mute);
    setElapsed(0);
    setStatus('playing');
    if (!mute) sfx.subDrop();
  };

  useEffect(() => {
    if (status !== 'playing') return;
    last.current = performance.now();
    const loop = (now: number) => {
      raf.current = requestAnimationFrame(loop);
      const dt = now - last.current;
      last.current = now;
      elapsedRef.current += dt;
      if (elapsedRef.current >= TOTAL) {
        elapsedRef.current = TOTAL;
        setElapsed(TOTAL);
        setStatus('ended');
        return;
      }
      setElapsed(elapsedRef.current);
      if (mutedRef.current) return;
      let acc = 0;
      for (const s of SCENES) {
        for (const cue of s.cues) {
          const key = `${s.id}:${cue}`;
          if (elapsedRef.current >= acc + cue && !firedCues.current.has(key)) {
            firedCues.current.add(key);
            switch (s.id) {
              case 'hook': cue === 0 ? sfx.subDrop() : sfx.beatDrop(); break;
              case 'navbar': sfx.switchTick(SCENES[1].cues.indexOf(cue)); break;
              case 'hero': cue === 0 ? sfx.beatDrop() : sfx.receive(); break;
              case 'dashboard': cue === 700 ? sfx.cameraWhoosh() : cue === 3350 ? sfx.hapticTap() : sfx.slide(); break;
              case 'counter': cue === 0 ? sfx.slide() : cue === 2900 ? sfx.hapticTap() : null; break;
              case 'widgets': cue === 200 ? sfx.riseSweep() : cue === 3600 ? sfx.glassPop() : cue === 4100 ? sfx.hapticTap() : null; break;
              case 'slots': sfx.relayClick(); break;
              case 'signoff': cue === 900 ? sfx.subBoom() : sfx.chime(); break;
              default: break;
            }
          }
        }
        acc += s.dur;
      }
      const secs = Math.floor(elapsedRef.current / 1000);
      if (secs !== lastSecs.current) {
        const isCounterScene = elapsedRef.current > 13000 && elapsedRef.current < 17000;
        if (isCounterScene) sfx.counterTick(Math.floor(elapsedRef.current / 1000));
        lastSecs.current = secs;
      }
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [status]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const pause = () => setStatus('paused');
  const resume = () => setStatus('playing');
  const restart = () => play(muted);
  const seek = (r: number) => {
    const t = Math.max(0, Math.min(0.999, r)) * TOTAL;
    elapsedRef.current = t;
    setElapsed(t);
    if (statusRef.current === 'ended') setStatus('paused');
  };

  const sceneIndex = (() => {
    let acc = 0;
    for (let i = 0; i < SCENES.length; i++) {
      acc += SCENES[i].dur;
      if (elapsed < acc) return i;
    }
    return SCENES.length - 1;
  })();
  const scene = SCENES[sceneIndex];
  const { t: sceneT } = sceneTimes(sceneIndex, elapsed);

  const sceneNode = useMemo(() => {
    switch (scene.id) {
      case 'hook': return <SceneHook t={sceneT} />;
      case 'navbar': return <SceneNavbar t={sceneT} />;
      case 'hero': return <SceneHero t={sceneT} />;
      case 'dashboard': return <SceneDashboard t={sceneT} />;
      case 'counter': return <SceneCounter t={sceneT} />;
      case 'widgets': return <SceneWidgets t={sceneT} />;
      case 'slots': return <SceneSlots t={sceneT} />;
      case 'signoff': return <SceneSignoff t={sceneT} />;
      default: return null;
    }
  }, [scene.id, sceneT]); // eslint-disable-line

  const active = status === 'playing' || status === 'paused';

  return (
    <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <div className="lbl text-muted">Launch film</div>
          <h2 className="mt-2 font-dot text-2xl sm:text-3xl">
            Watch the film <span className="ml-2 font-mono text-xs tracking-normal text-muted">34s · 60fps · 1920×1080</span>
          </h2>
        </div>
        <span className="lbl hidden text-muted sm:inline">Engineered by RealHackers</span>
      </div>

      {/* ── 16:9 stage with optical overlays ── */}
      <div className="relative overflow-hidden rounded-[28px] border border-line"
        style={{ background: '#050505', boxShadow: '0 40px 80px -30px rgba(0,0,0,.9), inset 0 0 0 1px rgba(255,255,255,.06)', aspectRatio: '16 / 9' }}>
        <div className="pointer-events-none absolute inset-0 z-0" style={{ backgroundImage: 'radial-gradient(circle, #1a1a1a 1px, transparent 1.3px)', backgroundSize: '22px 22px' }} aria-hidden />
        <div className="pointer-events-none absolute inset-0 z-[15]" style={{ backgroundImage: 'repeating-linear-gradient(180deg, rgba(255,255,255,.022) 0 1px, transparent 1px 3px)', mixBlendMode: 'overlay' }} aria-hidden />

        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full" style={{ background: active ? '#ff1e1e' : '#444', boxShadow: active ? '0 0 8px #ff1e1e' : 'none' }} />
            <span className="font-mono text-[8px] uppercase tracking-[.2em] text-[#888]">
              {status === 'idle' ? 'ready' : status === 'playing' ? 'playing' : status === 'paused' ? 'paused' : 'finished'}
            </span>
          </div>
          <span className="font-mono text-[8px] uppercase tracking-[.2em] text-[#666]">{scene.chapter}</span>
          <span className="font-mono text-[9px] tabular-nums text-[#888]">{fmt(active ? elapsed : 0)} / 00:34</span>
        </div>

        <div className="absolute inset-0 z-10 grid place-items-center pb-14 pt-10">
          {status === 'idle' && (
            <div className="flex flex-col items-center gap-6 text-center">
              <div className="font-dot leading-none" style={{ fontSize: 'clamp(36px,7vw,84px)', color: '#fff', textShadow: '0 0 40px rgba(255,255,255,.25)' }}>DOTO UI</div>
              <div className="font-mono text-[10px] uppercase tracking-[.3em] text-[#888]">Design system v2 · launch film · 34s</div>
              <button onClick={() => play(true)} aria-label="Play the launch film"
                className="spring relative grid size-[74px] place-items-center rounded-full"
                style={{ background: '#fff', boxShadow: '0 0 60px rgba(255,255,255,.3)' }}>
                <Play size={26} fill="#0a0a0a" className="ml-1" />
              </button>
              <button onClick={() => play(false)} className="spring rounded-full border border-white/15 px-5 py-2.5 text-[12px] text-[#888] hover:text-white">Play with sound</button>
            </div>
          )}
          {active && <div className="h-full w-full">{sceneNode}</div>}
          {status === 'ended' && (
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="font-dot leading-none" style={{ fontSize: 'clamp(28px,5vw,64px)', color: '#fff', textShadow: '0 0 34px rgba(255,255,255,.25)' }}>DOTO UI</div>
              <div className="font-mono" style={{ fontSize: 'clamp(12px,1.8vw,20px)', color: '#fff' }}>
                Engineered by <span style={{ color: '#ff1e1e', textShadow: '0 0 18px rgba(255,30,30,.5)' }}>RealHackers</span>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={restart} aria-label="Replay the film"
                  className="spring flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[12px] font-semibold text-black">
                  <RotateCcw size={13} /> Replay
                </button>
                <a href="https://realhackers.pages.dev/" target="_blank" rel="noopener noreferrer"
                  className="spring rounded-full border border-white/15 px-5 py-2.5 text-[12px] text-white/80">realhackers.pages.dev ↗</a>
              </div>
            </div>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/[.07] bg-black/50 px-4 py-3 backdrop-blur-md sm:px-5">
          <div className="relative h-[12px] cursor-pointer" role="slider" tabIndex={0}
            aria-label="Seek" aria-valuenow={Math.round((elapsed / TOTAL) * 100)} aria-valuemin={0} aria-valuemax={100}
            onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek((e.clientX - r.left) / r.width); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') seek(elapsed / TOTAL + 0.05);
              if (e.key === 'ArrowLeft') seek(elapsed / TOTAL - 0.05);
              if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); active ? (status === 'playing' ? pause() : resume()) : play(muted); }
            }}>
            <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/12">
              <div className="h-full rounded-full" style={{ width: `${(elapsed / TOTAL) * 100}%`, background: '#ff1e1e', boxShadow: '0 0 10px #ff1e1e' }} />
            </div>
            {SCENES.slice(1).map((s, i) => (
              <span key={s.id} className="absolute top-1/2 size-[4px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/25"
                style={{ left: `${(SCENES.slice(0, i + 1).reduce((a, x) => a + x.dur, 0) / TOTAL) * 100}%` }} />
            ))}
            <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#ff1e1e] bg-black"
              style={{ left: `${(elapsed / TOTAL) * 100}%` }} />
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {status === 'idle' ? (
                <button onClick={() => play(true)} aria-label="Play" className="grid size-8 place-items-center rounded-full text-[#888] hover:text-white"><Play size={14} fill="currentColor" /></button>
              ) : status === 'playing' ? (
                <button onClick={pause} aria-label="Pause" className="grid size-8 place-items-center rounded-full text-[#888] hover:text-white"><Pause size={14} fill="currentColor" /></button>
              ) : (
                <button onClick={resume} aria-label="Resume" className="grid size-8 place-items-center rounded-full text-[#888] hover:text-white"><Play size={14} fill="currentColor" /></button>
              )}
              <button onClick={restart} aria-label="Restart" className="grid size-8 place-items-center rounded-full text-[#666] hover:text-white"><RotateCcw size={13} /></button>
              <button onClick={() => setMuted(!muted)} aria-label={muted ? 'Unmute' : 'Mute'} className="grid size-8 place-items-center rounded-full text-[#666] hover:text-white">
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
              <span className="ml-1 font-mono text-[9px] tabular-nums text-[#888]">{fmt(elapsed)} / 00:34</span>
            </div>
            <div className="hidden items-center gap-1.5 sm:flex">
              {SCENES.map((s, i) => {
                const start = SCENES.slice(0, i).reduce((a, x) => a + x.dur, 0);
                const cur = active && sceneIndex === i;
                return (
                  <button key={s.id} onClick={() => seek(start / TOTAL + 0.001)} aria-label={`Jump to ${s.chapter}`}
                    className="h-1 rounded-full transition-all duration-300"
                    style={{ width: cur ? 20 : 8, background: cur || (active && sceneIndex > i) ? '#ff1e1e' : 'rgba(255,255,255,.14)' }} />
                );
              })}
            </div>
            <span className="font-mono text-[8px] uppercase tracking-[.18em] text-[#555]">doto ui · launch film</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* @meta */
export const meta = {};
