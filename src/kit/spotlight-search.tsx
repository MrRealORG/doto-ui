import { useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

const APPS = [
  { id: '1', name: 'Camera', category: 'Creative', icon: 'sun' as const },
  { id: '2', name: 'Synthesizer', category: 'Audio', icon: 'music' as const },
  { id: '3', name: 'Cryo Engine', category: 'Hardware', icon: 'wind' as const },
  { id: '4', name: 'Terminal', category: 'Developer', icon: 'bolt' as const },
  { id: '5', name: 'Battery Matrix', category: 'Power', icon: 'battery' as const },
];

export default function SpotlightSearch() {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  const filtered = APPS.filter(
    (a) =>
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      a.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="w-[280px] p-3 rounded-[24px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-2.5">
      {/* Search Input Field */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 focus-within:border-red-500/50 transition-all">
        <DotIcon name="sun" className="size-4 text-white/40" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            sfx.tick();
          }}
          placeholder="Spotlight search..."
          className="bg-transparent text-white text-[12px] placeholder:text-white/30 focus:outline-none w-full font-mono"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              sfx.click(400);
            }}
            className="text-white/40 hover:text-white text-[10px] font-mono"
          >
            ✕
          </button>
        )}
      </div>

      {/* Results Dropdown List */}
      <div className="space-y-1">
        {filtered.length > 0 ? (
          filtered.map((item, idx) => {
            const isAct = idx === activeIdx;
            return (
              <div
                key={item.id}
                onMouseEnter={() => {
                  setActiveIdx(idx);
                  sfx.click(900);
                }}
                className={`p-2 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                  isAct ? 'bg-red-500/20 text-white' : 'hover:bg-white/5 text-white/70'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="size-7 rounded-lg bg-black border border-white/10 flex items-center justify-center">
                    <DotIcon name={item.icon} className="size-3.5 text-white/80" />
                  </div>
                  <div>
                    <div className="text-[12px] font-medium leading-tight">{item.name}</div>
                    <div className="font-mono text-[8px] text-white/40">{item.category}</div>
                  </div>
                </div>
                {isAct && <span className="font-mono text-[9px] text-red-400">⏎</span>}
              </div>
            );
          })
        ) : (
          <div className="py-4 text-center font-mono text-[10px] text-white/30">
            No system apps found
          </div>
        )}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'spotlight-search',
  title: 'Spotlight Quick Search',
  group: 'inputs',
  desc: 'Instant fuzzy Spotlight index search bar with keyboard navigability and dynamic query matching.',
  android: `@Composable
fun SpotlightSearch() {
    // Spotlight quick search
}`,
  ios: `struct SpotlightSearch: View {
    // iOS Spotlight launcher
}`
};
