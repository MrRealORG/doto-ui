export interface Scene {
  id: string;
  dur: number; // ms
  chapter: string;
  cues: number[]; // ms offsets within the scene
}

export const SCENES: Scene[] = [
  { id: 'hook', dur: 3000, chapter: 'THE HOOK', cues: [0, 1600] },
  { id: 'navbar', dur: 3000, chapter: 'NAVIGATION', cues: [380, 1300, 2220] },
  { id: 'hero', dur: 2000, chapter: 'HERO REVEAL', cues: [0, 900] },
  { id: 'dashboard', dur: 4000, chapter: '3D DASHBOARD', cues: [700, 2600, 3350] },
  { id: 'counter', dur: 4000, chapter: 'COUNTER', cues: [0, 1500, 2200, 2900] },
  { id: 'widgets', dur: 5000, chapter: 'Z-SPACE WIDGETS', cues: [200, 900, 2300, 3600, 4100] },
  { id: 'slots', dur: 3000, chapter: 'SIGNATURE', cues: [0, 350, 700, 1050, 1400, 1750] },
  { id: 'signoff', dur: 7000, chapter: 'SIGN-OFF', cues: [900, 4600] },
];

export const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0); // 34 000 ms

export function sceneTimes(sceneIndex: number, elapsed: number) {
  const start = SCENES.slice(0, sceneIndex).reduce((a, s) => a + s.dur, 0);
  const t = sceneIndex === SCENES.length - 1 ? Math.min(sceneIndex, elapsed - start) : Math.max(0, elapsed - start);
  return { start, t, p: t / SCENES[sceneIndex].dur };
}

export const fmt = (ms: number) => `00:${String(Math.max(0, Math.floor(ms / 1000))).padStart(2, '0')}`;
export const ease = (p: number) => 1 - Math.pow(1 - p, 3);
export const ramp = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
