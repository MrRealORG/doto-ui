import { useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

const PRESETS = [
  { id: '1', name: 'Standard Mode', desc: 'Default OS layout' },
  { id: '2', name: 'Matrix Focus', desc: 'High-contrast monochrome' },
  { id: '3', name: 'RealHackers Red', desc: 'Dev & engineering HUD' },
];

export default function ModalDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState('3');

  const openModal = () => {
    setIsOpen(true);
    sfx.shutter();
  };

  const closeModal = () => {
    setIsOpen(false);
    sfx.click(500);
  };

  const confirm = () => {
    setIsOpen(false);
    sfx.pop();
  };

  return (
    <div className="w-[260px] flex flex-col items-center gap-3">
      {/* Trigger Button */}
      <button
        onClick={openModal}
        className="w-full py-3 px-4 rounded-[20px] bg-red-600/10 border border-red-500/30 text-white flex items-center justify-between hover:bg-red-600/20 transition-all shadow-lg group"
      >
        <div className="flex items-center gap-2.5">
          <DotIcon name="bolt" className="size-4 text-red-500" />
          <span className="text-[12px] font-semibold">Deploy Config</span>
        </div>
        <span className="font-mono text-[9px] text-red-400 font-bold group-hover:translate-x-1 transition-transform">
          PROMPT ➔
        </span>
      </button>

      {/* Interactive Modal Sheet Preview */}
      {isOpen && (
        <div className="relative w-full p-4 rounded-[24px] bg-[#121216] border border-white/15 shadow-2xl flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-1 border-b border-white/5">
            <span className="font-mono text-[10px] tracking-wider uppercase text-white/50">System Target</span>
            <button
              onClick={closeModal}
              className="size-5 rounded-full bg-white/10 text-white/60 hover:text-white flex items-center justify-center text-xs font-mono"
            >
              ✕
            </button>
          </div>

          {/* Options */}
          <div className="space-y-1.5">
            {PRESETS.map((p) => {
              const isSel = selectedPreset === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPreset(p.id);
                    sfx.click(800);
                  }}
                  className={`w-full p-2 rounded-xl text-left border transition-all flex items-center justify-between ${
                    isSel
                      ? 'bg-red-500/15 border-red-500/40 text-white'
                      : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
                  }`}
                >
                  <div>
                    <div className="text-[11px] font-semibold">{p.name}</div>
                    <div className="text-[9px] font-mono opacity-50">{p.desc}</div>
                  </div>
                  {isSel && <span className="size-2 rounded-full bg-red-500 shadow-[0_0_8px_#ff1f2c]" />}
                </button>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={closeModal}
              className="flex-1 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/70 font-mono text-[10px]"
            >
              Dismiss
            </button>
            <button
              onClick={confirm}
              className="flex-1 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono text-[10px] font-bold shadow-[0_0_12px_rgba(255,31,44,0.4)]"
            >
              Confirm
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'modal-dialog',
  title: 'Haptic Modal Prompt',
  group: 'feedback',
  desc: 'Spring-loaded popup dialog window with selectable system configurations and multi-channel audio confirmation.',
  android: `@Composable
fun ModalDialog() {
    // Custom modal sheet
}`,
  ios: `struct ModalDialog: View {
    // Glass modal sheet
}`
};
