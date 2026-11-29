import { useEffect, useRef, useState } from 'react';
import { ACC, FAINT, SPRING } from './tokens';
import type { KitMeta } from './registry';

const THRESHOLD = 68;
const ROWS = [
  { t: 'Glyph pack v1.2', s: '12 new animated icons' },
  { t: 'Widget tray', s: 'Flip clock + ECG added' },
  { t: 'Compose port', s: 'Material 3 expressive' },
];

export default function PullRefresh() {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);
  const drag = useRef<number | null>(null);

  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => { setBusy(false); setPull(0); setCount((c) => c + 1); }, 1400);
    return () => clearTimeout(t);
  }, [busy]);

  const ready = pull >= THRESHOLD;
  const p = Math.min(1, pull / THRESHOLD);
  const end = () => {
    if (drag.current == null) return;
    drag.current = null;
    if (ready) { setBusy(true); setPull(THRESHOLD); navigator.vibrate?.(14); } else setPull(0);
  };

  return (
    <div className="w-[262px] overflow-hidden rounded-[26px]" style={{ background: FAINT }}>
      <div className="relative select-none"
        onPointerDown={(e) => { if (!busy) { drag.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); } }}
        onPointerMove={(e) => { if (drag.current != null) setPull(Math.max(0, Math.min(96, (e.clientY - drag.current) * 0.6))); }}
        onPointerUp={end} onPointerCancel={end}>
        {/* spinner sits in the revealed gap */}
        <div className="absolute inset-x-0 top-0 grid place-items-center" style={{ height: pull }}>
          <div className="flex flex-col items-center gap-1.5" style={{ opacity: Math.min(1, p * 1.4) }}>
            <div className="relative size-6" style={{ transform: `rotate(${busy ? 0 : p * 270}deg)`, animation: busy ? 'k-spin .9s linear infinite' : undefined }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <span key={i} className="absolute left-1/2 top-1/2 size-[3.5px] rounded-full"
                  style={{ background: ACC, transform: `translate(-50%,-50%) rotate(${i * 45}deg) translateY(-9px)`, opacity: busy ? 0.25 + ((i + 1) / 8) * 0.75 : i / 8 <= p ? 1 : 0.18 }} />
              ))}
            </div>
            <span className="font-mono text-[8.5px] uppercase tracking-[.2em] opacity-50">{busy ? 'Syncing' : ready ? 'Release' : 'Pull'}</span>
          </div>
        </div>
        {/* list slides down to reveal it */}
        <div className="touch-none" style={{ transform: `translateY(${pull}px)`, transition: drag.current == null ? `transform .55s ${SPRING}` : 'none' }}>
          <div className="flex items-center justify-between px-4 pb-2 pt-3.5">
            <span className="text-[13.5px] font-semibold">Updates</span>
            <span className="font-mono text-[9.5px] uppercase tracking-[.18em] opacity-40">{count ? `synced ×${count}` : 'pull down'}</span>
          </div>
          {ROWS.map((r, i) => (
            <div key={r.t} className="flex items-center gap-3 px-4 py-2.5" style={{ borderTop: i ? '.5px solid color-mix(in srgb, var(--fg) 10%, transparent)' : undefined }}>
              <span className="size-1.5 shrink-0 rounded-full" style={{ background: i === 0 ? ACC : 'color-mix(in srgb, var(--fg) 25%, transparent)' }} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-medium">{r.t}</div>
                <div className="truncate text-[10.5px] opacity-45">{r.s}</div>
              </div>
            </div>
          ))}
          <div className="h-3" />
        </div>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'pull-refresh', title: 'Pull to Refresh', group: 'feedback',
  desc: 'Drag the list down — eight dots fill as you pull, then spin while it syncs.',
  android: `@Composable
fun PullRefresh(onRefresh: suspend () -> Unit) {
    val state = rememberPullToRefreshState()
    var busy by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    PullToRefreshBox(isRefreshing = busy, state = state,
        onRefresh = { scope.launch { busy = true; onRefresh(); busy = false } },
        indicator = {
            val p = state.distanceFraction.coerceIn(0f, 1f)
            Box(Modifier.align(Alignment.TopCenter).offset(y = 16.dp), contentAlignment = Alignment.Center) {
                repeat(8) { i ->
                    Box(Modifier.size(3.5.dp).graphicsLayer {
                        rotationZ = i * 45f; translationY = -9.dp.toPx()
                        alpha = if (busy) 0.25f + (i + 1) / 8f * 0.75f else if (i / 8f <= p) 1f else 0.18f
                    }.clip(CircleShape).background(Accent))
                }
            }
        }) { UpdatesList() }
}`,
  ios: `struct PullRefresh: View {
    @State private var rows = Row.sample
    var body: some View {
        List(rows) { row in
            HStack(spacing: 12) {
                Circle().fill(row.isNew ? .red : .primary.opacity(0.25)).frame(width: 6)
                VStack(alignment: .leading) {
                    Text(row.title).font(.system(size: 12.5, weight: .medium))
                    Text(row.subtitle).font(.system(size: 10.5)).opacity(0.45)
                }
            }
        }
        .listStyle(.plain)
        .refreshable {                       // native rubber-band + spinner
            try? await Task.sleep(for: .seconds(1.4))
            rows = await Row.fetch()
        }
        .sensoryFeedback(.impact(weight: .light), trigger: rows.count)
    }
}`,
};
