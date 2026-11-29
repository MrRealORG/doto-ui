import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { sfx } from '../lib/sfx';
import { ACC, INK, SPRING } from './tokens';
import type { KitMeta } from './registry';

const DUR = 214; // total length in seconds (3:34)
const BAR_COUNT = 48;

/* Generates an aesthetically pleasing sound wave contour */
const BARS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const v = Math.sin(i * 0.35) * 0.35 + Math.cos(i * 0.18) * 0.3 + Math.sin(i * 0.72) * 0.25;
  return Math.max(0.2, Math.min(1, Math.abs(v) + 0.2));
});

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
};

export default function WaveformScrubber() {
  const [time, setTime] = useState(68);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [muted, setMuted] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const lastTickRef = useRef<number>(0);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || isScrubbing) return;
    const interval = setInterval(() => {
      setTime((t) => {
        if (t >= DUR) {
          setIsPlaying(false);
          return 0;
        }
        return +(t + 0.25).toFixed(2);
      });
    }, 250);
    return () => clearInterval(interval);
  }, [isPlaying, isScrubbing]);

  const seek = useCallback((clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const newTime = +(ratio * DUR).toFixed(1);

    // Audio tick on every second boundary while scrubbing
    if (Math.abs(newTime - lastTickRef.current) >= 3) {
      sfx.tick();
      lastTickRef.current = newTime;
    }
    setTime(newTime);
  }, []);

  const progress = time / DUR;

  const togglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (next) sfx.on();
    else sfx.off();
  };

  const jump = (delta: number) => {
    setTime((t) => Math.max(0, Math.min(DUR, t + delta)));
    sfx.click(delta > 0 ? 1100 : 800);
  };

  return (
    <div className="w-[280px] p-4 rounded-[26px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[13.5px] font-semibold text-fg tracking-tight">Glyph Audio — Ep. 03</span>
        </div>
        <button
          onClick={() => {
            setMuted(!muted);
            sfx.pop();
          }}
          className="size-7 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-muted hover:text-fg transition-all"
        >
          {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
        </button>
      </div>

      {/* Interactive Waveform Scrubber Track */}
      <div
        ref={trackRef}
        onPointerDown={(e) => {
          setIsScrubbing(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          seek(e.clientX);
          sfx.click(900);
        }}
        onPointerMove={(e) => {
          if (isScrubbing) seek(e.clientX);
        }}
        onPointerUp={() => {
          setIsScrubbing(false);
          sfx.pop();
        }}
        className="relative h-[60px] w-full flex items-center gap-[3px] cursor-pointer touch-none select-none py-1 group"
      >
        {BARS.map((height, i) => {
          const isPlayed = i / BAR_COUNT <= progress;
          return (
            <span
              key={i}
              className="flex-1 rounded-full transition-all duration-75"
              style={{
                height: `${height * 100}%`,
                background: isPlayed
                  ? ACC
                  : 'color-mix(in srgb, var(--fg) 16%, transparent)',
                boxShadow: isPlayed
                  ? '0 0 8px color-mix(in srgb, var(--accent) 50%, transparent)'
                  : 'none',
                transform: isPlaying && isPlayed && !isScrubbing && i % 4 === 0 ? 'scaleY(1.15)' : 'none',
              }}
            />
          );
        })}

        {/* Playhead vertical laser line */}
        <span
          className="pointer-events-none absolute top-0 bottom-0 w-[2px] rounded-full bg-white shadow-[0_0_8px_white]"
          style={{
            left: `${progress * 100}%`,
            transform: 'translateX(-50%)',
          }}
        />

        {/* Floating timestamp bubble */}
        <span
          className="pointer-events-none absolute -top-5 rounded-md px-1.5 py-0.5 font-mono text-[9px] tabular-nums font-bold"
          style={{
            left: `${progress * 100}%`,
            transform: `translateX(-50%) scale(${isScrubbing ? 1.08 : 0.95})`,
            background: isScrubbing ? ACC : 'var(--fg)',
            color: isScrubbing ? INK : 'var(--bg)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
            transition: `transform .2s ${SPRING}`,
          }}
        >
          {formatTime(time)}
        </span>
      </div>

      {/* Time readouts */}
      <div className="flex items-center justify-between font-mono text-[10px] text-white/50 -mt-1 tabular-nums">
        <span>{formatTime(time)}</span>
        <span>-{formatTime(DUR - time)}</span>
      </div>

      {/* Transport Controls */}
      <div className="flex items-center justify-center gap-3 pt-1">
        <button
          onClick={() => jump(-15)}
          className="size-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center font-mono text-[10px] text-white/70 active:scale-95 transition-all"
        >
          -15s
        </button>

        <button
          onClick={togglePlay}
          className="size-11 rounded-full flex items-center justify-center text-black active:scale-90 transition-all shadow-[0_0_16px_rgba(255,31,44,0.4)]"
          style={{ background: ACC, color: INK }}
        >
          {isPlaying ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" className="ml-0.5" />
          )}
        </button>

        <button
          onClick={() => jump(30)}
          className="size-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center font-mono text-[10px] text-white/70 active:scale-95 transition-all"
        >
          +30s
        </button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'scrubber',
  title: 'Waveform Scrubber',
  group: 'controls',
  desc: 'Audio waveform scrub rail with pointer tracking, acoustic tick haptics, and live playhead timestamp.',
  android: `@Composable
fun WaveformScrubber(progress: Float, onSeek: (Float) -> Unit) {
    // Waveform scrubber
}`,
  ios: `struct WaveformScrubber: View {
    // Waveform timeline scrubber
}`
};
