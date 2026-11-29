import { useEffect, useState } from 'react';
import { Check, Link2, Mail, MessageCircle, Send, Share2, X } from 'lucide-react';
import { ACC, FAINT, GREEN } from './tokens';
import type { KitMeta } from './registry';

const ROWS = [
  { I: Link2, l: 'Copy link', done: 'Link copied' },
  { I: Send, l: 'AirDrop', done: 'Sent via AirDrop' },
  { I: MessageCircle, l: 'Message', done: 'Sent in Messages' },
  { I: Mail, l: 'Mail', done: 'Draft created' },
];
const EASE = 'cubic-bezier(.34,1.25,.5,1)';

export default function MorphMenu() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(null), 1800);
    return () => clearTimeout(t);
  }, [done]);

  const w = open ? 236 : done ? 176 : 118, h = open ? 230 : 46;
  return (
    <div className="flex h-[240px] w-[250px] justify-center pt-1">
      <div className="overflow-hidden"
        style={{ width: w, height: h, borderRadius: open ? 26 : 23, background: open ? 'var(--surface)' : done ? 'color-mix(in srgb, #00d46a 16%, var(--surface))' : 'var(--fg)',
          color: open ? undefined : done ? GREEN : 'var(--bg)', boxShadow: 'inset 0 0 0 .5px var(--hair), var(--drop)',
          transition: `width .55s ${EASE}, height .55s ${EASE}, border-radius .55s ${EASE}, background-color .35s, color .35s` }}>
        {!open ? (
          <button key={done ?? 'share'} onClick={() => setOpen(true)} className="blur-in flex h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap text-[13px] font-semibold">
            {done ? <><Check size={15} strokeWidth={3} /> {done}</> : <><Share2 size={15} /> Share</>}
          </button>
        ) : (
          <div className="blur-in p-2">
            <div className="flex items-center justify-between px-2.5 pb-1.5 pt-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[.22em] opacity-45">Share to</span>
              <button onClick={() => setOpen(false)} aria-label="Close" className="grid size-6 place-items-center rounded-full transition-transform active:scale-90" style={{ background: FAINT }}><X size={12} /></button>
            </div>
            {ROWS.map(({ I, l, done: msg }, i) => (
              <button key={l} onClick={() => { setDone(msg); setOpen(false); }}
                className="blur-in flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left text-[13px] transition-colors hover:bg-[color-mix(in_srgb,var(--fg)_7%,transparent)]"
                style={{ animationDelay: `${60 + i * 45}ms` }}>
                <span className="grid size-8 place-items-center rounded-[10px]" style={{ background: i === 0 ? 'color-mix(in srgb, var(--accent) 16%, transparent)' : FAINT, color: i === 0 ? ACC : undefined }}><I size={15} /></span>
                {l}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'morph-menu', title: 'Morph Menu', group: 'nav',
  desc: 'A pill that swells into a squircle panel, then melts back into a confirmation.',
  android: `@Composable
fun MorphMenu() {
    var open by remember { mutableStateOf(false) }
    var done by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(done) { if (done != null) { delay(1800); done = null } }
    val w by animateDpAsState(if (open) 236.dp else if (done != null) 176.dp else 118.dp, spring(0.65f, Spring.StiffnessLow))
    val h by animateDpAsState(if (open) 230.dp else 46.dp, spring(0.65f, Spring.StiffnessLow))
    Box(Modifier.size(w, h).clip(RoundedCornerShape(if (open) 26.dp else 23.dp))
        .background(if (open) Surface else fg)) {
        AnimatedContent(open, transitionSpec = { fadeIn(tween(220, 90)) togetherWith fadeOut(tween(90)) }) { isOpen ->
            if (!isOpen) TextButton({ open = true }, Modifier.fillMaxSize()) { Text(done ?: "Share", color = bg) }
            else Column(Modifier.padding(8.dp)) {
                listOf("Copy link", "AirDrop", "Message", "Mail").forEach { l ->
                    ListItem({ Text(l) }, Modifier.clip(RoundedCornerShape(16.dp)).clickable { done = "Done · $l"; open = false })
                }
            }
        }
    }
}`,
  ios: `struct MorphMenu: View {
    @State private var open = false
    @State private var done: String? = nil
    @Namespace private var ns
    var body: some View {
        Group {
            if open {
                VStack(alignment: .leading, spacing: 2) {
                    ForEach(["Copy link", "AirDrop", "Message", "Mail"], id: \\.self) { l in
                        Button(l) { done = l; open = false }.frame(maxWidth: .infinity, alignment: .leading).padding(10)
                    }
                }
                .padding(8).frame(width: 236)
                .glassEffect(.regular, in: .rect(cornerRadius: 26))
                .glassEffectID("menu", in: ns)
            } else {
                Button(done ?? "Share", systemImage: done == nil ? "square.and.arrow.up" : "checkmark") { open = true }
                    .buttonStyle(.glassProminent)
                    .glassEffectID("menu", in: ns)
            }
        }
        .animation(.spring(duration: 0.55, bounce: 0.25), value: open)
        .task(id: done) { if done != nil { try? await Task.sleep(for: .seconds(1.8)); done = nil } }
    }
}`,
};
