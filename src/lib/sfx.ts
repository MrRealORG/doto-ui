/* nothing-sfx — synthesised iOS interaction sounds via Web Audio API.
   No audio files. All nodes route through a shared master gain + low-pass
   so the whole set reads as one device's speaker. */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
let volume = 0.85;

function ac(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = enabled ? volume : 0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 9500; lp.Q.value = 0.4;
    master.connect(lp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const out = (): AudioNode => master!;

function tone(f: number, dur: number, vol: number, type: OscillatorType = 'sine', ramp = 1.8, at = 0) {
  const c = ac(), t = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(40, f / ramp), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out());
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, freq = 4000, q = 1.2, at = 0) {
  const c = ac(), t = c.currentTime + at;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out());
  s.start(t); s.stop(t + dur + 0.02);
}

function whooshNoise(dur: number, vol: number, from: number, to: number) {
  const c = ac(), t = c.currentTime;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.6;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out());
  s.start(t); s.stop(t + dur + 0.02);
}

export const sfx = {
  init: () => ac(),
  setEnabled: (value: boolean) => { enabled = value; if (ctx && master) master.gain.setTargetAtTime(enabled ? volume : 0, ctx.currentTime, 0.025); },
  setVolume: (value: number) => { volume = Math.max(0, Math.min(1, value)); if (ctx && master && enabled) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.025); },
  click: (freq = 2400) => { noise(0.012, 0.05, freq * 2.2, 0.8); tone(freq, 0.035, 0.1, 'sine', 2.2); },
  tap: () => tone(1800, 0.03, 0.07, 'sine', 2.5),
  slide: () => noise(0.03, 0.045, 2200, 1),
  tick: () => { noise(0.008, 0.04, 5200, 2); tone(3800, 0.015, 0.03, 'sine', 4); },
  pop: () => { tone(340, 0.055, 0.11, 'sine', 1.6); noise(0.014, 0.04, 3000, 1); },
  on: () => { tone(880, 0.07, 0.12); tone(1760, 0.06, 0.07, 'sine', 3, 0.018); },
  off: () => tone(660, 0.07, 0.09, 'sine', 3.5),
  success: () => { tone(1175, 0.13, 0.13); tone(1568, 0.16, 0.11, 'sine', 2.2, 0.065); },
  chime: () => { tone(1046, 0.12, 0.1); tone(1318, 0.12, 0.09, 'sine', 2, 0.07); tone(1568, 0.2, 0.09, 'sine', 2, 0.14); },
  error: () => { tone(220, 0.12, 0.12); tone(180, 0.1, 0.09, 'sine', 1.2, 0.085); },
  del: () => tone(320, 0.16, 0.1, 'sine', 4),
  send: () => { whooshNoise(0.14, 0.05, 700, 2600); tone(620, 0.07, 0.07, 'sine', 0.5); },
  receive: () => { tone(1320, 0.055, 0.09, 'sine', 2.2); noise(0.01, 0.025, 5000); },
  hold: () => tone(180, 0.18, 0.08, 'sine', 1.1),
  bounce: () => { tone(520, 0.05, 0.07); tone(780, 0.04, 0.035, 'sine', 1.5, 0.04); },
  whoosh: () => whooshNoise(0.26, 0.04, 500, 3200),
  unlock: () => { tone(523, 0.08, 0.11); tone(659, 0.08, 0.09, 'sine', 1.1, 0.06); tone(784, 0.13, 0.08, 'sine', 1.1, 0.12); },
  startup: () => { tone(130, 0.5, 0.06, 'sine', 1.4); tone(523, 0.1, 0.08, 'sine', 1.2, 0.12); tone(659, 0.1, 0.07, 'sine', 1.2, 0.2); tone(784, 0.22, 0.08, 'sine', 1.1, 0.28); },
  /** camera / trigger — two hard transients */
  shutter: () => { tone(1400, 0.02, 0.09, 'sine', 7); tone(900, 0.03, 0.1, 'sine', 5.6, 0.035); noise(0.018, 0.05, 3400, 1.4, 0.035); },

  /* ─────────── cinematic launch-film layer ─────────── */

  /** 00:00 — deep sub-bass drop + warm dark analog swell */
  subDrop: () => {
    const c = ac(), t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(34, t + 0.9);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
    o.connect(g).connect(out()); o.start(t); o.stop(t + 1.05);
    /* warm analog swell riding on top */
    tone(150, 1.5, 0.11, 'triangle', 2.6, 0.03);
    tone(220, 1.4, 0.06, 'sine', 3, 0.1);
  },

  /** 00:06 — heavy clean beat drop + LED matrix power-on hum */
  beatDrop: () => {
    const c = ac(), t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(58, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.62, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    o.connect(g).connect(out()); o.start(t); o.stop(t + 0.75);
    /* static LED power-on hum */
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * 0.7), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.35;
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 1.4;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.11, t + 0.08);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    s.connect(f).connect(ng).connect(out()); s.start(t); s.stop(t + 0.72);
  },

  /** 00:03 — crisp tactile mechanical switch tick (nav pill slide) */
  switchTick: (i = 0) => {
    tone(2100 + i * 260, 0.022, 0.1, 'square', 3.2);
    noise(0.012, 0.06, 4200, 1.6);
  },

  /** 00:09 — airy low-end camera whoosh on the 3D tilt */
  cameraWhoosh: () => {
    const c = ac(), t = c.currentTime;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * 0.75), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.4;
    f.frequency.setValueAtTime(180, t);
    f.frequency.exponentialRampToValueAtTime(1900, t + 0.75);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    s.connect(f).connect(g).connect(out()); s.start(t); s.stop(t + 0.77);
    tone(70, 0.6, 0.2, 'sine', 2.2);
  },

  /** 00:09 — Apple-style haptic tap on button press */
  hapticTap: () => { tone(165, 0.045, 0.3, 'sine', 1.25); noise(0.02, 0.05, 900, 1.4); },

  /** 00:13 — fast digital rotary counter tick (one per roll frame) */
  counterTick: (v = 0) => {
    const step = 1 + (v / 668) * 5;
    tone(760 + step * 190, 0.016, 0.07, 'square', 2.6);
  },

  /** 00:13 — magnetic slider zip while dragging */
  sliderZip: () => noise(0.09, 0.05, 1100, 1.1),

  /** 00:18 — rising synth sweep as layers float up in Z */
  riseSweep: () => {
    const c = ac(), t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(760, t + 1.05);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(420, t);
    f.frequency.exponentialRampToValueAtTime(2600, t + 1.05);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.34);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
    o.connect(f).connect(g).connect(out()); o.start(t); o.stop(t + 1.08);
  },

  /** 00:18 — glass pop on the copy chip */
  glassPop: () => { tone(920, 0.05, 0.1, 'sine', 2.4); noise(0.03, 0.07, 5200, 2); tone(1380, 0.05, 0.05, 'sine', 2.6, 0.01); },

  /** 00:24 — rapid mechanical relay click synced to the slot swaps */
  relayClick: () => { noise(0.014, 0.09, 3000, 2.2); tone(1200, 0.014, 0.07, 'square', 3.4); },

  /** 00:28 — deep cinematic sub-boom impact + ambient tail */
  subBoom: () => {
    const c = ac(), t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(78, t);
    o.frequency.exponentialRampToValueAtTime(27, t + 1.9);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.58, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.0);
    o.connect(g).connect(out()); o.start(t); o.stop(t + 2.05);
    tone(196, 1.8, 0.07, 'sine', 2.8, 0.04);
    tone(294, 1.5, 0.04, 'sine', 3, 0.12);
  },
};
export type SfxName = Exclude<keyof typeof sfx, 'init'>;