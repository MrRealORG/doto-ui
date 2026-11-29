import { useRef, useState } from 'react';
import { GripVertical, Check } from 'lucide-react';
import { ACC, FAINT, INK, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

const ROW = 46;
type Item = { id: string; t: string; done?: boolean };

export default function ReorderList() {
  const [items, setItems] = useState<Item[]>([
    { id: 'a', t: 'Design glyph set', done: true }, { id: 'b', t: 'Animate 525 icons' },
    { id: 'c', t: 'Port to SwiftUI' }, { id: 'd', t: 'Ship v1.1' },
  ]);
  const [drag, setDrag] = useState<{ id: string; from: number; dy: number } | null>(null);
  const start = useRef(0);

  const order = (() => {
    if (!drag) return items;
    const to = Math.max(0, Math.min(items.length - 1, drag.from + Math.round(drag.dy / ROW)));
    const copy = items.filter((x) => x.id !== drag.id);
    copy.splice(to, 0, items[drag.from]);
    return copy;
  })();

  const drop = () => { if (drag) { setItems(order); setDrag(null); } };

  return (
    <div className="w-[264px]">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="font-mono text-[10px] uppercase tracking-[.24em] opacity-45">Roadmap</span>
        <span className="font-mono text-[10px] opacity-40">{items.filter((i) => i.done).length}/{items.length}</span>
      </div>
      <div className="relative select-none" style={{ height: items.length * ROW }}>
        {items.map((it, i) => {
          const isDrag = drag?.id === it.id;
          const slot = order.findIndex((x) => x.id === it.id);
          const y = isDrag ? drag!.from * ROW + drag!.dy : slot * ROW;
          return (
            <div key={it.id} className="absolute inset-x-0 flex items-center gap-2.5 rounded-2xl px-2.5 touch-none"
              style={{
                height: ROW - 6, top: 0, transform: `translateY(${y}px) scale(${isDrag ? 1.03 : 1})`, zIndex: isDrag ? 10 : 1,
                background: isDrag ? 'var(--surface)' : FAINT, boxShadow: isDrag ? `inset 0 0 0 1px ${LINE}, 0 16px 34px -14px rgba(0,0,0,.7)` : `inset 0 0 0 .5px ${LINE}`,
                transition: isDrag ? 'box-shadow .2s, background .2s' : `transform .42s ${SPRING}, box-shadow .3s, background .3s`,
              }}>
              <span aria-label={`Drag ${it.t}`} role="button" tabIndex={0} className="grid size-7 shrink-0 cursor-grab place-items-center rounded-lg opacity-40 hover:opacity-100 active:cursor-grabbing"
                onPointerDown={(e) => { start.current = e.clientY; setDrag({ id: it.id, from: i, dy: 0 }); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
                onPointerMove={(e) => drag && setDrag({ ...drag, dy: e.clientY - start.current })}
                onPointerUp={drop} onPointerCancel={drop}
                onKeyDown={(e) => {
                  const d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
                  if (!d) return; e.preventDefault();
                  const to = i + d; if (to < 0 || to >= items.length) return;
                  const c = [...items]; [c[i], c[to]] = [c[to], c[i]]; setItems(c);
                }}>
                <GripVertical size={14} />
              </span>
              <button onClick={() => setItems((s) => s.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)))} aria-pressed={!!it.done} aria-label={`Mark ${it.t}`}
                className="grid size-[18px] shrink-0 place-items-center rounded-full" style={{ background: it.done ? ACC : 'transparent', boxShadow: it.done ? 'none' : `inset 0 0 0 1.5px color-mix(in srgb, var(--fg) 28%, transparent)` }}>
                {it.done && <Check size={11} strokeWidth={3.2} color={INK} className="morph-in" />}
              </button>
              <span className="flex-1 truncate text-[12.5px]" style={{ opacity: it.done ? 0.45 : 1, textDecoration: it.done ? 'line-through' : 'none', transition: 'opacity .3s' }}>{it.t}</span>
              <span className="font-mono text-[9px] opacity-30">{String(slot + 1).padStart(2, '0')}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'reorder-list', title: 'Reorder List', group: 'lists',
  desc: 'Drag the grip — siblings spring aside as you pass them. Arrow keys work too.',
  android: `@Composable
fun ReorderList(items: SnapshotStateList<Item>) {
    val state = rememberReorderableLazyListState(onMove = { from, to -> items.add(to.index, items.removeAt(from.index)) })
    LazyColumn(state = state.listState, modifier = Modifier.reorderable(state)) {
        items(items, key = { it.id }) { it ->
            ReorderableItem(state, key = it.id) { dragging ->
                val elev by animateDpAsState(if (dragging) 12.dp else 0.dp)
                Row(Modifier.shadow(elev, RoundedCornerShape(16.dp)).clip(RoundedCornerShape(16.dp))
                    .background(fg.copy(0.08f)).padding(10.dp).animateItem(), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.DragIndicator, null, Modifier.detectReorder(state).alpha(0.4f))
                    Checkbox(it.done, { c -> it.done = c }); Text(it.title)
                }
            }
        }
    }
}`,
  ios: `struct ReorderList: View {
    @State private var items = Item.sample
    var body: some View {
        List {
            ForEach($items) { $it in
                HStack(spacing: 10) {
                    Button { it.done.toggle() } label: {
                        Image(systemName: it.done ? "checkmark.circle.fill" : "circle").foregroundStyle(it.done ? .red : .secondary)
                    }.buttonStyle(.plain)
                    Text(it.title).strikethrough(it.done).opacity(it.done ? 0.45 : 1)
                }
            }
            .onMove { items.move(fromOffsets: $0, toOffset: $1) }   // native lift + spring reflow
        }
        .listStyle(.plain)
        .environment(\\.editMode, .constant(.active))
        .sensoryFeedback(.impact(weight: .light), trigger: items.map(\\.id))
    }
}`,
};
