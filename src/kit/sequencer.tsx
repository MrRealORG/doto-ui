import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { ACC, FAINT, INK } from './tokens';
import type { KitMeta } from './registry';

const TRACKS = ['KICK', 'SNARE', 'HAT', 'GLYPH'];
const STEPS = 12;
const INIT = ['100100100100', '000010000010', '101010101010', '000000100101'];
const BPM = 116;

/* tiny synth: everything is generated, no samples */
function voice(ctx: AudioContext, track: number) {
  const now = ctx.currentTime, out = ctx.createGain();
  out.connect(ctx.destination);
  if (track === 0 || track === 3) {
    const o = ctx.createOscillator();
    o.type = track === 0 ? 'sine' : 'square';
    o.frequency.setValueAtTime(track === 0 ? 150 : 1320, now);
    if (track === 0) o.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    out.gain.setValueAtTime(track === 0 ? 0.8 : 0.05, now);
    out.gain.exponentialRampToValueAtTime(0.001, now + (track === 0 ? 0.26 : 0.09));
    o.connect(out); o.start(now); o.stop(now + 0.3);
  } else {
    const len = track === 1 ? 0.16 : 0.045;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    src.buffer = buf; f.type = track === 1 ? 'bandpass' : 'highpass'; f.frequency.value = track === 1 ? 1700 : 7500;
    out.gain.setValueAtTime(track === 1 ? 0.4 : 0.18, now);
    out.gain.exponentialRampToValueAtTime(0.001, now + len);
    src.connect(f); f.connect(out); src.start(now);
  }
}

export default function Sequencer() {
  const [grid, setGrid] = useState(() => INIT.map((r) => [...r].map((c) => c === '1')));
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const [sound, setSound] = useState(true);
  const ac = useRef<AudioContext | null>(null);
  const live = useRef({ grid, sound });
  live.current = { grid, sound };

  useEffect(() => {
    if (!playing) { setStep(-1); return; }
    let s = -1;
    const id = setInterval(() => {
      s = (s + 1) % STEPS;
      setStep(s);
      const ctx = ac.current;
      if (ctx && live.current.sound) live.current.grid.forEach((row, t) => row[s] && voice(ctx, t));
    }, 60000 / BPM / 2);
    return () => clearInterval(id);
  }, [playing]);

  const togglePlay = () => {
    if (!playing && !ac.current) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) ac.current = new AC();
    }
    void ac.current?.resume();
    setPlaying(!playing);
  };
  const glyphHit = step >= 0 && grid[3][step];

  return (
    <div className="glass w-[300px] p-3.5" style={{ borderRadius: 24 }}>
      <div className="flex items-center gap-2">
        <button onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} className="grid size-9 place-items-center rounded-full transition-transform active:scale-90" style={{ background: ACC, color: INK }}>
          {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold leading-tight">Glyph Composer</div>
          <div className="font-mono text-[9.5px] uppercase tracking-[.2em] opacity-45">{BPM} bpm · 8ths</div>
        </div>
        <button onClick={() => setSound(!sound)} aria-label={sound ? 'Mute' : 'Unmute'} className="grid size-8 place-items-center rounded-full transition-transform active:scale-90" style={{ background: FAINT }}>
          {sound ? <Volume2 size={14} /> : <VolumeX size={14} className="opacity-50" />}
        </button>
      </div>
      {/* glyph strip flashes on the GLYPH track */}
      <div className="mt-3 h-[4px] rounded-full" style={{ background: glyphHit ? ACC : FAINT, boxShadow: glyphHit ? `0 0 14px ${ACC}` : 'none', transition: glyphHit ? 'none' : 'background .35s, box-shadow .35s' }} />
      <div className="mt-3 space-y-[5px]">
        {grid.map((row, t) => (
          <div key={t} className="flex items-center gap-2">
            <span className="w-[42px] font-mono text-[8.5px] tracking-[.12em] opacity-45">{TRACKS[t]}</span>
            <div className="flex gap-[4px]">
              {row.map((on, s) => {
                const head = s === step;
                return (
                  <button key={s} aria-label={`${TRACKS[t]} step ${s + 1}`} aria-pressed={on}
                    onClick={() => setGrid((g) => g.map((r, ti) => (ti === t ? r.map((v, si) => (si === s ? !v : v)) : r)))}
                    className="size-[16px] rounded-[5px]"
                    style={{
                      background: on ? (head ? 'var(--fg)' : ACC) : head ? 'color-mix(in srgb, var(--fg) 22%, transparent)' : FAINT,
                      boxShadow: on && head ? `0 0 10px ${ACC}` : 'none',
                      transform: head && on ? 'scale(1.15)' : 'scale(1)', marginLeft: s > 0 && s % 4 === 0 ? 3 : 0,
                      transition: 'transform .18s cubic-bezier(.34,1.6,.5,1), background-color .12s',
                    }} />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'sequencer', title: 'Glyph Sequencer', group: 'controls',
  desc: 'A playable 4×12 step sequencer. Kick, snare, hat and blip are synthesised live with WebAudio.',
  android: `@Composable
fun GlyphSequencer() {
    val grid = remember { mutableStateListOf(*INIT.map { r -> r.map { it == '1' }.toMutableStateList() }.toTypedArray()) }
    var playing by remember { mutableStateOf(false) }
    var step by remember { mutableIntStateOf(-1) }
    val synth = remember { DrumSynth() }                 // SoundPool with 4 one-shots
    LaunchedEffect(playing) {
        while (playing) { step = (step + 1) % 12
            grid.forEachIndexed { t, row -> if (row[step]) synth.play(t) }
            delay(60_000L / 116 / 2) }
        step = -1
    }
    Column {
        IconButton({ playing = !playing }) { Icon(if (playing) Icons.Filled.Pause else Icons.Filled.PlayArrow, null) }
        grid.forEachIndexed { t, row -> Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            row.forEachIndexed { s, on -> Box(Modifier.size(16.dp).clip(RoundedCornerShape(5.dp))
                .background(when { on && s == step -> fg; on -> Accent; else -> fg.copy(0.08f) })
                .clickable { row[s] = !on }) } } }
    }
}`,
  ios: `struct GlyphSequencer: View {
    @State private var grid = INIT.map { $0.map { $0 == "1" } }
    @State private var playing = false
    @State private var step = -1
    let synth = DrumSynth()                                  // AVAudioEngine + 4 AVAudioPlayerNodes
    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            Button(playing ? "Pause" : "Play", systemImage: playing ? "pause.fill" : "play.fill") { playing.toggle() }
            ForEach(0..<4, id: \\.self) { t in
                HStack(spacing: 4) { ForEach(0..<12, id: \\.self) { s in
                    RoundedRectangle(cornerRadius: 5)
                        .fill(grid[t][s] ? (s == step ? .white : .red) : .primary.opacity(0.08))
                        .frame(width: 16, height: 16).scaleEffect(s == step && grid[t][s] ? 1.15 : 1)
                        .onTapGesture { grid[t][s].toggle() }
                } }
            }
        }
        .task(id: playing) {
            while playing {
                step = (step + 1) % 12
                for t in 0..<4 where grid[t][step] { synth.play(t) }
                try? await Task.sleep(for: .seconds(60.0 / 116 / 2))
            }
            step = -1
        }
    }
}`,
};
