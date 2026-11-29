import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { sfx } from './lib/sfx';

export type Tab = 'overview' | 'icons' | 'widgets' | 'components' | 'about';
export type DrawerData = { kind: 'icon' | 'widget' | 'component'; id: string } | null;

export interface Store {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  accent: string;
  setAccent: (c: string) => void;
  size: number;
  setSize: (n: number) => void;
  stroke: number;
  setStroke: (n: number) => void;
  anim: string;
  setAnim: (a: string) => void;
  speed: number;
  setSpeed: (n: number) => void;
  motion: 'always' | 'hover';
  setMotion: (m: 'always' | 'hover') => void;
  dotted: boolean;
  setDotted: (b: boolean) => void;
  sound: boolean;
  setSound: (b: boolean) => void;
  dotGap: number;
  setDotGap: (n: number) => void;
  tab: Tab;
  setTab: (t: Tab) => void;
  drawer: DrawerData;
  openDrawer: (d: NonNullable<DrawerData>) => void;
  closeDrawer: () => void;
  toasts: { id: number; msg: string }[];
  toast: (msg: string) => void;
  copy: (text: string, label?: string) => void;
}

const Ctx = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(Ctx);

let tid = 0;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [accent, setAccent] = useState('#ff1f2c');
  const [size, setSize] = useState(26);
  const [stroke, setStroke] = useState(1.6);
  const [anim, setAnim] = useState('auto');
  const [speed, setSpeed] = useState(1);
  const [motion, setMotion] = useState<'always' | 'hover'>('always');
  const [dotted, setDotted] = useState(false);
  const [sound, setSound] = useState(true);
  const [dotGap, setDotGap] = useState(3.2);
  const [tab, setTab] = useState<Tab>('overview');
  const [drawer, setDrawer] = useState<DrawerData>(null);
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent);
  }, [accent]);

  useEffect(() => { sfx.setEnabled(sound); }, [sound]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

  const toast = useCallback((msg: string) => {
    const id = ++tid;
    setToasts((t) => [...t.slice(-3), { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2400);
  }, []);

  const copy = useCallback(
    (text: string, label?: string) => {
      const done = () => toast(label ?? 'Copied to clipboard');
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch { /* noop */ }
        ta.remove();
        done();
      }
    },
    [toast]
  );

  const openDrawer = useCallback((d: NonNullable<DrawerData>) => setDrawer(d), []);
  const closeDrawer = useCallback(() => setDrawer(null), []);

  const value = useMemo(
    () => ({
      theme, toggleTheme, accent, setAccent, size, setSize, stroke, setStroke,
      anim, setAnim, speed, setSpeed, motion, setMotion, dotted, setDotted, dotGap, setDotGap, sound, setSound, tab, setTab,
      drawer, openDrawer, closeDrawer, toasts, toast, copy,
    }),
    [theme, toggleTheme, accent, size, stroke, anim, speed, motion, dotted, dotGap, sound, tab, drawer, toasts, toast, copy, openDrawer, closeDrawer]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
