import { useEffect, useState } from 'react';
import CopyCommand from './CopyCommand';
import { installCmd, shadcnCmd } from '../lib/install';

type Tool = 'cli' | 'shadcn';
const KEY = 'doto-install-tool';
const EVT = 'doto-install-tool';
const read = (): Tool => { try { return localStorage.getItem(KEY) === 'shadcn' ? 'shadcn' : 'cli'; } catch { return 'cli'; } };

/** Install bar with a doto-ui-cli | shadcn switch. The choice is remembered and shared by every bar on the page. */
export default function InstallTabs({ name, size = 'md', className = '' }: { name: string; size?: 'sm' | 'md'; className?: string }) {
  const [tool, setTool] = useState<Tool>(read);
  useEffect(() => {
    const on = () => setTool(read());
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  const pick = (t: Tool) => {
    try { localStorage.setItem(KEY, t); } catch { /* private mode */ }
    setTool(t);
    window.dispatchEvent(new Event(EVT));
  };
  const tabs: [Tool, string][] = [['cli', 'doto-ui-cli'], ['shadcn', 'shadcn']];
  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <div role="tablist" aria-label="Install with" className="flex gap-1">
        {tabs.map(([t, label]) => (
          <button key={t} role="tab" aria-selected={tool === t} onClick={() => pick(t)}
            className={`press rounded-full px-2.5 py-1 font-mono text-[10.5px] transition-colors ${tool === t ? 'bg-fg text-bg' : 'border border-line text-muted hover:text-fg'}`}>
            {label}
          </button>
        ))}
      </div>
      <CopyCommand cmd={tool === 'cli' ? installCmd(name) : shadcnCmd(name)} size={size} label="Install command copied" />
    </div>
  );
}
