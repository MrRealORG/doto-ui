import { WIDGETS } from '../lib/wcode';
import { WIDGET_NODES } from '../components/Widgets';
import PreviewCard from '../components/PreviewCard';
import { useStore } from '../store';

import { Footer } from './Overview';

export default function WidgetView() {
  const s = useStore();
  return (
    <div className="mx-auto max-w-[1280px] px-5 pb-28 sm:px-8">
      <div className="pt-12">
        <span className="lbl text-muted">02 — Widgets</span>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-dot text-[40px] leading-none sm:text-[56px]">Live widgets</h2>
          <span className="font-mono text-[11px] text-muted"><span className="text-fg">{WIDGETS.length}</span> widgets</span>
        </div>
        <p className="mt-4 max-w-md text-[14px] leading-relaxed text-muted">
          Home-screen widgets that actually run. Tap, drag and paint them — then copy the source for Web, Android or iOS.
        </p>
      </div>

      <div className="mt-12 grid gap-x-5 gap-y-8 [grid-auto-flow:dense] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {WIDGETS.map((w, i) => {
          const Node = WIDGET_NODES[w.id];
          return (
            <PreviewCard key={w.id} className={w.span} label={w.title} desc={w.desc} index={String(i + 1).padStart(2, '0')}
              onCode={() => s.openDrawer({ kind: 'widget', id: w.id })}
              contentClass="min-h-[290px]">
              {Node ? <Node /> : null}
            </PreviewCard>
          );
        })}
      </div>
      <Footer />
    </div>
  );
}
