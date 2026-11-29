import type { CCode } from './ccode';

const C = (id: string, title: string, desc: string, web: string, android: string, ios: string): CCode =>
  ({ id, title, desc, h: 'h-48', web, android, ios });

export const MORE: CCode[] = [
  C('island', 'Dynamic Island', 'Pill that morphs between idle · music · call · timer',
`const STATES = [
  { k: 'idle',  w: 118, h: 34 }, { k: 'music', w: 236, h: 38 },
  { k: 'call',  w: 264, h: 80 }, { k: 'timer', w: 178, h: 38 },
];
export function DynamicIsland() {
  const [s, setS] = useState(2);
  const cur = STATES[s];
  return (
    <div className="overflow-hidden bg-[#050505] text-white"
      style={{ width: cur.w, height: cur.h, borderRadius: cur.h > 40 ? 38 : 99,
        boxShadow: '0 0 0 .5px #ffffff24, 0 16px 36px -14px #000b',
        transition: 'all .6s cubic-bezier(.34,1.4,.5,1)' }}>
      <div key={s} className="h-full w-full animate-[blurIn_.5s_both]">
        {/* render the content for STATES[s].k here */}
      </div>
    </div>
  );
}
/* @keyframes blurIn { from { opacity:0; filter:blur(10px); transform:scale(.97) } } */`,
`@Composable
fun DynamicIsland(state: IslandState) {
    val w by animateDpAsState(state.w.dp, spring(0.55f, Spring.StiffnessLow))
    val h by animateDpAsState(state.h.dp, spring(0.55f, Spring.StiffnessLow))
    Box(Modifier.size(w, h).clip(RoundedCornerShape(if (h > 40.dp) 38.dp else 99.dp))
        .background(Color(0xFF050505))) {
        Crossfade(state, animationSpec = tween(320)) { st -> IslandContent(st) }
    }
}`,
`struct DynamicIsland: View {
    enum S: CaseIterable { case idle, music, call, timer }
    @State private var s: S = .call
    var size: CGSize { switch s { case .idle: .init(width: 118, height: 34)
        case .music: .init(width: 236, height: 38); case .call: .init(width: 264, height: 80)
        case .timer: .init(width: 178, height: 38) } }
    var body: some View {
        RoundedRectangle(cornerRadius: size.height > 40 ? 38 : 99).fill(.black)
            .frame(width: size.width, height: size.height)
            .overlay(IslandContent(s: s).transition(.blurReplace))
            .animation(.spring(duration: 0.6, bounce: 0.35), value: s)
            .onTapGesture { s = S.allCases[(S.allCases.firstIndex(of: s)! + 1) % 4] }
    }
}`),

  C('slide', 'Slide to Unlock', 'Drag the knob — fill follows, label fades, springs back',
`export function SlideToUnlock({ onDone }: { onDone: () => void }) {
  const W = 244, K = 46, max = W - K - 8;
  const [x, setX] = useState(0), [drag, setDrag] = useState(false), off = useRef(0);
  return (
    <div className="glass relative h-[54px] overflow-hidden rounded-full" style={{ width: W }}>
      <div className="absolute inset-y-1 left-1 rounded-full bg-[#ff1f2c]"
        style={{ width: x + K, opacity: .2 + (x / max) * .8,
          transition: drag ? 'none' : 'width .55s cubic-bezier(.34,1.4,.5,1)' }} />
      <span className="absolute inset-0 grid place-items-center font-mono text-[10.5px] uppercase
        tracking-[.26em]" style={{ opacity: Math.max(0, 1 - (x / max) * 1.6) }}>Slide to unlock</span>
      <div className="absolute left-1 top-1 grid size-[46px] touch-none place-items-center rounded-full bg-white text-black"
        style={{ transform: \`translateX(\${x}px)\`,
          transition: drag ? 'none' : 'transform .55s cubic-bezier(.34,1.4,.5,1)' }}
        onPointerDown={(e) => { setDrag(true); off.current = e.clientX - x; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => drag && setX(Math.max(0, Math.min(max, e.clientX - off.current)))}
        onPointerUp={() => { setDrag(false); if (x > max * .86) onDone(); setX(0); }}>
        <ChevronRight size={19} />
      </div>
    </div>
  );
}`,
`@Composable
fun SlideToUnlock(onDone: () -> Unit) {
    val max = with(LocalDensity.current) { (244 - 46 - 8).dp.toPx() }
    val x = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    Box(Modifier.width(244.dp).height(54.dp).clip(CircleShape).background(fg.copy(0.07f))) {
        Box(Modifier.padding(4.dp).height(46.dp).width(with(LocalDensity.current) { (x.value).toDp() + 46.dp })
            .clip(CircleShape).background(Accent.copy(0.2f + 0.8f * x.value / max)))
        Box(Modifier.padding(4.dp).offset { IntOffset(x.value.roundToInt(), 0) }.size(46.dp)
            .clip(CircleShape).background(Color.White)
            .draggable(rememberDraggableState { d -> scope.launch { x.snapTo((x.value + d).coerceIn(0f, max)) } },
                Orientation.Horizontal, onDragStopped = {
                    if (x.value > max * 0.86f) onDone()
                    x.animateTo(0f, spring(0.55f, Spring.StiffnessMediumLow)) }),
            contentAlignment = Alignment.Center) { Icon(Icons.Filled.ChevronRight, null, tint = Color.Black) }
    }
}`,
`struct SlideToUnlock: View {
    var onDone: () -> Void
    @State private var x: CGFloat = 0
    let max: CGFloat = 244 - 46 - 8
    var body: some View {
        ZStack(alignment: .leading) {
            Capsule().fill(.ultraThinMaterial)
            Capsule().fill(.red.opacity(0.2 + 0.8 * x / max)).frame(width: x + 46).padding(4)
            Text("SLIDE TO UNLOCK").font(.system(size: 10.5)).tracking(2.6)
                .opacity(1 - x / max * 1.6).frame(maxWidth: .infinity)
            Circle().fill(.white).frame(width: 46).padding(4)
                .overlay(Image(systemName: "chevron.right").foregroundStyle(.black))
                .offset(x: x)
                .gesture(DragGesture()
                    .onChanged { x = min(max, Swift.max(0, $0.translation.width)) }
                    .onEnded { _ in
                        if x > max * 0.86 { onDone() }
                        withAnimation(.spring(duration: 0.55, bounce: 0.35)) { x = 0 } })
        }
        .frame(width: 244, height: 54)
        .sensoryFeedback(.impact, trigger: x > max * 0.86)
    }
}`),

  C('goo', 'Goo Switch', 'Thumb leaves a liquid tail — SVG metaball filter',
`export function GooSwitch() {
  const [on, setOn] = useState(false);
  return (
    <>
      <svg width="0" height="0" className="absolute"><defs>
        <filter id="goo" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3.4" result="b" />
          <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter></defs></svg>
      <button role="switch" aria-checked={on} onClick={() => setOn(!on)}
        className="relative h-[40px] w-[78px] rounded-full transition-colors duration-500"
        style={{ background: on ? '#ff1f2c' : '#ffffff14' }}>
        <div className="absolute inset-0" style={{ filter: 'url(#goo)' }}>
          {[0.38, 0.7].map((d, i) => (
            <span key={i} className="absolute top-[7px] size-[26px] rounded-full bg-white"
              style={{ left: on ? 46 : 6, transform: i ? 'scale(.9)' : undefined,
                transition: \`left \${d}s cubic-bezier(.34,1.4,.5,1) \${i ? '.05s' : '0s'}\` }} />
          ))}
        </div>
      </button>
    </>
  );
}`,
`// Compose has no SVG filter — fake the tail with two thumbs on different springs
@Composable
fun GooSwitch() {
    var on by remember { mutableStateOf(false) }
    val lead by animateDpAsState(if (on) 46.dp else 6.dp, spring(0.5f, Spring.StiffnessMedium))
    val tail by animateDpAsState(if (on) 46.dp else 6.dp, spring(0.7f, Spring.StiffnessVeryLow))
    Box(Modifier.size(78.dp, 40.dp).clip(CircleShape)
        .background(if (on) Accent else fg.copy(0.08f)).clickable { on = !on }) {
        Box(Modifier.offset(tail, 7.dp).size(24.dp).clip(CircleShape).background(Color.White))
        Box(Modifier.offset(lead, 7.dp).size(26.dp).clip(CircleShape).background(Color.White))
    }
}`,
`struct GooSwitch: View {
    @State private var on = false
    var body: some View {
        ZStack(alignment: .leading) {
            Capsule().fill(on ? .red : .primary.opacity(0.08))
            Canvas { ctx, size in
                ctx.addFilter(.alphaThreshold(min: 0.5))
                ctx.addFilter(.blur(radius: 4))
                ctx.drawLayer { l in
                    for (i, x) in [on ? 46.0 : 6.0, on ? 46.0 : 6.0].enumerated() {
                        l.fill(Path(ellipseIn: CGRect(x: x, y: 7, width: 26 - Double(i) * 2, height: 26)), with: .color(.white))
                    }
                }
            }
        }
        .frame(width: 78, height: 40)
        .animation(.spring(duration: 0.5, bounce: 0.4), value: on)
        .onTapGesture { on.toggle() }
    }
}`),

  C('magnetic', 'Magnetic Button', 'Leans toward the cursor, lets go with a wobble',
`export function MagneticButton({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null);
  const move = (e: React.PointerEvent) => {
    const r = wrap.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    btn.current!.style.transition = 'transform .16s linear';
    btn.current!.style.transform = \`translate(\${dx * .32}px, \${dy * .42}px)\`;
  };
  const leave = () => {
    btn.current!.style.transition = 'transform .8s cubic-bezier(.34,2.2,.5,1)';
    btn.current!.style.transform = '';
  };
  return (
    <div ref={wrap} onPointerMove={move} onPointerLeave={leave} className="grid h-[150px] w-[270px] place-items-center">
      <button ref={btn} className="h-[52px] rounded-full bg-[#ff1f2c] px-8 text-[13px] font-bold text-black
        will-change-transform">{children}</button>
    </div>
  );
}`,
`@Composable
fun MagneticButton(label: String) {
    val off = remember { Animatable(Offset.Zero, Offset.VectorConverter) }
    val scope = rememberCoroutineScope()
    Box(Modifier.size(270.dp, 150.dp).pointerInput(Unit) {
        awaitPointerEventScope { while (true) {
            val e = awaitPointerEvent()
            val p = e.changes.first()
            val c = Offset(size.width / 2f, size.height / 2f)
            if (p.pressed || e.type == PointerEventType.Move)
                scope.launch { off.snapTo((p.position - c) * Offset(0.32f, 0.42f)) }
            if (e.type == PointerEventType.Exit)
                scope.launch { off.animateTo(Offset.Zero, spring(0.35f, Spring.StiffnessLow)) }
        } }
    }, contentAlignment = Alignment.Center) {
        Button(onClick = {}, shape = CircleShape, colors = ButtonDefaults.buttonColors(Accent),
            modifier = Modifier.offset { IntOffset(off.value.x.roundToInt(), off.value.y.roundToInt()) }) {
            Text(label, color = Color.Black, fontWeight = FontWeight.Bold) }
    }
}`,
`struct MagneticButton: View {
    var label: String
    @State private var o: CGSize = .zero
    var body: some View {
        Text(label).font(.system(size: 13, weight: .bold)).foregroundStyle(.black)
            .padding(.horizontal, 32).frame(height: 52).background(.red, in: Capsule())
            .offset(o)
            .frame(width: 270, height: 150).contentShape(Rectangle())
            .onContinuousHover { phase in
                switch phase {
                case .active(let p):
                    withAnimation(.linear(duration: 0.16)) { o = .init(width: (p.x - 135) * 0.32, height: (p.y - 75) * 0.42) }
                case .ended:
                    withAnimation(.spring(duration: 0.8, bounce: 0.6)) { o = .zero }
                }
            }
    }
}`),

  C('copy', 'Copy Button', 'Retypes its label as "Copied" and turns green',
`export function CopyCommand({ cmd = 'npx degit MrRealORG/doto-ui' }) {
  const [n, setN] = useState(-1);
  useEffect(() => {
    if (n < 0) return;
    const t = setTimeout(() => setN(n < 6 ? n + 1 : -1), n < 6 ? 70 : 1700);
    return () => clearTimeout(t);
  }, [n]);
  const on = n >= 0;
  return (
    <div className="glass flex items-center gap-3 rounded-full py-1.5 pl-4 pr-1.5">
      <code className="font-mono text-[11.5px] opacity-70">{cmd}</code>
      <button onClick={() => { if (!on) { navigator.clipboard.writeText(cmd); setN(0); } }}
        className="flex h-9 w-[104px] items-center justify-center gap-1.5 rounded-full text-[12px]
          font-semibold transition-colors" style={{ background: on ? '#00d46a' : '#fff', color: '#0a0a0a' }}>
        {on ? <Check size={14} strokeWidth={3} /> : <Copy size={13} />}
        <span className="inline-block w-[50px] text-left">{on ? 'Copied'.slice(0, n) : 'Copy'}</span>
      </button>
    </div>
  );
}`,
`@Composable
fun CopyCommand(cmd: String = "npx degit MrRealORG/doto-ui") {
    val clip = LocalClipboardManager.current
    var n by remember { mutableIntStateOf(-1) }
    LaunchedEffect(n) { if (n in 0..5) { delay(70); n++ } else if (n == 6) { delay(1700); n = -1 } }
    Row(Modifier.clip(CircleShape).background(fg.copy(0.07f)).padding(start = 16.dp, end = 6.dp, top = 6.dp, bottom = 6.dp),
        verticalAlignment = Alignment.CenterVertically) {
        Text(cmd, fontFamily = FontFamily.Monospace, fontSize = 11.5.sp, color = fg.copy(0.7f))
        Spacer(Modifier.width(12.dp))
        Button(onClick = { if (n < 0) { clip.setText(AnnotatedString(cmd)); n = 0 } }, shape = CircleShape,
            colors = ButtonDefaults.buttonColors(if (n >= 0) Color(0xFF00D46A) else Color.White),
            modifier = Modifier.width(104.dp)) {
            Text(if (n >= 0) "Copied".take(n) else "Copy", color = Color.Black, fontWeight = FontWeight.SemiBold) }
    }
}`,
`struct CopyCommand: View {
    var cmd = "npx degit MrRealORG/doto-ui"
    @State private var n = -1
    let timer = Timer.publish(every: 0.07, on: .main, in: .common).autoconnect()
    var body: some View {
        HStack(spacing: 12) {
            Text(cmd).font(.system(size: 11.5, design: .monospaced)).opacity(0.7)
            Button {
                if n < 0 { UIPasteboard.general.string = cmd; n = 0 }
            } label: {
                HStack(spacing: 6) {
                    Image(systemName: n >= 0 ? "checkmark" : "doc.on.doc").font(.system(size: 12, weight: .bold))
                    Text(n >= 0 ? String("Copied".prefix(n)) : "Copy").font(.system(size: 12, weight: .semibold))
                }.foregroundStyle(.black).frame(width: 104, height: 36)
                 .background(n >= 0 ? Color.green : .white, in: Capsule())
            }
        }
        .padding(.leading, 16).padding(.trailing, 6).padding(.vertical, 6)
        .background(.ultraThinMaterial, in: Capsule())
        .onReceive(timer) { _ in if n >= 0 && n < 6 { n += 1 } else if n == 6 { DispatchQueue.main.asyncAfter(deadline: .now() + 1.7) { n = -1 } } }
        .sensoryFeedback(.success, trigger: n == 0)
    }
}`),

  C('delete', 'Delete Button', 'Asks first · waits for the API · shows a tick',
`type Phase = 'idle' | 'confirm' | 'busy' | 'done';
export function DeleteButton({ onDelete }: { onDelete: () => Promise<void> }) {
  const [ph, setPh] = useState<Phase>('idle');
  const run = async () => { setPh('busy'); await onDelete(); setPh('done'); setTimeout(() => setPh('idle'), 1500); };
  return (
    <div className="grid h-12 place-items-center overflow-hidden rounded-full"
      style={{ width: ph === 'confirm' ? 232 : 140, transition: 'width .55s cubic-bezier(.34,1.4,.5,1)',
        boxShadow: ph === 'idle' ? 'inset 0 0 0 1px #ff3b3088' : 'none' }}>
      {ph === 'idle' && <button onClick={() => setPh('confirm')} className="flex items-center gap-2 text-[#ff3b30]"><Trash2 size={15} />Delete</button>}
      {ph === 'confirm' && (<div className="flex items-center gap-3"><span>Sure?</span>
        <button onClick={() => setPh('idle')}>Cancel</button>
        <button onClick={run} className="rounded-full bg-[#ff3b30] px-3.5 py-2 text-white">Delete</button></div>)}
      {ph === 'busy' && <span className="animate-pulse">Deleting…</span>}
      {ph === 'done' && <span className="flex items-center gap-2 text-[#00d46a]"><Check size={16} />Deleted</span>}
    </div>
  );
}`,
`enum class Phase { Idle, Confirm, Busy, Done }
@Composable
fun DeleteButton(onDelete: suspend () -> Unit) {
    var ph by remember { mutableStateOf(Phase.Idle) }
    val scope = rememberCoroutineScope()
    val w by animateDpAsState(if (ph == Phase.Confirm) 232.dp else 140.dp, spring(0.6f, Spring.StiffnessLow))
    Box(Modifier.size(w, 48.dp).clip(CircleShape)
        .border(if (ph == Phase.Idle) 1.dp else 0.dp, Color(0xFFFF3B30).copy(0.55f), CircleShape),
        contentAlignment = Alignment.Center) {
        AnimatedContent(ph, transitionSpec = { fadeIn(tween(250)) togetherWith fadeOut(tween(150)) }) { p ->
            when (p) {
                Phase.Idle -> TextButton({ ph = Phase.Confirm }) { Icon(Icons.Outlined.Delete, null); Text("Delete") }
                Phase.Confirm -> Row { TextButton({ ph = Phase.Idle }) { Text("Cancel") }
                    Button({ scope.launch { ph = Phase.Busy; onDelete(); ph = Phase.Done; delay(1500); ph = Phase.Idle } },
                        colors = ButtonDefaults.buttonColors(Color(0xFFFF3B30))) { Text("Delete") } }
                Phase.Busy -> CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                Phase.Done -> Row { Icon(Icons.Filled.Check, null, tint = Color(0xFF00D46A)); Text("Deleted") }
            }
        }
    }
}`,
`struct DeleteButton: View {
    enum Phase { case idle, confirm, busy, done }
    @State private var ph: Phase = .idle
    var onDelete: () async -> Void
    var body: some View {
        Group {
            switch ph {
            case .idle: Button { ph = .confirm } label: { Label("Delete", systemImage: "trash") }.foregroundStyle(.red)
            case .confirm: HStack { Text("Sure?"); Button("Cancel") { ph = .idle }
                Button("Delete") { Task { ph = .busy; await onDelete(); ph = .done
                    try? await Task.sleep(for: .seconds(1.5)); ph = .idle } }
                    .buttonStyle(.borderedProminent).tint(.red) }
            case .busy: ProgressView()
            case .done: Label("Deleted", systemImage: "checkmark").foregroundStyle(.green)
            }
        }
        .frame(width: ph == .confirm ? 232 : 140, height: 48)
        .background(Capsule().strokeBorder(.red.opacity(ph == .idle ? 0.55 : 0)))
        .animation(.spring(duration: 0.55, bounce: 0.35), value: ph)
        .sensoryFeedback(.warning, trigger: ph == .confirm)
    }
}`),

  C('notch', 'Nav Notch', 'Notches swell like a lens around the pointer',
`const LABELS = ['Home', 'Work', 'Play', 'Chat', 'Maps', 'Shop', 'Me'];
export function NavNotch() {
  const GAP = 32, PAD = 14, ref = useRef<HTMLDivElement>(null);
  const [mx, setMx] = useState<number | null>(null), [sel, setSel] = useState(0);
  const cx = (i: number) => PAD + i * GAP;
  const near = mx == null ? -1 : LABELS.reduce((b, _, i) => Math.abs(cx(i) - mx) < Math.abs(cx(b) - mx) ? i : b, 0);
  return (
    <div ref={ref} className="relative h-[92px]" style={{ width: PAD * 2 + GAP * 6 }}
      onPointerMove={(e) => setMx(e.clientX - ref.current!.getBoundingClientRect().left)}
      onPointerLeave={() => setMx(null)} onClick={() => near >= 0 && setSel(near)}>
      {near >= 0 && <span className="absolute bottom-[58px] -translate-x-1/2 rounded-full bg-white px-3 py-1
        text-[11px] font-semibold text-black" style={{ left: cx(near) }}>{LABELS[near]}</span>}
      {LABELS.map((_, i) => {
        const d = mx == null ? 999 : mx - cx(i);
        const h = 16 + 30 * Math.exp(-(d * d) / (2 * 34 * 34));   // gaussian swell
        return <span key={i} className="absolute bottom-3 w-[5px] -translate-x-1/2 rounded-full"
          style={{ left: cx(i), height: h, transition: 'height .14s ease-out',
            background: i === sel ? '#ff1f2c' : i === near ? '#fff' : '#ffffff47' }} />;
      })}
    </div>
  );
}`,
`@Composable
fun NavNotch(labels: List<String>) {
    var x by remember { mutableStateOf<Float?>(null) }
    var sel by remember { mutableIntStateOf(0) }
    val gap = with(LocalDensity.current) { 32.dp.toPx() }
    Box(Modifier.size(252.dp, 92.dp).pointerInput(Unit) {
        awaitPointerEventScope { while (true) {
            val e = awaitPointerEvent(); x = if (e.type == PointerEventType.Exit) null else e.changes.first().position.x } } }) {
        labels.indices.forEach { i ->
            val cx = 14f + i * gap
            val d = (x ?: -999f) - cx
            val h by animateDpAsState((16 + 30 * exp(-(d * d) / (2 * 34f * 34f))).dp, tween(140))
            Box(Modifier.offset { IntOffset((cx - 2.5f).roundToInt(), 0) }.align(Alignment.BottomStart)
                .padding(bottom = 12.dp).width(5.dp).height(h).clip(CircleShape)
                .background(if (i == sel) Accent else fg.copy(0.28f)).clickable { sel = i })
        }
    }
}`,
`struct NavNotch: View {
    let labels = ["Home", "Work", "Play", "Chat", "Maps", "Shop", "Me"]
    @State private var mx: CGFloat? = nil
    @State private var sel = 0
    var body: some View {
        ZStack(alignment: .bottomLeading) {
            ForEach(labels.indices, id: \\.self) { i in
                let cx = 14 + CGFloat(i) * 32
                let d = (mx ?? -999) - cx
                Capsule().fill(i == sel ? .red : .primary.opacity(0.28))
                    .frame(width: 5, height: 16 + 30 * exp(-(d * d) / (2 * 34 * 34)))
                    .offset(x: cx - 2.5, y: -12)
            }
        }
        .frame(width: 252, height: 92)
        .contentShape(Rectangle())
        .onContinuousHover { if case .active(let p) = $0 { mx = p.x } else { mx = nil } }
        .animation(.easeOut(duration: 0.14), value: mx)
    }
}`),

  C('timeline', 'Timeline', 'Rail fills with a glowing line as steps advance',
`const STEPS = [['Order placed', '09:14'], ['Packed', '10:02'], ['Out for delivery', '12:40'], ['Delivered', '14:05']];
export function Timeline() {
  const [a, setA] = useState(1), ROW = 54;
  useEffect(() => { const id = setInterval(() => setA((v) => (v + 1) % STEPS.length), 2200); return () => clearInterval(id); }, []);
  return (
    <div className="relative w-[236px]" style={{ height: ROW * STEPS.length }}>
      <div className="absolute left-[11px] top-3 w-px bg-white/20" style={{ height: ROW * (STEPS.length - 1) }} />
      <div className="absolute left-[11px] top-3 w-px bg-[#ff1f2c] shadow-[0_0_8px_#ff1f2c]"
        style={{ height: ROW * a, transition: 'height .7s cubic-bezier(.34,1.4,.5,1)' }} />
      {STEPS.map(([t, time], i) => (
        <button key={t} onClick={() => setA(i)} className="absolute left-0 flex w-full gap-3.5 text-left" style={{ top: i * ROW }}>
          <span className="relative z-10 grid size-6 place-items-center rounded-full transition-all duration-500"
            style={{ background: i <= a ? '#ff1f2c' : '#000', transform: i === a ? 'scale(1.12)' : 'none',
              boxShadow: i === a ? '0 0 0 4px #ff1f2c38' : i > a ? 'inset 0 0 0 1.5px #ffffff30' : 'none' }}>
            {i < a && <Check size={12} strokeWidth={3.2} color="#0a0a0a" />}
          </span>
          <span style={{ opacity: i <= a ? 1 : .4 }}><b className="block text-[13px] font-medium">{t}</b>
            <i className="font-mono text-[10px] not-italic opacity-50">{time}</i></span>
        </button>
      ))}
    </div>
  );
}`,
`@Composable
fun Timeline(steps: List<Pair<String, String>>) {
    var a by remember { mutableIntStateOf(1) }
    LaunchedEffect(Unit) { while (true) { delay(2200); a = (a + 1) % steps.size } }
    val fill by animateFloatAsState(a.toFloat(), spring(0.55f, Spring.StiffnessLow))
    Box(Modifier.width(236.dp)) {
        Box(Modifier.offset(11.dp, 12.dp).width(1.dp).height((54 * (steps.size - 1)).dp).background(fg.copy(0.2f)))
        Box(Modifier.offset(11.dp, 12.dp).width(1.dp).height((54 * fill).dp).background(Accent))
        Column { steps.forEachIndexed { i, (t, time) ->
            Row(Modifier.height(54.dp).clickable { a = i }) {
                Box(Modifier.size(24.dp).clip(CircleShape).background(if (i <= a) Accent else Color.Black),
                    contentAlignment = Alignment.Center) { if (i < a) Icon(Icons.Filled.Check, null, Modifier.size(12.dp), tint = Color.Black) }
                Spacer(Modifier.width(14.dp))
                Column(Modifier.alpha(if (i <= a) 1f else 0.4f)) { Text(t, fontSize = 13.sp); Text(time, fontSize = 10.sp, fontFamily = FontFamily.Monospace) }
            } } }
    }
}`,
`struct Timeline: View {
    let steps = [("Order placed", "09:14"), ("Packed", "10:02"), ("Out for delivery", "12:40"), ("Delivered", "14:05")]
    @State private var a = 1
    let timer = Timer.publish(every: 2.2, on: .main, in: .common).autoconnect()
    var body: some View {
        ZStack(alignment: .topLeading) {
            Rectangle().fill(.primary.opacity(0.2)).frame(width: 1, height: 54 * 3).offset(x: 11, y: 12)
            Rectangle().fill(.red).frame(width: 1, height: 54 * CGFloat(a)).offset(x: 11, y: 12)
                .shadow(color: .red, radius: 4)
            VStack(alignment: .leading, spacing: 0) {
                ForEach(steps.indices, id: \\.self) { i in
                    HStack(alignment: .top, spacing: 14) {
                        Circle().fill(i <= a ? .red : .black).frame(width: 24)
                            .overlay(i < a ? Image(systemName: "checkmark").font(.system(size: 10, weight: .bold)).foregroundStyle(.black) : nil)
                            .scaleEffect(i == a ? 1.12 : 1)
                        VStack(alignment: .leading) { Text(steps[i].0).font(.system(size: 13, weight: .medium))
                            Text(steps[i].1).font(.system(size: 10, design: .monospaced)).opacity(0.5) }
                            .opacity(i <= a ? 1 : 0.4)
                    }.frame(height: 54, alignment: .top).onTapGesture { a = i }
                }
            }
        }
        .frame(width: 236).animation(.spring(duration: 0.7, bounce: 0.3), value: a)
        .onReceive(timer) { _ in a = (a + 1) % steps.count }
    }
}`),

  C('wheel', 'Wheel Picker', 'Native scroll-snap wheels · focus fade mask',
`function Wheel({ count, value, onChange }: { count: number; value: number; onChange: (n: number) => void }) {
  const ref = useRef<HTMLDivElement>(null), ITEM = 34;
  useEffect(() => { ref.current!.scrollTop = value * ITEM; }, []);
  return (
    <div ref={ref} onScroll={(e) => { const i = Math.round(e.currentTarget.scrollTop / ITEM); if (i !== value) onChange(i); }}
      className="h-[102px] w-[62px] snap-y snap-mandatory overflow-y-auto py-[34px] [scrollbar-width:none]"
      style={{ maskImage: 'linear-gradient(transparent, #000 32%, #000 68%, transparent)' }}>
      {Array.from({ length: count }).map((_, i) => {
        const d = Math.abs(i - value);
        return <div key={i} className="grid h-[34px] snap-center place-items-center font-dot text-[21px] [scroll-snap-stop:always]"
          style={{ opacity: d === 0 ? 1 : d === 1 ? .38 : .14, transform: \`scale(\${d ? .86 : 1})\`,
            color: d === 0 ? '#ff1f2c' : undefined, transition: 'opacity .2s, transform .2s' }}>
          {String(i).padStart(2, '0')}</div>;
      })}
    </div>
  );
}
export function TimePicker() {
  const [h, setH] = useState(7), [m, setM] = useState(42);
  return (<div className="glass relative flex items-center rounded-[22px] px-3">
    <div className="pointer-events-none absolute inset-x-2 top-1/2 h-[34px] -translate-y-1/2 rounded-xl bg-white/10" />
    <Wheel count={24} value={h} onChange={setH} /><span className="font-dot text-xl opacity-50">:</span>
    <Wheel count={60} value={m} onChange={setM} /></div>);
}`,
`@Composable
fun TimePicker() {
    var h by remember { mutableIntStateOf(7) }
    var m by remember { mutableIntStateOf(42) }
    Row(Modifier.clip(RoundedCornerShape(22.dp)).background(fg.copy(0.07f)).padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically) {
        Wheel(24, h) { h = it }; Text(":", fontFamily = DotMatrix, fontSize = 20.sp, color = fg.copy(0.5f)); Wheel(60, m) { m = it }
    }
}
@Composable
fun Wheel(count: Int, value: Int, onChange: (Int) -> Unit) {
    val state = rememberLazyListState(value)
    val fling = rememberSnapFlingBehavior(state)
    LazyColumn(state = state, flingBehavior = fling, modifier = Modifier.size(62.dp, 102.dp),
        contentPadding = PaddingValues(vertical = 34.dp)) {
        items(count) { i ->
            val d = abs(i - state.firstVisibleItemIndex)
            Box(Modifier.height(34.dp).fillMaxWidth().alpha(if (d == 0) 1f else if (d == 1) 0.38f else 0.14f),
                contentAlignment = Alignment.Center) {
                Text("%02d".format(i), fontFamily = DotMatrix, fontSize = 21.sp, color = if (d == 0) Accent else fg) }
        }
    }
    LaunchedEffect(state.firstVisibleItemIndex) { onChange(state.firstVisibleItemIndex) }
}`,
`struct TimePicker: View {
    @State private var h = 7
    @State private var m = 42
    var body: some View {
        HStack(spacing: 0) {
            Picker("Hour", selection: $h) { ForEach(0..<24) { Text(String(format: "%02d", $0)).tag($0) } }
            Text(":").font(.custom("DotGothic16", size: 20)).opacity(0.5)
            Picker("Minute", selection: $m) { ForEach(0..<60) { Text(String(format: "%02d", $0)).tag($0) } }
        }
        .pickerStyle(.wheel).tint(.red)
        .frame(width: 140, height: 102)
        .padding(.horizontal, 12)
        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 22))
        .sensoryFeedback(.selection, trigger: m)
    }
}`),

  C('thermal', 'Thermal Dial', 'Draggable 270° dial · tick colors run cold → hot',
`const MIN = 16, MAX = 30, SW = 270;
const hue = (v: number) => 210 - ((v - MIN) / (MAX - MIN)) * 205;
export function ThermalDial() {
  const [t, setT] = useState(22), box = useRef<HTMLDivElement>(null), drag = useRef(false);
  const set = (cx: number, cy: number) => {
    const r = box.current!.getBoundingClientRect();
    const a = ((Math.atan2(cy - r.top - r.height / 2, cx - r.left - r.width / 2) * 180) / Math.PI + 585) % 360; // 0 = bottom-left
    const deg = a > SW ? (a > SW + 45 ? 0 : SW) : a;
    setT(Math.round((MIN + (deg / SW) * (MAX - MIN)) * 2) / 2);
  };
  const p = (t - MIN) / (MAX - MIN);
  return (
    <div ref={box} className="relative size-[148px] touch-none"
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX, e.clientY); }}
      onPointerMove={(e) => drag.current && set(e.clientX, e.clientY)} onPointerUp={() => (drag.current = false)}>
      <svg viewBox="0 0 100 100">
        {Array.from({ length: 40 }).map((_, i) => {
          const f = i / 39, a = (-135 + f * SW) * Math.PI / 180, on = f <= p;
          return <line key={i} x1={50 + Math.sin(a) * 44} y1={50 - Math.cos(a) * 44}
            x2={50 + Math.sin(a) * (on ? 36 : 39)} y2={50 - Math.cos(a) * (on ? 36 : 39)} strokeWidth="2" strokeLinecap="round"
            stroke={on ? \`hsl(\${hue(MIN + f * (MAX - MIN))} 92% 58%)\` : '#ffffff33'} />;
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center font-dot text-[34px]"
        style={{ color: \`hsl(\${hue(t)} 92% 58%)\` }}>{t.toFixed(1)}°</div>
    </div>
  );
}`,
`@Composable
fun ThermalDial() {
    var t by remember { mutableFloatStateOf(22f) }
    fun hue(v: Float) = 210f - (v - 16f) / 14f * 205f
    Box(Modifier.size(148.dp).pointerInput(Unit) {
        detectDragGestures { c, _ ->
            val a = (Math.toDegrees(atan2(c.position.y - size.height / 2f, c.position.x - size.width / 2f).toDouble()) + 450) % 360
            val deg = if (a > 315) 0.0 else min(a, 270.0)
            t = (16f + (deg / 270.0 * 14f).toFloat()).let { (it * 2).roundToInt() / 2f }
        }
    }, contentAlignment = Alignment.Center) {
        Canvas(Modifier.fillMaxSize()) {
            repeat(40) { i ->
                val f = i / 39f; val a = Math.toRadians((-135 + f * 270).toDouble())
                val on = f <= (t - 16f) / 14f
                val r0 = size.width * 0.44f; val r1 = size.width * (if (on) 0.36f else 0.39f)
                drawLine(if (on) Color.hsv(hue(16f + f * 14f).coerceIn(0f, 360f), 0.72f, 1f) else Color.White.copy(0.2f),
                    center + Offset(sin(a).toFloat() * r0, -cos(a).toFloat() * r0),
                    center + Offset(sin(a).toFloat() * r1, -cos(a).toFloat() * r1), 3f, StrokeCap.Round)
            }
        }
        Text("%.1f°".format(t), fontFamily = DotMatrix, fontSize = 34.sp, color = Color.hsv(hue(t).coerceIn(0f, 360f), 0.72f, 1f))
    }
}`,
`struct ThermalDial: View {
    @State private var t = 22.0
    func hue(_ v: Double) -> Double { (210 - (v - 16) / 14 * 205) / 360 }
    var body: some View {
        ZStack {
            ForEach(0..<40) { i in
                let f = Double(i) / 39, on = f <= (t - 16) / 14
                Capsule().fill(on ? Color(hue: hue(16 + f * 14), saturation: 0.72, brightness: 1) : .primary.opacity(0.2))
                    .frame(width: 2, height: on ? 8 : 5).offset(y: -62)
                    .rotationEffect(.degrees(-135 + f * 270))
            }
            Text(String(format: "%.1f°", t)).font(.custom("DotGothic16", size: 34))
                .foregroundStyle(Color(hue: hue(t), saturation: 0.72, brightness: 1))
                .contentTransition(.numericText())
        }
        .frame(width: 148, height: 148)
        .gesture(DragGesture(minimumDistance: 0).onChanged { g in
            let a = (atan2(g.location.y - 74, g.location.x - 74) * 180 / .pi + 450).truncatingRemainder(dividingBy: 360)
            let deg = a > 315 ? 0 : min(a, 270)
            t = (16 + deg / 270 * 14 * 2).rounded() / 2
        })
        .sensoryFeedback(.selection, trigger: t)
    }
}`),

  C('command', 'Command Palette', 'Filterable list · sliding highlight · arrow keys',
`const CMDS = [{ I: Sparkles, l: 'Browse glyphs', k: 'G' }, { I: Zap, l: 'Toggle glyph lights', k: 'L' },
  { I: Moon, l: 'Switch theme', k: 'D' }, { I: Share2, l: 'Share library', k: 'S' }];
export function CommandPalette({ onRun }: { onRun: (l: string) => void }) {
  const [q, setQ] = useState(''), [idx, setIdx] = useState(0);
  const list = CMDS.filter((c) => c.l.toLowerCase().includes(q.toLowerCase()));
  const i = Math.min(idx, Math.max(0, list.length - 1));
  return (
    <div className="glass w-[272px] overflow-hidden rounded-[22px]">
      <input value={q} placeholder="Type a command…" onChange={(e) => { setQ(e.target.value); setIdx(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') setIdx(Math.min(list.length - 1, i + 1));
          if (e.key === 'ArrowUp') setIdx(Math.max(0, i - 1));
          if (e.key === 'Enter' && list[i]) onRun(list[i].l);
        }} className="w-full border-b border-white/10 bg-transparent px-4 py-3 text-[13px] outline-none" />
      <div className="relative p-1.5">
        <span className="absolute inset-x-1.5 top-1.5 h-[38px] rounded-xl bg-[#ff1f2c24]"
          style={{ transform: \`translateY(\${i * 38}px)\`, transition: 'transform .35s cubic-bezier(.34,1.4,.5,1)' }} />
        {list.map(({ I, l, k }, n) => (
          <button key={l} onMouseEnter={() => setIdx(n)} onClick={() => onRun(l)}
            className="relative flex h-[38px] w-full items-center gap-3 rounded-xl px-2.5 text-[12.5px]">
            <I size={14} /><span className="flex-1 text-left">{l}</span><kbd className="font-mono text-[10px] opacity-35">{k}</kbd>
          </button>))}
      </div>
    </div>
  );
}`,
`@Composable
fun CommandPalette(onRun: (String) -> Unit) {
    val cmds = listOf("Browse glyphs", "Toggle glyph lights", "Switch theme", "Share library")
    var q by remember { mutableStateOf("") }
    var idx by remember { mutableIntStateOf(0) }
    val list = cmds.filter { it.contains(q, ignoreCase = true) }
    val y by animateDpAsState((idx.coerceIn(0, (list.size - 1).coerceAtLeast(0)) * 38).dp, spring(0.6f, Spring.StiffnessMediumLow))
    Column(Modifier.width(272.dp).clip(RoundedCornerShape(22.dp)).background(fg.copy(0.07f))) {
        TextField(q, { q = it; idx = 0 }, Modifier.fillMaxWidth(), placeholder = { Text("Type a command…") },
            colors = TextFieldDefaults.colors(focusedContainerColor = Color.Transparent, unfocusedContainerColor = Color.Transparent))
        Box(Modifier.padding(6.dp)) {
            Box(Modifier.offset(y = y).fillMaxWidth().height(38.dp).clip(RoundedCornerShape(12.dp)).background(Accent.copy(0.14f)))
            Column { list.forEachIndexed { n, l ->
                Row(Modifier.height(38.dp).fillMaxWidth().clickable { onRun(l) }.padding(horizontal = 10.dp),
                    verticalAlignment = Alignment.CenterVertically) { Text(l, fontSize = 12.5.sp) } } }
        }
    }
}`,
`struct CommandPalette: View {
    var onRun: (String) -> Void
    let cmds = [("Browse glyphs", "sparkles"), ("Toggle glyph lights", "bolt"), ("Switch theme", "moon"), ("Share library", "square.and.arrow.up")]
    @State private var q = ""
    @State private var idx = 0
    var list: [(String, String)] { q.isEmpty ? cmds : cmds.filter { $0.0.localizedCaseInsensitiveContains(q) } }
    var body: some View {
        VStack(spacing: 0) {
            TextField("Type a command…", text: $q).font(.system(size: 13)).padding(14)
            Divider().opacity(0.3)
            ZStack(alignment: .topLeading) {
                RoundedRectangle(cornerRadius: 12).fill(.red.opacity(0.14)).frame(height: 38)
                    .offset(y: CGFloat(min(idx, max(0, list.count - 1))) * 38)
                VStack(spacing: 0) { ForEach(list.indices, id: \\.self) { n in
                    Label(list[n].0, systemImage: list[n].1).font(.system(size: 12.5))
                        .frame(maxWidth: .infinity, alignment: .leading).frame(height: 38).padding(.horizontal, 10)
                        .contentShape(Rectangle()).onTapGesture { onRun(list[n].0) }
                } }
            }.padding(6)
        }
        .frame(width: 272).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 22))
        .animation(.spring(duration: 0.35, bounce: 0.3), value: idx)
    }
}`),

  C('upload', 'File Drop', 'Dashed drop zone · live progress rows · real drag & drop',
`export function FileDrop() {
  const [files, setFiles] = useState<{ id: number; name: string; p: number }[]>([]);
  const [over, setOver] = useState(false), input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = setInterval(() => setFiles((fs) => fs.map((f) => f.p < 100 ? { ...f, p: Math.min(100, f.p + 5 + Math.random() * 9) } : f)), 130);
    return () => clearInterval(id);
  }, []);
  const add = (list: FileList | File[]) => setFiles((fs) => [...fs, ...Array.from(list).map((f) => ({ id: Math.random(), name: f.name, p: 0 }))].slice(-3));
  return (
    <div className="w-[260px]">
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        onClick={() => input.current?.click()}
        className="grid h-[88px] cursor-pointer place-items-center rounded-2xl text-center transition-all"
        style={{ border: \`1.5px dashed \${over ? '#ff1f2c' : '#ffffff24'}\`, background: over ? '#ff1f2c14' : 'transparent' }}>
        <div><UploadCloud className="mx-auto transition-transform" style={{ transform: over ? 'translateY(-3px) scale(1.12)' : 'none' }} />
          <p className="mt-1.5 text-[11.5px] opacity-60">Drop files or <span className="text-[#ff1f2c]">browse</span></p></div>
        <input ref={input} type="file" multiple hidden onChange={(e) => e.target.files && add(e.target.files)} />
      </div>
      {files.map((f) => (<div key={f.id} className="mt-1.5 rounded-xl bg-white/10 px-3 py-2">
        <div className="flex justify-between text-[11.5px]"><span>{f.name}</span><span className="font-mono opacity-50">{Math.round(f.p)}%</span></div>
        <div className="mt-1.5 h-[2px] rounded-full bg-white/15"><div className="h-full rounded-full transition-[width] duration-150"
          style={{ width: f.p + '%', background: f.p >= 100 ? '#00d46a' : '#ff1f2c' }} /></div></div>))}
    </div>
  );
}`,
`@Composable
fun FileDrop() {
    var files by remember { mutableStateOf(listOf<Pair<String, Float>>()) }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.GetMultipleContents()) { uris ->
        files = (files + uris.map { (it.lastPathSegment ?: "file") to 0f }).takeLast(3) }
    LaunchedEffect(files.size) { while (files.any { it.second < 1f }) { delay(130)
        files = files.map { (n, p) -> n to min(1f, if (p < 1f) p + 0.05f + Random.nextFloat() * 0.09f else p) } } }
    Column(Modifier.width(260.dp)) {
        Box(Modifier.fillMaxWidth().height(88.dp).clip(RoundedCornerShape(16.dp))
            .drawBehind { drawRoundRect(Color.White.copy(0.14f), style = Stroke(3f, pathEffect = PathEffect.dashPathEffect(floatArrayOf(14f, 10f))), cornerRadius = CornerRadius(48f)) }
            .clickable { picker.launch("*/*") }, contentAlignment = Alignment.Center) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) { Icon(Icons.Outlined.CloudUpload, null); Text("Drop files or browse", fontSize = 11.5.sp) } }
        files.forEach { (n, p) -> LinearProgressIndicator({ p }, Modifier.fillMaxWidth().padding(top = 8.dp),
            color = if (p >= 1f) Color(0xFF00D46A) else Accent) }
    }
}`,
`struct FileDrop: View {
    struct F: Identifiable { let id = UUID(); var name: String; var p: Double }
    @State private var files: [F] = []
    @State private var over = false
    @State private var picking = false
    let timer = Timer.publish(every: 0.13, on: .main, in: .common).autoconnect()
    var body: some View {
        VStack(spacing: 8) {
            VStack(spacing: 6) { Image(systemName: "icloud.and.arrow.up").font(.system(size: 20)).offset(y: over ? -3 : 0)
                Text("Drop files or browse").font(.system(size: 11.5)).opacity(0.6) }
                .frame(maxWidth: .infinity, minHeight: 88)
                .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(over ? .red : .primary.opacity(0.14),
                    style: StrokeStyle(lineWidth: 1.5, dash: [6, 4])))
                .onTapGesture { picking = true }
                .dropDestination(for: URL.self) { urls, _ in
                    files = (files + urls.map { F(name: $0.lastPathComponent, p: 0) }).suffix(3).map { $0 }; return true
                } isTargeted: { over = $0 }
                .fileImporter(isPresented: $picking, allowedContentTypes: [.item], allowsMultipleSelection: true) { r in
                    if case .success(let u) = r { files = (files + u.map { F(name: $0.lastPathComponent, p: 0) }).suffix(3).map { $0 } } }
            ForEach(files) { f in ProgressView(f.name, value: f.p).tint(f.p >= 1 ? .green : .red).font(.system(size: 11.5)) }
        }
        .frame(width: 260).animation(.spring(duration: 0.4), value: files.count)
        .onReceive(timer) { _ in files = files.map { var f = $0; if f.p < 1 { f.p = min(1, f.p + .05 + .09 * .random(in: 0...1)) }; return f } }
    }
}`),

  C('range', 'Date Range', 'Hover previews the range · connected band · presets',
`export function DateRange() {
  const now = new Date(), today = now.getDate();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const [a, setA] = useState<number | null>(today - 4), [b, setB] = useState<number | null>(today), [hov, setHov] = useState<number | null>(null);
  const end = b ?? hov, lo = a != null && end != null ? Math.min(a, end) : a, hi = a != null && end != null ? Math.max(a, end) : a;
  const pick = (d: number) => (a == null || b != null ? (setA(d), setB(null)) : setB(d));
  return (
    <div className="glass w-[256px] rounded-3xl p-3.5">
      <div className="grid grid-cols-7 text-center" onPointerLeave={() => setHov(null)}>
        {Array.from({ length: first }).map((_, i) => <span key={i} />)}
        {Array.from({ length: days }).map((_, i) => {
          const d = i + 1, inR = lo != null && hi != null && d >= lo && d <= hi, edge = d === lo || d === hi;
          return (
            <div key={d} className="relative h-[30px]" onPointerEnter={() => setHov(d)}>
              {inR && <span className="absolute inset-y-[2px] bg-[#ff1f2c29]" style={{ left: d === lo ? '50%' : 0, right: d === hi ? '50%' : 0 }} />}
              <button onClick={() => pick(d)} className="relative z-10 size-[30px] rounded-full font-mono text-[10.5px]"
                style={edge ? { background: '#ff1f2c', color: '#0a0a0a', fontWeight: 700 } : { opacity: inR ? 1 : .62 }}>{d}</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}`,
`@Composable
fun DateRange() {
    val today = LocalDate.now()
    var start by remember { mutableStateOf<LocalDate?>(today.minusDays(4)) }
    var end by remember { mutableStateOf<LocalDate?>(today) }
    val first = today.withDayOfMonth(1).dayOfWeek.value % 7
    LazyVerticalGrid(GridCells.Fixed(7), Modifier.width(256.dp).clip(RoundedCornerShape(24.dp))
        .background(fg.copy(0.07f)).padding(14.dp), userScrollEnabled = false) {
        items(first) { Spacer(Modifier.size(30.dp)) }
        items(today.lengthOfMonth()) { i ->
            val d = today.withDayOfMonth(i + 1)
            val inR = start != null && end != null && !d.isBefore(start) && !d.isAfter(end)
            val edge = d == start || d == end
            Box(Modifier.height(30.dp).background(if (inR) Accent.copy(0.16f) else Color.Transparent), contentAlignment = Alignment.Center) {
                Box(Modifier.size(30.dp).clip(CircleShape).background(if (edge) Accent else Color.Transparent)
                    .clickable { if (start == null || end != null) { start = d; end = null } else end = d },
                    contentAlignment = Alignment.Center) { Text("\${i + 1}", fontSize = 10.5.sp,
                        color = if (edge) Color.Black else fg.copy(if (inR) 1f else 0.62f)) }
            }
        }
    }
}`,
`struct DateRange: View {
    @State private var start: Date? = Calendar.current.date(byAdding: .day, value: -4, to: .now)
    @State private var end: Date? = .now
    var body: some View {
        // iOS 18+: native multi-date selection renders the connected range natively
        MultiDatePicker("Range", selection: Binding(
            get: { Set(range.map { Calendar.current.dateComponents([.calendar, .era, .year, .month, .day], from: $0) }) },
            set: { _ in }))
            .tint(.red)
            .frame(width: 256).padding(14)
            .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
    }
    var range: [Date] {
        guard let s = start, let e = end else { return [] }
        return stride(from: min(s, e), through: max(s, e), by: 86400).map { $0 }
    }
}`),

  C('chartcard', 'Chart Card', 'Bars grow in · hover reads out the value',
`const DATA = [38, 52, 44, 68, 57, 79, 62, 88, 71, 94, 83, 100];
export function ChartCard() {
  const [hov, setHov] = useState<number | null>(null);
  const i = hov ?? DATA.length - 1;
  return (
    <div className="glass w-[256px] rounded-[26px] p-4">
      <div className="font-mono text-[10px] uppercase tracking-[.28em] opacity-45">Revenue</div>
      <div key={i} className="mt-1 font-dot text-[28px] animate-[morphIn_.38s_both]">\${(DATA[i] * 128).toLocaleString()}</div>
      <div className="mt-4 flex h-[84px] items-end gap-[5px]" onPointerLeave={() => setHov(null)}>
        {DATA.map((v, n) => (
          <div key={n} className="flex-1 origin-bottom cursor-pointer animate-[growY_.8s_cubic-bezier(.16,1,.3,1)_both]"
            style={{ height: v + '%', animationDelay: n * 45 + 'ms' }} onPointerEnter={() => setHov(n)}>
            <span className="block size-full rounded-full transition-all"
              style={{ background: n === i ? '#ff1f2c' : '#ffffff2e', boxShadow: n === i ? '0 0 12px #ff1f2c88' : 'none' }} />
          </div>))}
      </div>
    </div>
  );
}
/* @keyframes growY { from { transform: scaleY(0); opacity: 0 } } */`,
`@Composable
fun ChartCard(data: List<Int> = listOf(38, 52, 44, 68, 57, 79, 62, 88, 71, 94, 83, 100)) {
    var sel by remember { mutableIntStateOf(data.lastIndex) }
    Column(Modifier.width(256.dp).clip(RoundedCornerShape(26.dp)).background(fg.copy(0.07f)).padding(16.dp)) {
        Text("REVENUE", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
        AnimatedContent(sel, transitionSpec = { slideInVertically { it / 2 } + fadeIn() togetherWith fadeOut() }) {
            Text("$" + "%,d".format(data[it] * 128), fontFamily = DotMatrix, fontSize = 28.sp) }
        Row(Modifier.fillMaxWidth().height(84.dp).padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(5.dp),
            verticalAlignment = Alignment.Bottom) {
            data.forEachIndexed { n, v ->
                val h by animateFloatAsState(v / 100f, tween(800, n * 45, FastOutSlowInEasing))
                Box(Modifier.weight(1f).fillMaxHeight(h).clip(CircleShape)
                    .background(if (n == sel) Accent else Color.White.copy(0.18f)).clickable { sel = n })
            }
        }
    }
}`,
`struct ChartCard: View {
    let data: [Double] = [38, 52, 44, 68, 57, 79, 62, 88, 71, 94, 83, 100]
    @State private var sel = 11
    @State private var on = false
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("REVENUE").font(.system(size: 10)).tracking(2.8).opacity(0.45)
            Text("$\\(Int(data[sel] * 128))").font(.custom("DotGothic16", size: 28)).contentTransition(.numericText())
            HStack(alignment: .bottom, spacing: 5) {
                ForEach(data.indices, id: \\.self) { n in
                    Capsule().fill(n == sel ? .red : .primary.opacity(0.18))
                        .frame(height: on ? data[n] * 0.84 : 0)
                        .animation(.spring(duration: 0.8, bounce: 0.2).delay(Double(n) * 0.045), value: on)
                        .onTapGesture { sel = n }
                }
            }.frame(height: 84, alignment: .bottom).padding(.top, 12)
        }
        .padding(16).frame(width: 256)
        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 26))
        .animation(.spring(duration: 0.35), value: sel).onAppear { on = true }
        .sensoryFeedback(.selection, trigger: sel)
    }
}`),

  C('badge', 'Badges', 'Live pulse · removable tags that fold away · presence',
`export function Badges() {
  const [tags, setTags] = useState(['Design', 'Glyph', 'Beta']), [gone, setGone] = useState<string[]>([]);
  const rm = (t: string) => { setGone((g) => [...g, t]); setTimeout(() => setTags((s) => s.filter((x) => x !== t)), 340); };
  return (
    <div className="space-y-4">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff1f2c24] px-2.5 py-1 font-mono text-[9.5px]
        uppercase tracking-[.16em] text-[#ff1f2c]">
        <span className="relative flex size-1.5"><span className="absolute inset-0 animate-ping rounded-full bg-[#ff1f2c]" />
          <span className="size-1.5 rounded-full bg-[#ff1f2c]" /></span>Live</span>
      <div className="flex">
        {tags.map((t) => { const g = gone.includes(t); return (
          <span key={t} className="flex items-center overflow-hidden whitespace-nowrap rounded-full bg-white/10 text-[11.5px]"
            style={{ maxWidth: g ? 0 : 120, opacity: g ? 0 : 1, marginRight: g ? 0 : 6, paddingLeft: g ? 0 : 11,
              transform: g ? 'scale(.7)' : 'none', transition: 'all .34s cubic-bezier(.34,1.4,.5,1)' }}>
            {t}<button onClick={() => rm(t)} className="grid size-6 place-items-center opacity-50 hover:opacity-100"><X size={11} /></button>
          </span>); })}
      </div>
    </div>
  );
}`,
`@Composable
fun Badges() {
    var tags by remember { mutableStateOf(listOf("Design", "Glyph", "Beta")) }
    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        tags.forEach { t ->
            key(t) {
                var visible by remember { mutableStateOf(true) }
                AnimatedVisibility(visible, exit = shrinkHorizontally(spring(0.6f)) + fadeOut() + scaleOut(targetScale = 0.7f)) {
                    InputChip(selected = false, onClick = {}, label = { Text(t, fontSize = 11.5.sp) }, shape = CircleShape,
                        trailingIcon = { Icon(Icons.Filled.Close, null, Modifier.size(12.dp).clickable { visible = false }) })
                }
                LaunchedEffect(visible) { if (!visible) { delay(340); tags = tags - t } }
            }
        }
    }
}`,
`struct Badges: View {
    @State private var tags = ["Design", "Glyph", "Beta"]
    var body: some View {
        VStack(spacing: 16) {
            Label("LIVE", systemImage: "circle.fill").labelStyle(.titleAndIcon)
                .font(.system(size: 9.5, design: .monospaced)).tracking(1.6).foregroundStyle(.red)
                .padding(.horizontal, 10).padding(.vertical, 4).background(.red.opacity(0.14), in: Capsule())
                .symbolEffect(.pulse)
            HStack(spacing: 6) {
                ForEach(tags, id: \\.self) { t in
                    HStack(spacing: 4) { Text(t).font(.system(size: 11.5))
                        Button { withAnimation(.spring(duration: 0.34, bounce: 0.4)) { tags.removeAll { $0 == t } } }
                            label: { Image(systemName: "xmark").font(.system(size: 9)) }.opacity(0.5) }
                        .padding(.leading, 11).padding(.trailing, 8).padding(.vertical, 6)
                        .background(.primary.opacity(0.1), in: Capsule())
                        .transition(.scale(scale: 0.7).combined(with: .opacity))
                }
            }
        }.buttonStyle(.plain)
    }
}`),

  C('stack', 'Notification Stack', 'Cards fan out from a pile with a spring',
`export function NotificationStack() {
  const [open, setOpen] = useState(false), H = 56, G = 8;
  const items = [['Jon · Glyph Chat', 'Flip the phone to answer', 'now'], ['Order shipped', 'Arrives tomorrow by 2 PM', '2m'], ['Reminder', 'Ship the glyph pack', '9m']];
  return (
    <button onClick={() => setOpen(!open)} className="relative block w-[262px] text-left"
      style={{ height: open ? H * 3 + G * 2 : H + 22, transition: 'height .6s cubic-bezier(.34,1.4,.5,1)' }}>
      {items.map(([t, s, w], n) => (
        <div key={t} className="glass absolute inset-x-0 top-0 flex h-14 items-center gap-3 rounded-[20px] bg-[#101010] px-3"
          style={{ zIndex: 3 - n, transformOrigin: 'top center', opacity: open ? 1 : 1 - n * .2,
            transform: \`translateY(\${open ? n * (H + G) : n * 10}px) scale(\${open ? 1 : 1 - n * .055})\`,
            transition: 'transform .6s cubic-bezier(.34,1.4,.5,1), opacity .4s' }}>
          <span className="grid size-9 place-items-center rounded-[12px] bg-[#ff1f2c26]"><Bell size={15} className="text-[#ff1f2c]" /></span>
          <span className="min-w-0 flex-1"><b className="block truncate text-[12.5px]">{t}</b>
            <i className="block truncate text-[11px] not-italic opacity-50">{s}</i></span>
          <span className="font-mono text-[8px] opacity-30">{w}</span>
        </div>))}
    </button>
  );
}`,
`@Composable
fun NotificationStack() {
    var open by remember { mutableStateOf(false) }
    val items = listOf("Jon · Glyph Chat" to "Flip the phone to answer", "Order shipped" to "Arrives tomorrow", "Reminder" to "Ship the glyph pack")
    val h by animateDpAsState(if (open) 184.dp else 78.dp, spring(0.6f, Spring.StiffnessLow))
    Box(Modifier.width(262.dp).height(h).clickable { open = !open }) {
        items.forEachIndexed { n, (t, s) ->
            val y by animateDpAsState(if (open) (n * 64).dp else (n * 10).dp, spring(0.6f, Spring.StiffnessLow))
            val sc by animateFloatAsState(if (open) 1f else 1f - n * 0.055f, spring(0.6f, Spring.StiffnessLow))
            Row(Modifier.zIndex((3 - n).toFloat()).offset(y = y).scale(sc).fillMaxWidth().height(56.dp)
                .clip(RoundedCornerShape(20.dp)).background(Color(0xFF101010)).padding(12.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.Notifications, null, tint = Accent)
                Column(Modifier.padding(start = 12.dp)) { Text(t, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
                    Text(s, fontSize = 11.sp, color = Color.White.copy(0.5f)) }
            }
        }
    }
}`,
`struct NotificationStack: View {
    @State private var open = false
    let items = [("Jon · Glyph Chat", "Flip the phone to answer"), ("Order shipped", "Arrives tomorrow by 2 PM"), ("Reminder", "Ship the glyph pack")]
    var body: some View {
        ZStack(alignment: .top) {
            ForEach(items.indices.reversed(), id: \\.self) { n in
                HStack(spacing: 12) {
                    Image(systemName: "bell").foregroundStyle(.red).frame(width: 36, height: 36)
                        .background(.red.opacity(0.15), in: RoundedRectangle(cornerRadius: 12))
                    VStack(alignment: .leading) { Text(items[n].0).font(.system(size: 12.5, weight: .semibold))
                        Text(items[n].1).font(.system(size: 11)).opacity(0.5) }
                    Spacer()
                }
                .padding(.horizontal, 12).frame(height: 56)
                .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 20))
                .scaleEffect(open ? 1 : 1 - CGFloat(n) * 0.055, anchor: .top)
                .offset(y: open ? CGFloat(n) * 64 : CGFloat(n) * 10)
                .opacity(open ? 1 : 1 - Double(n) * 0.2)
            }
        }
        .frame(width: 262, height: open ? 184 : 78, alignment: .top)
        .animation(.spring(duration: 0.6, bounce: 0.3), value: open)
        .onTapGesture { open.toggle() }
        .sensoryFeedback(.impact(weight: .light), trigger: open)
    }
}`),
];
