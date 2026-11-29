import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { ACC, FAINT, GREEN, LINE, tint } from './tokens';
import type { KitMeta } from './registry';

const PRETTY: Record<string, string> = {
  Meta: '⌘', Control: '⌃', Alt: '⌥', Shift: '⇧', Enter: '↵', Escape: 'esc', ' ': 'space',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Backspace: '⌫', Tab: '⇥',
};
const label = (k: string) => PRETTY[k] ?? (k.length === 1 ? k.toUpperCase() : k);
const ORDER = ['⌃', '⌥', '⇧', '⌘'];

export default function ShortcutRecorder() {
  const [combo, setCombo] = useState(['⌘', 'K']);
  const [rec, setRec] = useState(false);
  const [saved, setSaved] = useState(false);
  const box = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!rec) return;
    const down = (e: KeyboardEvent) => {
      e.preventDefault();
      if (e.key === 'Escape') { setRec(false); return; }
      const mods = [e.ctrlKey && '⌃', e.altKey && '⌥', e.shiftKey && '⇧', e.metaKey && '⌘'].filter(Boolean) as string[];
      const main = ['Meta', 'Control', 'Alt', 'Shift'].includes(e.key) ? null : label(e.key);
      setCombo([...mods, ...(main ? [main] : [])]);
      if (main) { setRec(false); setSaved(true); navigator.vibrate?.(12); }
    };
    window.addEventListener('keydown', down, true);
    return () => window.removeEventListener('keydown', down, true);
  }, [rec]);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 1600);
    return () => clearTimeout(t);
  }, [saved]);

  const shown = rec && combo.every((c) => ORDER.includes(c)) ? [...combo, '…'] : combo;

  return (
    <div className="flex w-[258px] flex-col items-center gap-4">
      <div className="flex w-full items-center justify-between">
        <div>
          <div className="text-[13px] font-medium leading-tight">Open palette</div>
          <div className="font-mono text-[9.5px] uppercase tracking-[.18em] opacity-45">Global shortcut</div>
        </div>
        <button onClick={() => { setCombo(['⌘', 'K']); setRec(false); }} aria-label="Reset to default"
          className="grid size-8 place-items-center rounded-full transition-transform active:scale-90" style={{ background: FAINT }}>
          <RotateCcw size={13} />
        </button>
      </div>

      <button ref={box} onClick={() => { setRec(!rec); setSaved(false); }} onBlur={() => setRec(false)}
        className="grid h-[72px] w-full place-items-center rounded-2xl outline-none"
        style={{ background: rec ? tint(ACC, 10) : FAINT, boxShadow: `inset 0 0 0 ${rec ? 1.5 : 1}px ${rec ? ACC : LINE}`, transition: 'background .3s, box-shadow .3s' }}>
        {rec && shown.length === 0 ? (
          <span className="font-mono text-[11px] uppercase tracking-[.2em]" style={{ color: ACC }}>
            Press keys<span className="blink">_</span>
          </span>
        ) : (
          <span className="flex items-center gap-1.5">
            {shown.map((k, i) => (
              <kbd key={`${k}-${i}`} className="morph-in grid h-9 min-w-9 place-items-center rounded-[10px] px-2.5 font-mono text-[13px]"
                style={{ background: 'var(--surface)', boxShadow: `inset 0 0 0 1px ${LINE}, 0 2px 0 ${LINE}`, color: k === '…' ? 'var(--muted)' : undefined }}>
                {k}
              </kbd>
            ))}
          </span>
        )}
      </button>

      <div className="flex h-5 items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[.18em]">
        {saved ? (
          <span className="morph-in flex items-center gap-1.5" style={{ color: GREEN }}><Check size={11} strokeWidth={3} /> Saved</span>
        ) : rec ? (
          <span style={{ color: ACC }}>Listening · esc to cancel</span>
        ) : (
          <span className="opacity-40">Click the field to record</span>
        )}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'shortcut', title: 'Shortcut Recorder', group: 'inputs',
  desc: 'Click, then press any key combination — modifiers land in macOS order.',
  android: `@Composable
fun ShortcutRecorder() {
    var combo by remember { mutableStateOf(listOf("Ctrl", "K")) }
    var rec by remember { mutableStateOf(false) }
    val focus = remember { FocusRequester() }
    Box(Modifier.fillMaxWidth().height(72.dp).clip(RoundedCornerShape(16.dp))
        .background(if (rec) Accent.copy(0.1f) else fg.copy(0.08f))
        .focusRequester(focus).focusable()
        .onKeyEvent { e ->
            if (e.type != KeyEventType.KeyDown) return@onKeyEvent false
            val mods = buildList { if (e.isCtrlPressed) add("Ctrl"); if (e.isAltPressed) add("Alt")
                if (e.isShiftPressed) add("Shift"); if (e.isMetaPressed) add("Meta") }
            val main = e.key.nativeKeyCode.takeIf { it !in MODIFIER_CODES }?.let { KeyEvent.keyCodeToString(it) }
            if (main != null) { combo = mods + main; rec = false }
            true
        }
        .clickable { rec = true; focus.requestFocus() }, contentAlignment = Alignment.Center) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) { combo.forEach { KeyCap(it) } }
    }
}`,
  ios: `struct ShortcutRecorder: View {
    @State private var combo = ["⌘", "K"]
    @State private var rec = false
    @FocusState private var focused: Bool
    var body: some View {
        Button { rec.toggle(); focused = true } label: {
            HStack(spacing: 6) { ForEach(combo, id: \\.self) { KeyCap($0) } }
                .frame(maxWidth: .infinity, minHeight: 72)
                .background(rec ? Color.red.opacity(0.1) : .primary.opacity(0.08),
                            in: RoundedRectangle(cornerRadius: 16))
        }
        .buttonStyle(.plain)
        .focusable().focused($focused)
        .onKeyPress(phases: .down) { press in
            guard rec else { return .ignored }
            var keys: [String] = []
            if press.modifiers.contains(.control) { keys.append("⌃") }
            if press.modifiers.contains(.option)  { keys.append("⌥") }
            if press.modifiers.contains(.shift)   { keys.append("⇧") }
            if press.modifiers.contains(.command) { keys.append("⌘") }
            keys.append(press.key.character.uppercased())
            combo = keys; rec = false
            return .handled
        }
    }
}`,
};
