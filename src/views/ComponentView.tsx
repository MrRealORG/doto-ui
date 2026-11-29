import { useMemo, useState } from 'react';
import { COMPONENTS } from '../lib/ccode';
import { KIT_NODES } from '../components/Kits';
import { KIT_COMPONENTS } from '../kit/registry';
import PreviewCard from '../components/PreviewCard';
import { useStore } from '../store';

const GROUPS: { id: string; label: string; ids: string[] }[] = [
  { id: 'depth', label: '3D & Depth', ids: ['ring-carousel', 'holo-panel', 'depth-text', 'parallax-depth', 'image-glass', 'card-deck'] },
  { id: 'controls', label: 'Controls', ids: ['liquid-switch', 'goo-switch', 'mechanical-keycap', 'elastic-slider', 'stardust-slider', 'thermal', 'scrubber', 'sequencer', 'lamp-switch', 'range-slider', 'segmented', 'dial', 'joystick', 'slide', 'magnetic', 'chip', 'stepper', 'rating', 'volume', 'wheel'] },
  { id: 'cards', label: 'Cards', ids: ['cover-flow', 'swipe-deck', 'tilt-card', 'ride', 'pricing', 'balance', 'chartcard', 'task', 'weather-card', 'player', 'swap-card-v2', 'add-to-cart-v2', 'notify', 'stat', 'stack'] },
  { id: 'motion', label: 'Motion & Canvas', ids: ['liquid-ether', 'pixel-snow', 'particle-type', 'dot-canvas', 'ai-image-gen', 'interactive-dot-grid', 'magnetic-target', 'aurora', 'flow-lines', 'pixel-reveal', 'glitch-text', 'spotlight-card', 'star-border', 'split-text', 'dot-marquee', 'flip-clock', 'scramble', 'dot-lens'] },
  { id: 'nav', label: 'Navigation', ids: ['island', 'status-bar', 'dock', 'morph-menu', 'notch', 'tabs', 'tabbar', 'pagination', 'timeline'] },
  { id: 'inputs', label: 'Inputs', ids: ['passcode-keypad', 'password', 'shortcut', 'search', 'command', 'otp', 'composer', 'input', 'upload', 'range'] },
  { id: 'feedback', label: 'Feedback', ids: ['volume-hud', 'hold-confirm', 'pull-refresh', 'like-burst', 'toast', 'alert', 'sheet', 'snackbar', 'copy', 'delete', 'badge', 'skeleton', 'loader', 'progress', 'ring'] },
  { id: 'lists', label: 'Lists', ids: ['reorder-list', 'reactions', 'long-press', 'listrow', 'members', 'chat-bubbles-v2', 'accordion', 'menu'] },
];
/* any kit file not curated above still shows up in its group */
for (const k of KIT_COMPONENTS) {
  const g = GROUPS.find((x) => x.id === k.group);
  if (g && !GROUPS.some((x) => x.ids.includes(k.id))) g.ids.push(k.id);
}

import { Footer } from './Overview';

export default function ComponentView() {
  const s = useStore();
  const [group, setGroup] = useState('all');
  const visible = useMemo(() => (group === 'all' ? GROUPS : GROUPS.filter((g) => g.id === group)), [group]);
  let n = 0;

  return (
    <div className="mx-auto max-w-[1280px] px-5 pb-28 sm:px-8">
      <div className="pt-12">
        <span className="lbl text-muted">03 — Components</span>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-dot text-[40px] leading-none sm:text-[56px]">iOS × Dot-matrix</h2>
          <span className="font-mono text-[11px] text-muted"><span className="text-fg">{COMPONENTS.length}</span> components · React · Compose · SwiftUI</span>
        </div>
        <p className="mt-4 max-w-md text-[14px] leading-relaxed text-muted">
          Crisp iOS materials, dot-matrix details and spring motion. Everything is live — press, drag, type and listen.
        </p>
        <div className="mt-8 flex max-w-full gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[{ id: 'all', label: 'All', ids: [] as string[] }, ...GROUPS].map((g) => (
            <button key={g.id} onClick={() => setGroup(g.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${g.id === group ? 'bg-fg text-bg' : 'text-muted hover:bg-soft hover:text-fg'}`}>
              {g.label}{g.id !== 'all' && <span className="ml-1.5 font-mono text-[10px] opacity-50">{g.ids.length}</span>}
            </button>
          ))}
        </div>
      </div>

      {visible.map((g) => {
        const items = g.ids.map((id) => COMPONENTS.find((c) => c.id === id)).filter((c): c is NonNullable<typeof c> => !!c);
        return (
          <section key={g.id} className="mt-14">
            <div className="mb-5 flex items-baseline justify-between border-b border-line pb-3">
              <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{g.label}</h3>
              <span className="font-mono text-[10px] text-muted">{items.length}</span>
            </div>
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((c) => {
                const Node = KIT_NODES[c.id];
                n += 1;
                return (
                  <PreviewCard key={c.id} label={c.title} desc={c.desc} index={String(n).padStart(2, '0')}
                    onCode={() => s.openDrawer({ kind: 'component', id: c.id })}
                    contentClass="min-h-[330px]">
                    {Node ? <Node /> : null}
                  </PreviewCard>
                );
              })}
            </div>
          </section>
        );
      })}
      <Footer />
    </div>
  );
}
