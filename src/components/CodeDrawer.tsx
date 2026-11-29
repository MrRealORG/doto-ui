import { useEffect, useState, type ReactNode } from 'react';
import { X, Copy, Eye, Globe, Smartphone, Apple } from 'lucide-react';
import { useStore } from '../store';
import CodeBlock from './CodeBlock';
import CopyCommand from './CopyCommand';
import { linkClick } from '../lib/router';

export interface DrawerView {
  title: string;
  subtitle: string;
  tags: string[];
  preview: ReactNode;
  codes: { web: string; android: string; ios: string };
  /** registry name when the piece can be installed with the CLI */
  install?: string;
}

const T = [
  { id: 'preview', label: 'Preview', icon: Eye },
  { id: 'web', label: 'Web · React', icon: Globe },
  { id: 'android', label: 'Android · Compose', icon: Smartphone },
  { id: 'ios', label: 'iOS · SwiftUI', icon: Apple },
] as const;

export default function CodeDrawer({ data, onClose }: { data: DrawerView | null; onClose: () => void }) {
  const { copy } = useStore();
  const [tab, setTab] = useState<(typeof T)[number]['id']>('preview');

  useEffect(() => { setTab('preview'); }, [data]);

  useEffect(() => {
    if (!data) return;
    document.body.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', esc);
    };
  }, [data, onClose]);

  if (!data) return null;

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <aside className="slide-in absolute inset-y-0 right-0 w-full sm:w-[540px] border-l border-line bg-bg/95 backdrop-blur-2xl flex flex-col">
        <div className="flex items-start gap-3 p-5 border-b border-line">
          <div className="flex-1 min-w-0">
            <div className="lbl text-accent mb-1.5">{data.subtitle}</div>
            <h3 className="font-dot text-xl leading-tight truncate">{data.title}</h3>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {data.tags.map((t) => (
                <span key={t} className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-muted">{t}</span>
              ))}
            </div>
          </div>
          <button onClick={onClose} className="press grid place-items-center size-9 rounded-full border border-line bg-panel hover:border-accent/60" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {data.install && (
          <div className="flex flex-col gap-2 border-b border-line px-5 py-3.5">
            <div className="flex items-center justify-between">
              <span className="lbl text-muted">Install</span>
              <a href={`/docs/components/${data.install}`} onClick={linkClick(`/docs/components/${data.install}`, onClose)}
                className="lbl text-muted hover:text-accent">Docs →</a>
            </div>
            <CopyCommand cmd={`npx doto-ui-cli add ${data.install}`} size="sm" label="Install command copied" />
          </div>
        )}

        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-line overflow-x-auto">
          {T.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`press shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                tab === id ? 'bg-fg text-bg' : 'border border-line text-muted hover:text-fg'
              }`}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
          {tab !== 'preview' && (
            <button
              onClick={() => copy(data.codes[tab as 'web' | 'android' | 'ios'], `${T.find((x) => x.id === tab)?.label} code copied`)}
              className="press ml-auto shrink-0 flex items-center gap-1.5 rounded-full bg-accent text-[#0a0a0a] px-3 py-1.5 text-[12px] font-semibold"
            >
              <Copy size={13} /> Copy
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'preview' ? (
            <div className="grid place-items-center min-h-[380px] rounded-2xl border border-line bg-panel/60 p-8"
              style={{ backgroundImage: 'radial-gradient(circle, color-mix(in srgb, var(--fg) 8%, transparent) 1px, transparent 1.3px)', backgroundSize: '20px 20px' }}>
              {data.preview}
            </div>
          ) : (
            <CodeBlock code={data.codes[tab as 'web' | 'android' | 'ios']} />
          )}
        </div>

        <div className="px-5 py-3 border-t border-line flex items-center justify-between">
          <span className="lbl text-muted">DOTO UI — GLYPH SYSTEM</span>
          <span className="flex gap-1">
            <span className="size-1.5 rounded-full bg-accent" />
            <span className="size-1.5 rounded-full bg-fg/30" />
            <span className="size-1.5 rounded-full bg-fg/30" />
          </span>
        </div>
      </aside>
    </div>
  );
}
