import { useState } from 'react';
import { Check, Eye, EyeOff, Lock } from 'lucide-react';
import { ACC, FAINT, tint } from './tokens';
import type { KitMeta } from './registry';

const RULES = [
  { t: '8+ characters', f: (s: string) => s.length >= 8 },
  { t: 'A number', f: (s: string) => /\d/.test(s) },
  { t: 'An uppercase letter', f: (s: string) => /[A-Z]/.test(s) },
  { t: 'A symbol', f: (s: string) => /[^A-Za-z0-9]/.test(s) },
];
const LEVELS = [
  { n: 'Too short', c: 'color-mix(in srgb, var(--fg) 30%, transparent)' },
  { n: 'Weak', c: '#ff3b30' }, { n: 'Fair', c: '#ff9f0a' }, { n: 'Good', c: '#ffd60a' }, { n: 'Strong', c: '#00d46a' },
];

export default function PasswordStrength() {
  const [v, setV] = useState('Glyph');
  const [show, setShow] = useState(false);
  const score = v ? RULES.filter((r) => r.f(v)).length : 0;
  const lvl = LEVELS[score];

  return (
    <div className="glass w-[264px] p-4" style={{ borderRadius: 24 }}>
      <label className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 transition-shadow focus-within:shadow-[0_0_0_1px_var(--accent)]" style={{ background: FAINT }}>
        <Lock size={14} className="shrink-0 opacity-45" />
        <input type={show ? 'text' : 'password'} value={v} onChange={(e) => setV(e.target.value)} aria-label="Password" placeholder="Password"
          className="w-full bg-transparent font-mono text-[13px] outline-none placeholder:opacity-35" spellCheck={false} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="shrink-0 opacity-50 transition-opacity hover:opacity-100">
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </label>
      <div className="mt-3 flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-[4px] flex-1 overflow-hidden rounded-full" style={{ background: FAINT }}>
            <span className="block h-full rounded-full" style={{ width: i < score ? '100%' : '0%', background: lvl.c, transition: `width .45s cubic-bezier(.16,1,.3,1) ${i * 50}ms, background .3s` }} />
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span key={lvl.n} className="blur-in text-[12px] font-semibold" style={{ color: score ? lvl.c : undefined }}>{lvl.n}</span>
        <span className="font-mono text-[10px] opacity-40">{score}/4</span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {RULES.map((r) => {
          const ok = r.f(v);
          return (
            <li key={r.t} className="flex items-center gap-2 text-[11.5px]" style={{ opacity: ok ? 1 : 0.5, transition: 'opacity .3s' }}>
              <span className="grid size-4 place-items-center rounded-full" style={{ background: ok ? tint(ACC, 18) : FAINT, color: ACC, transition: 'background .3s' }}>
                {ok && <Check size={10} strokeWidth={3.2} className="morph-in" />}
              </span>
              {r.t}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'password', title: 'Password Strength', group: 'inputs',
  desc: 'Four rules, four segments. Each met rule ticks itself off and fills the meter.',
  android: `@Composable
fun PasswordStrength() {
    var v by remember { mutableStateOf("") }
    var show by remember { mutableStateOf(false) }
    val rules = listOf<(String) -> Boolean>({ it.length >= 8 }, { it.any(Char::isDigit) },
        { it.any(Char::isUpperCase) }, { it.any { c -> !c.isLetterOrDigit() } })
    val score = rules.count { it(v) }
    val color = listOf(Color.Gray, Color(0xFFFF3B30), Color(0xFFFF9F0A), Color(0xFFFFD60A), Color(0xFF00D46A))[score]
    Column(Modifier.width(264.dp)) {
        OutlinedTextField(v, { v = it }, singleLine = true, shape = RoundedCornerShape(16.dp),
            visualTransformation = if (show) VisualTransformation.None else PasswordVisualTransformation(),
            trailingIcon = { IconButton({ show = !show }) { Icon(if (show) Icons.Outlined.VisibilityOff else Icons.Outlined.Visibility, null) } })
        Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            repeat(4) { i -> val w by animateFloatAsState(if (i < score) 1f else 0f, tween(450, i * 50))
                Box(Modifier.weight(1f).height(4.dp).clip(CircleShape).background(fg.copy(0.08f))) {
                    Box(Modifier.fillMaxHeight().fillMaxWidth(w).background(color)) } }
        }
    }
}`,
  ios: `struct PasswordStrength: View {
    @State private var v = ""
    @State private var show = false
    let rules: [(String, (String) -> Bool)] = [("8+ characters", { $0.count >= 8 }), ("A number", { $0.contains(where: \\.isNumber) }),
        ("An uppercase letter", { $0.contains(where: \\.isUppercase) }), ("A symbol", { $0.contains { !$0.isLetter && !$0.isNumber } })]
    var body: some View {
        let score = rules.filter { $0.1(v) }.count
        let color: Color = [.gray, .red, .orange, .yellow, .green][score]
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Image(systemName: "lock").opacity(0.45)
                Group { if show { TextField("Password", text: $v) } else { SecureField("Password", text: $v) } }
                Button { show.toggle() } label: { Image(systemName: show ? "eye.slash" : "eye") }
            }.padding(12).background(.primary.opacity(0.08), in: RoundedRectangle(cornerRadius: 16))
            HStack(spacing: 6) { ForEach(0..<4) { i in Capsule().fill(i < score ? color : .primary.opacity(0.08)).frame(height: 4) } }
            ForEach(rules, id: \\.0) { r in Label(r.0, systemImage: r.1(v) ? "checkmark.circle.fill" : "circle").font(.caption).opacity(r.1(v) ? 1 : 0.5) }
        }
        .animation(.spring(duration: 0.45), value: score)
        .padding(16).frame(width: 264).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
    }
}`,
};
