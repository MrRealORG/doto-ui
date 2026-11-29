import { useEffect, useRef, useState } from 'react';
import { Bookmark, Copy, Share2, Trash2 } from 'lucide-react';
import { ACC, LINE, SPRING } from './tokens';
import type { KitMeta } from './registry';

const HOLD = 420;
const ITEMS = [
  { I: Copy, l: 'Copy' }, { I: Share2, l: 'Share' }, { I: Bookmark, l: 'Save' }, { I: Trash2, l: 'Delete', danger: true },
];

export default function LongPress() {
  const [open, setOpen] = useState(false);
  const [holding, setHolding] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const clear = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } };
  const start = () => {
    if (open) return;
    setHolding(true);
    timer.current = window.setTimeout(() => { setOpen(true); setHolding(false); navigator.vibrate?.(18); }, HOLD);
  };
  const stop = () => { clear(); setHolding(false); };

  useEffect(() => clear, []);
  useEffect(() => {
    if (!picked) return;
    const t = setTimeout(() => setPicked(null), 1500);
    return () => clearTimeout(t);
  }, [picked]);

  return (
    <div className="relative flex w-[244px] flex-col items-center">
      {/* the card dims and shrinks while you hold, then the menu springs out */}
      <div className="select-none"
        style={{ transform: `scale(${holding ? 0.955 : open ? 1.02 : 1})`, transition: `transform ${holding ? HOLD : 420}ms ${holding ? 'linear' : SPRING}` }}
        onPointerDown={start} onPointerUp={stop} onPointerCancel={stop} onPointerLeave={stop}
        onContextMenu={(e) => e.preventDefault()}>
        <div className="w-[244px] overflow-hidden rounded-[22px] touch-none" style={{ background: 'var(--surface)', boxShadow: `inset 0 0 0 .5px ${LINE}, var(--drop)` }}>
          <div className="h-[84px]" style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${ACC} 30%, transparent), transparent 70%)`, backgroundImage: 'radial-gradient(circle, color-mix(in srgb, var(--fg) 12%, transparent) 1px, transparent 1.3px)', backgroundSize: '11px 11px' }} />
          <div className="p-3.5">
            <div className="text-[13.5px] font-semibold">Glyph wallpaper</div>
            <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[.18em] opacity-45">4K · 12.4 MB</div>
          </div>
        </div>
      </div>

      {/* hold progress ring */}
      <span className="pointer-events-none absolute right-3 top-3 size-7 rounded-full" style={{ opacity: holding ? 1 : 0, transition: 'opacity .2s' }}>
        <svg viewBox="0 0 28 28" className="size-full -rotate-90">
          <circle cx="14" cy="14" r="11" fill="rgba(0,0,0,.45)" />
          <circle cx="14" cy="14" r="11" fill="none" stroke={ACC} strokeWidth="2.5" strokeLinecap="round"
            strokeDasharray={69} strokeDashoffset={holding ? 0 : 69} style={{ transition: holding ? `stroke-dashoffset ${HOLD}ms linear` : 'none' }} />
        </svg>
      </span>

      <div className="mt-3 w-full" style={{ height: open ? 'auto' : 0 }}>
        {open && (
          <div className="morph-in overflow-hidden rounded-[18px]" style={{ background: 'var(--surface)', boxShadow: `inset 0 0 0 .5px ${LINE}, var(--drop)`, transformOrigin: 'top center' }}>
            {ITEMS.map(({ I, l, danger }, i) => (
              <button key={l} onClick={() => { setPicked(l); setOpen(false); }}
                className="blur-in flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-[13px] transition-colors hover:bg-[color-mix(in_srgb,var(--fg)_6%,transparent)]"
                style={{ animationDelay: `${i * 40}ms`, color: danger ? ACC : undefined, borderTop: i ? `.5px solid ${LINE}` : undefined }}>
                <I size={14} /> {l}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 h-4 font-mono text-[9.5px] uppercase tracking-[.18em]">
        {picked ? <span className="morph-in" style={{ color: ACC }}>{picked} tapped</span>
          : <span className="opacity-40">{open ? 'Pick an action' : 'Press and hold the card'}</span>}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'long-press', title: 'Long-Press Menu', group: 'lists',
  desc: 'Hold for 420ms — the card shrinks under a filling ring, then actions spring out.',
  android: `@Composable
fun LongPressCard() {
    var open by remember { mutableStateOf(false) }
    var holding by remember { mutableStateOf(false) }
    val haptic = LocalHapticFeedback.current
    val scale by animateFloatAsState(if (holding) 0.955f else if (open) 1.02f else 1f,
        tween(420, easing = FastOutSlowInEasing))
    Column {
        Card(Modifier.scale(scale).pointerInput(Unit) {
            detectTapGestures(
                onPress = { holding = true; tryAwaitRelease(); holding = false },
                onLongPress = { open = true; holding = false
                    haptic.performHapticFeedback(HapticFeedbackType.LongPress) })
        }) { WallpaperPreview() }
        AnimatedVisibility(open, enter = scaleIn(spring(0.6f), 0.86f) + fadeIn(),
            exit = scaleOut(targetScale = 0.86f) + fadeOut()) {
            Column(Modifier.clip(RoundedCornerShape(18.dp)).background(Surface)) {
                listOf("Copy", "Share", "Save", "Delete").forEach { l ->
                    ListItem({ Text(l) }, Modifier.clickable { open = false }) }
            }
        }
    }
}`,
  ios: `struct LongPressCard: View {
    var body: some View {
        WallpaperPreview()
            .contextMenu {                       // native: blur, lift, haptic, menu
                Button { } label: { Label("Copy", systemImage: "doc.on.doc") }
                Button { } label: { Label("Share", systemImage: "square.and.arrow.up") }
                Button { } label: { Label("Save", systemImage: "bookmark") }
                Button(role: .destructive) { } label: { Label("Delete", systemImage: "trash") }
            } preview: {
                WallpaperPreview().frame(width: 244, height: 150)
            }
    }
}`,
};
