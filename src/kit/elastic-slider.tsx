import { useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { Mono } from '../components/Glass';
import { ACC, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

const STOPS = [0, 25, 50, 75, 100];

export default function ElasticSlider() {
  const [value, setValue] = useState(28);
  const [drag, setDrag] = useState(false);
  const [stretch, setStretch] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const lastStop = useRef(Math.round(value / 25));

  const update = (clientX: number) => {
    const r = track.current?.getBoundingClientRect(); if (!r) return;
    const raw = (clientX - r.left) / r.width * 100;
    const bounded = Math.max(0, Math.min(100, raw));
    const over = raw < 0 ? raw : raw > 100 ? raw - 100 : 0;
    setStretch(Math.sign(over) * Math.min(12, Math.abs(over) * .45));
    setValue(Math.round(bounded));
    const nearest = Math.round(bounded / 25);
    if (nearest !== lastStop.current && Math.abs(bounded - nearest * 25) < 2) { lastStop.current = nearest; sfx.tick(); }
  };
  const keyDown = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!d) return; e.preventDefault(); setValue(v => Math.max(0, Math.min(100, v + d))); sfx.tick();
  };
  const end = () => { if (!drag) return; setDrag(false); setStretch(0); sfx.bounce(); };

  return (
    <div className="w-[250px]">
      <div className="mb-3 flex items-end justify-between">
        <div><Mono className="opacity-45">Elastic</Mono></div>
        <div key={value} className="tick font-dot text-[28px] leading-none tabular-nums" style={{ color: ACC }}>{value}<span className="text-[12px]">%</span></div>
      </div>
      <div ref={track} role="slider" aria-label="Elastic level" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} tabIndex={0}
        className="relative h-[50px] cursor-grab touch-none rounded-full outline-none active:cursor-grabbing" onKeyDown={keyDown}
        onPointerDown={e => { setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); update(e.clientX); sfx.tap(); }}
        onPointerMove={e => drag && update(e.clientX)} onPointerUp={end} onPointerCancel={end}>
        <div className="absolute inset-x-0 top-1/2 h-[8px] -translate-y-1/2 rounded-full" style={{ background: `color-mix(in srgb, var(--fg) 9%, transparent)`, boxShadow: `inset 0 2px 5px rgba(0,0,0,.45), inset 0 0 0 .5px ${LINE}` }} />
        <div className="absolute top-1/2 h-[8px] -translate-y-1/2 rounded-full" style={{ width: `${value}%`, background: 'linear-gradient(90deg, #253b74, #416fce 70%, #72a0ff)', boxShadow: '0 0 14px #4776df55', transform: `translateY(-50%) scaleX(${1 + Math.abs(stretch) / 80})`, transformOrigin: stretch < 0 ? 'right' : 'left', transition: drag ? 'none' : `width .35s ${SPRING}, transform .38s ${SPRING}` }} />
        {STOPS.map((s) => <span key={s} className="pointer-events-none absolute top-1/2 h-[14px] w-px -translate-y-1/2" style={{ left: `${s}%`, background: s <= value ? 'rgba(255,255,255,.45)' : 'color-mix(in srgb, var(--fg) 17%, transparent)' }} />)}
        <span className="pointer-events-none absolute top-1/2 size-[31px] rounded-full" style={{ left: `calc(${value}% - 15.5px + ${stretch}px)`, transform: `translateY(-50%) scaleX(${drag ? 1.08 + Math.abs(stretch) / 50 : 1})`, transition: drag ? 'none' : `left .42s ${SPRING}, transform .4s ${SPRING}`, background: 'radial-gradient(circle at 32% 28%, #fff, #e7e9ee 55%, #b6bbc6)', boxShadow: '0 3px 8px #0008, inset 0 1px 2px white' }}>
          <span className="absolute inset-[9px] rounded-full" style={{ background: ACC, boxShadow: `0 0 8px ${ACC}88` }} />
        </span>
      </div>

    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'elastic-slider', title: 'Elastic Slider', group: 'controls',
  desc: 'A glass thumb stretches past the rail edges and springs back; detents tick as you cross.',
  android: `@Composable\nfun ElasticSlider() { /* Rubber-band slider with detents */ }`,
  ios: `struct ElasticSlider: View { /* UISpringLoadedInteraction + haptic detents */ }`,
};