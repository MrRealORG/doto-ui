import { useState } from 'react';
import { useStore } from '../store';
import type { Tab } from '../store';
import { Sun, Moon } from 'lucide-react';

const SWATCHES = ['#ff1f2c', '#ffb800', '#00d46a', '#3e8bff', '#b44bff', '#f2f1ec'];

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Index' },
  { id: 'icons', label: 'Icons' },
  { id: 'widgets', label: 'Widgets' },
  { id: 'components', label: 'Components' },
  { id: 'about', label: 'About' },
];

export default function Nav() {
  const { tab, setTab, theme, toggleTheme, accent, setAccent, sound, setSound } = useStore();
  const [pick, setPick] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[62px] bg-bg/95 backdrop-blur-2xl">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-8">
        <button onClick={() => setTab('overview')} className="spring flex items-center gap-2.5" aria-label="Doto UI home">
          <span className="relative grid size-2.5 place-items-center">
            <span className="size-2.5 rounded-full bg-accent" />
            <span className="absolute inset-0 animate-ping rounded-full bg-accent/40 [animation-duration:2.6s]" />
          </span>
          <span className="hidden whitespace-nowrap font-dot text-[17px] leading-none tracking-[.14em] sm:inline">DOTO UI</span>
        </button>

        <nav className="flex items-center gap-0.5 sm:gap-2">
          {TABS.map(({ id, label }) => {
            const on = tab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`spring relative whitespace-nowrap px-2 py-2 text-[12.5px] font-medium sm:px-3.5 ${id === 'overview' ? 'hidden sm:block' : ''} ${on ? 'text-fg' : 'text-muted hover:text-fg'}`}
              >
                {label}
                <span
                  className="absolute -bottom-0.5 left-1/2 size-1 rounded-full bg-accent spring"
                  style={{ transform: `translateX(-50%) scale(${on ? 1 : 0})` }}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-0.5">
          <div className="relative">
            <button onClick={() => setPick(!pick)} aria-label="Accent colour" aria-expanded={pick}
              className="grid size-9 place-items-center rounded-full transition-colors hover:bg-soft">
              <span className="size-3 rounded-full" style={{ background: accent, boxShadow: `0 0 0 2px var(--bg), 0 0 0 3.5px ${accent}` }} />
            </button>
            {pick && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPick(false)} />
                <div className="morph-in absolute right-0 top-11 z-50 flex items-center gap-2 rounded-full p-2"
                  style={{ background: 'var(--surface)', boxShadow: 'inset 0 0 0 .5px var(--hair), var(--drop)', transformOrigin: 'top right' }}>
                  {SWATCHES.map((c) => (
                    <button key={c} onClick={() => setAccent(c)} aria-label={`Accent ${c}`}
                      className="size-6 rounded-full transition-transform hover:scale-110 active:scale-95"
                      style={{ background: c, boxShadow: accent === c ? `0 0 0 2px var(--surface), 0 0 0 3.5px ${c}` : 'inset 0 0 0 1px rgba(128,128,128,.25)' }} />
                  ))}
                  <label title="Custom" className="relative size-6 cursor-pointer overflow-hidden rounded-full"
                    style={{ background: 'conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)' }}>
                    <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
                  </label>
                </div>
              </>
            )}
          </div>
          <button onClick={() => setSound(!sound)} aria-label={sound ? 'Mute' : 'Unmute'}
            className="spring grid size-9 place-items-center rounded-full text-muted hover:bg-soft hover:text-fg">
            <svg viewBox="0 0 16 14" width="16" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              {sound ? <><polygon points="1,5 4,5 7,1 7,13 4,9 1,9" /><path d="M10 3.5Q12.5 7 10 10.5" /></>
                     : <><polygon points="1,5 4,5 7,1 7,13 4,9 1,9" /><line x1="12" y1="4" x2="15" y2="10" /><line x1="15" y1="4" x2="12" y2="10" /></>}
            </svg>
          </button>
          <button onClick={toggleTheme} aria-label="Toggle theme"
            className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-soft hover:text-fg">
            {theme === 'dark' ? <Sun size={16} strokeWidth={1.7} /> : <Moon size={16} strokeWidth={1.7} />}
          </button>
        </div>
      </div>
      <div className="h-px w-full bg-line" />
    </header>
  );
}
