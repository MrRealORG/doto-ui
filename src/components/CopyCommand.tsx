import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useStore } from '../store';

/** One-line terminal command with a copy button — dot-matrix prompt, mono text. */
export default function CopyCommand({ cmd, className = '', size = 'md', label }: { cmd: string; className?: string; size?: 'sm' | 'md'; label?: string }) {
  const { copy } = useStore();
  const [done, setDone] = useState(false);
  const click = () => {
    copy(cmd, label ?? 'Command copied');
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <div className={`group/cmd flex min-w-0 items-center gap-2 rounded-full border border-line bg-panel/80 backdrop-blur ${size === 'sm' ? 'py-1 pl-3.5 pr-1' : 'py-1.5 pl-4 pr-1.5'} ${className}`}>
      <span className="font-mono text-[12px] text-accent select-none" aria-hidden>$</span>
      <code className={`min-w-0 flex-1 truncate font-mono text-fg ${size === 'sm' ? 'text-[11.5px]' : 'text-[12.5px]'}`} title={cmd}>{cmd}</code>
      <button onClick={click} aria-label={`Copy: ${cmd}`}
        className={`press grid shrink-0 place-items-center rounded-full transition-colors ${size === 'sm' ? 'size-7' : 'size-8'} ${done ? 'bg-accent text-[#0a0a0a]' : 'bg-soft text-muted hover:bg-fg hover:text-bg'}`}>
        {done ? <Check size={13} strokeWidth={2.6} /> : <Copy size={13} />}
      </button>
    </div>
  );
}
