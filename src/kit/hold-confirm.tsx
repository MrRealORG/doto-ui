import { useEffect, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { ACC, FAINT, GREEN, tint } from './tokens';
import type { KitMeta } from './registry';

const HOLD_MS = 1300;

export default function HoldConfirm() {
  const [hold, setHold] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(t);
  }, [done]);

  const start = () => { if (!done) setHold(true); };
  const stop = () => setHold(false);

  return (
    <div className="flex flex-col items-center gap-3.5">
      <button
        onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); } }} onKeyUp={stop}
        onContextMenu={(e) => e.preventDefault()}
        className="relative h-[52px] w-[232px] touch-none select-none overflow-hidden rounded-full"
        style={{ background: done ? tint(GREEN, 15) : FAINT, transform: hold ? 'scale(.97)' : 'scale(1)', transition: 'transform .35s cubic-bezier(.34,1.5,.5,1), background .4s' }}>
        <span className="absolute inset-0 flex items-center justify-center gap-2 text-[13.5px] font-semibold" style={{ color: done ? GREEN : undefined }}>
          {done ? <><Check size={16} strokeWidth={3} className="morph-in" /> Deleted</> : <><Trash2 size={15} /> Hold to delete</>}
        </span>
        {/* the fill carries its own inverted label, so text flips colour exactly at the fill edge */}
        <span className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: hold && !done ? '100%' : '0%', background: ACC, transition: hold ? `width ${HOLD_MS}ms linear` : 'width .5s cubic-bezier(.16,1,.3,1)' }}
          onTransitionEnd={(e) => {
            if (e.propertyName === 'width' && hold) { setDone(true); setHold(false); navigator.vibrate?.(24); }
          }}>
          <span className="absolute inset-y-0 left-0 flex w-[232px] items-center justify-center gap-2 text-[13.5px] font-semibold text-[#0a0a0a]">
            <Trash2 size={15} /> Keep holding…
          </span>
        </span>
      </button>
      <span className="font-mono text-[10px] uppercase tracking-[.2em] opacity-40">{done ? 'Done' : 'Release to cancel'}</span>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'hold-confirm', title: 'Hold to Confirm', group: 'feedback',
  desc: 'Destructive action guarded by a 1.3s press. Release early and it springs back.',
  android: `@Composable
fun HoldToConfirm(onConfirm: () -> Unit) {
    val p = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    val haptic = LocalHapticFeedback.current
    Box(Modifier.size(232.dp, 52.dp).clip(CircleShape).background(fg.copy(0.08f))
        .pointerInput(Unit) {
            detectTapGestures(onPress = {
                val job = scope.launch {
                    p.animateTo(1f, tween(1300, easing = LinearEasing))
                    haptic.performHapticFeedback(HapticFeedbackType.LongPress); onConfirm()
                }
                tryAwaitRelease(); job.cancel()
                scope.launch { p.animateTo(0f, spring(stiffness = Spring.StiffnessMediumLow)) }
            })
        }) {
        Box(Modifier.fillMaxHeight().fillMaxWidth(p.value).background(Accent))
        Text("Hold to delete", Modifier.align(Alignment.Center), fontWeight = FontWeight.SemiBold)
    }
}`,
  ios: `struct HoldToConfirm: View {
    var onConfirm: () -> Void
    @State private var progress = 0.0
    @State private var done = false
    var body: some View {
        ZStack(alignment: .leading) {
            Capsule().fill(.primary.opacity(0.08))
            Capsule().fill(.red).frame(width: 232 * progress)
            Label(done ? "Deleted" : "Hold to delete", systemImage: done ? "checkmark" : "trash")
                .font(.system(size: 13.5, weight: .semibold)).frame(maxWidth: .infinity)
        }
        .frame(width: 232, height: 52)
        .onLongPressGesture(minimumDuration: 1.3) {
            done = true; onConfirm()
        } onPressingChanged: { pressing in
            withAnimation(pressing ? .linear(duration: 1.3) : .spring(duration: 0.5)) { progress = pressing ? 1 : 0 }
        }
        .sensoryFeedback(.success, trigger: done)
    }
}`,
};
