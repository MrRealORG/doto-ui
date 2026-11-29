import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import { ACC, FAINT, LINE } from './tokens';
import type { KitMeta } from './registry';

const VOICES = [
  { name: 'KICK', icon: 'bolt' as const }, { name: 'SNARE', icon: 'heart' as const },
  { name: 'HAT', icon: 'wind' as const }, { name: 'GLYPH', icon: 'sun' as const },
];
const PRESETS = [
  { id: 'pulse', name: 'Pulse', rows: ['1000100010001000','0000100000001000','1010101010101010','0000000100000000'] },
  { id: 'orbit', name: 'Orbit', rows: ['1000010000100000','0000100000001000','1010101010101010','0000000000010000'] },
  { id: 'signal', name: 'Signal', rows: ['1000101010001010','0000100000100000','1110111011101110','0000000100010001'] },
];
const toGrid = (p: string[]) => p.map((r) => [...r].map((x) => x === '1'));

export default function RingtoneMatrix() {
  const [grid, setGrid] = useState(toGrid(PRESETS[0].rows));
  const [preset, setPreset] = useState('pulse');
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const [bpm, setBpm] = useState(116);
  const [muted, setMuted] = useState(false);
  const live = useRef({ grid, muted });
  live.current = { grid, muted };
  const velocity = useRef(1);

  useEffect(() => {
    if (!playing) { setStep(-1); return; }
    let current = 0;
    const id = window.setInterval(() => {
      setStep(current);
      if (!live.current.muted && velocity.current > 0) {
        const row = live.current.grid;
        if (row[0][current]) sfx.tap();
        if (row[1][current]) sfx.click(1400);
        if (row[2][current]) sfx.tick();
        if (row[3][current]) sfx.chime();
      }
      current = (current + 1) % 16;
    }, 60000 / bpm / 4);
    return () => window.clearInterval(id);
  }, [playing, bpm]);

  const toggle = (r: number, c: number) => {
    setGrid((g) => g.map((row, ri) => row.map((v, ci) => ri === r && ci === c ? !v : v)));
    setPreset('custom'); sfx.tick();
  };
  const choose = (p: typeof PRESETS[number]) => { setPreset(p.id); setGrid(toGrid(p.rows)); sfx.pop(); };

  return (
    <div className="w-[310px] rounded-[26px] border border-line p-4" style={{ background: 'var(--surface)', boxShadow: 'inset 0 1px 0 var(--hi), var(--drop)' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-[12px]" style={{ background: `color-mix(in srgb, ${ACC} 14%, transparent)`, color: ACC }}><DotIcon name="music" cell={2.2} gap={1} r={1.35} className="size-5" /></span><div><div className="text-[13px] font-semibold leading-tight">Glyph Ringtone</div><div className="font-mono text-[8px] uppercase tracking-[.2em] opacity-40">4 voices · 16 steps</div></div></div>
        <button onClick={() => { setMuted(!muted); sfx.click(); }} aria-label={muted ? 'Unmute audio' : 'Mute audio'} className="grid size-8 place-items-center rounded-full" style={{ background: FAINT, opacity: muted ? .45 : 1 }}>{muted ? <VolumeX size={14} /> : <Volume2 size={14} />}</button>
      </div>
      <div className="mt-4 flex items-center gap-2.5">
        <button onClick={() => { setPlaying(!playing); playing ? sfx.off() : sfx.on(); }} aria-label={playing ? 'Pause' : 'Play'} className="grid size-10 place-items-center rounded-full text-[#0a0a0a] active:scale-90" style={{ background: ACC }}>
          {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="ml-0.5" />}
        </button>
        <div className="min-w-0 flex-1"><div className="flex justify-between font-mono text-[8px] uppercase tracking-[.18em] opacity-45"><span>Tempo</span><span>{bpm} bpm</span></div><input aria-label="Tempo" type="range" min="72" max="156" value={bpm} onChange={(e) => setBpm(+e.target.value)} className="mt-2 w-full" /></div>
        <span className="font-mono text-[8px] tabular-nums opacity-35">{String(Math.floor(60000 / bpm / 4)).padStart(3,'0')}ms</span>
      </div>
      <div className="mt-4 space-y-2">
        {grid.map((row, r) => <div key={VOICES[r].name} className="flex items-center gap-2">
          <div className="flex w-[46px] shrink-0 items-center gap-1.5"><DotIcon name={VOICES[r].icon} cell={1.6} gap={.8} r={1.1} className="size-[14px] opacity-55"/><span className="font-mono text-[7px] tracking-[.06em] opacity-45">{VOICES[r].name}</span></div>
          <div className="grid flex-1 grid-cols-16 gap-[3px]">
            {row.map((on, c) => <button key={c} aria-label={`${VOICES[r].name} step ${c+1}`} aria-pressed={on} onClick={() => toggle(r,c)} className="aspect-square min-w-0 rounded-[3px]"
              style={{ background: on ? (step===c ? 'var(--fg)' : ACC) : step===c ? 'color-mix(in srgb, var(--fg) 18%, transparent)' : FAINT, boxShadow: on&&step===c?`0 0 7px ${ACC}`:'none', transform: playing&&step===c?'scaleY(1.2)':'none', marginLeft: c>0&&c%4===0?2:0, transition:'transform .15s,background .12s' }}/>) }
          </div>
        </div>)}
      </div>
      <div className="mt-4 flex items-center justify-between border-t pt-3" style={{ borderColor: LINE }}>
        <div className="flex gap-1">{PRESETS.map((p) => <button key={p.id} onClick={() => choose(p)} className="rounded-full px-2 py-1 font-mono text-[8px] uppercase tracking-[.1em]" style={{ background: preset===p.id?'var(--fg)':FAINT,color:preset===p.id?'var(--bg)':undefined }}>{p.name}</button>)}</div>
        <div className="flex h-4 items-end gap-[2px]">{[0,1,2,3,4].map(i=><span key={i} className="w-[2px] rounded-full" style={{height:'100%',background:ACC,transform:'scaleY(.18)',animation:playing&&!muted?`eq ${.45+i*.08}s ease-in-out ${i*.07}s infinite alternate`:'none'}}/>)}</div>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'ringtone-matrix', title: 'Glyph Ringtone Composer', group: 'controls',
  desc: 'Four-voice 16-step sequencer with editable patterns, tempo, volume and synthetic Glyph tones.',
  android: `@Composable
fun RingtoneMatrix() {
    val pattern = remember { mutableStateListOf(*PULSE_PATTERN) }
    var bpm by remember { mutableIntStateOf(116) }; var playing by remember { mutableStateOf(false) }; var step by remember { mutableIntStateOf(-1) }
    LaunchedEffect(playing, bpm) { while (playing) { step=(step+1)%16; drumMachine.trigger(pattern,step); delay(60_000L/bpm/4) } }
    Column { Transport(playing,{playing=!playing},bpm,{bpm=it}); repeat(4) { row -> Row { repeat(16) { col ->
        Box(Modifier.size(15.dp).background(if(pattern[row*16+col]) Accent else fg.copy(.08f)).clickable { pattern[row*16+col]=!pattern[row*16+col] })
    } } } }
}`,
  ios: `struct RingtoneMatrix: View {
    @State private var pattern = pulsePattern; @State private var bpm = 116; @State private var playing = false; @State private var step = -1
    let timer = Timer.publish(every: 60.0 / 116 / 4, on: .main, in: .common).autoconnect()
    var body: some View {
        VStack { Transport(playing: $playing, bpm: $bpm)
            ForEach(0..<4,id:\\.self) { row in HStack(spacing:3) { ForEach(0..<16,id:\\.self) { col in
                RoundedRectangle(cornerRadius:3).fill(pattern[row][col] ? (step == col ? .white : .red) : .primary.opacity(.08)).onTapGesture { pattern[row][col].toggle() }
            } } }
        }.onReceive(timer) { _ in if playing { step=(step+1)%16; synth.trigger(pattern,step) } }
    }
}`,
};
