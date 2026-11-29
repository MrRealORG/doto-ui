export interface CCode {
  id: string;
  title: string;
  desc: string;
  h: string;
  web: string;
  android: string;
  ios: string;
}

const G = `/* liquid-glass.css — the shared surface */
.glass{position:relative;border-radius:24px;isolation:isolate;
  background:linear-gradient(180deg,#fff1a,#fff09);
  backdrop-filter:blur(16px) saturate(1.7);
  box-shadow:0 1px 0 #fff2,0 18px 40px -26px #000c;}
.glass::before{content:'';position:absolute;inset:0;border-radius:inherit;z-index:-1;
  background:radial-gradient(120% 70% at 50% -18%,#fff4,transparent 62%);}
.glass::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  box-shadow:inset 0 0 0 .5px #fff2,inset 0 1px 0 #fff3,inset 0 -1px 0 #fff1;}`;

const SW = (name: string, body: string) => `@Composable
fun ${name}() {
${body}
}`;
const IOS = (name: string, body: string) => `struct ${name}: View {
${body}
}`;

const BASE: CCode[] = [
  {
    id: 'switch', title: 'Liquid Switch', desc: 'Glass track · morphing thumb · LED glow', h: 'h-48',
    web: `${G}

export function LiquidSwitch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)}
      className="glass relative h-[34px] w-[58px] rounded-full transition-shadow duration-500"
      style={{ boxShadow: on ? '0 0 0 .5px #ff1f2c55, 0 6px 22px -8px #ff1f2c' : undefined }}>
      <span className="absolute inset-[3px] rounded-full transition-colors duration-400"
        style={{ background: on ? '#ff1f2c' : '#ffffff24' }} />
      <span className="absolute top-1/2 grid size-[28px] -translate-y-1/2 place-items-center
        rounded-full bg-[#fafafa] shadow-md transition-[left] duration-[450ms]"
        style={{ left: on ? 27 : 3, transitionTimingFunction: 'cubic-bezier(.34,1.5,.55,1)' }}>
        <span className="block rounded-full transition-all duration-400"
          style={{ width: on ? 10 : 5, height: on ? 10 : 5, background: on ? '#0a0a0a' : '#0008' }} />
      </span>
    </button>
  );
}`,
    android: SW('LiquidSwitch', `    var on by remember { mutableStateOf(true) }
    val x by animateDpAsState(if (on) 27.dp else 3.dp, spring(0.55f, Spring.StiffnessMediumLow))
    Box(Modifier.width(58.dp).height(34.dp).clip(CircleShape)
        .background(if (on) Accent else fg.copy(0.14f))
        .clickable { on = !on }) {
        Box(Modifier.offset(x = x, y = 3.dp).size(28.dp).clip(CircleShape)
            .background(Color(0xFFFAFAFA)).shadow(4.dp, CircleShape), contentAlignment = Alignment.Center) {
            Box(Modifier.size(if (on) 10.dp else 5.dp).clip(CircleShape)
                .background(if (on) Color.Black else fg.copy(0.5f)))
        }
    }`),
    ios: IOS('LiquidSwitch', `    @State private var on = true
    var body: some View {
        ZStack(alignment: on ? .trailing : .leading) {
            Capsule().fill(on ? .red : .primary.opacity(0.14))
            Circle().fill(.white).frame(width: 28)
                .shadow(color: .black.opacity(0.3), radius: 4, y: 2)
                .overlay(Circle().frame(width: on ? 10 : 5)
                    .foregroundStyle(on ? .black : .primary.opacity(0.5)))
                .padding(3)
        }
        .frame(width: 58, height: 34)
        .animation(.spring(duration: 0.45, bounce: 0.35), value: on)
        .onTapGesture { on.toggle() }
        .sensoryFeedback(.selectionTriggered, trigger: on)
    }`),
  },
  {
    id: 'segmented', title: 'Glass Segmented', desc: 'Morphing pill on a glass rail', h: 'h-44',
    web: `export function GlassSegmented() {
  const segs = ['Day', 'Week', 'Month'];
  const [i, setI] = useState(1);
  return (
    <div className="glass flex w-[236px] rounded-full p-[3px]">
      <div className="relative flex w-full">
        <span className="glass-pill absolute top-0 h-full rounded-full"
          style={{ width: \`\${100 / 3}%\`, transform: \`translateX(\${i * 100}%)\`,
            transition: 'transform .46s cubic-bezier(.34,1.36,.5,1)' }} />
        {segs.map((s, n) => (
          <button key={s} onClick={() => setI(n)}
            className={\`relative z-10 flex-1 rounded-full py-2 text-[12px] font-semibold
              transition-colors \${n === i ? 'text-black' : 'text-white/55'}\`}>{s}</button>
        ))}
      </div>
    </div>
  );
}`,
    android: SW('GlassSegmented', `    var i by remember { mutableIntStateOf(1) }
    val segs = listOf("Day", "Week", "Month")
    Box(Modifier.clip(CircleShape).background(fg.copy(0.06f)).padding(3.dp)) {
        val w by animateDpAsState(76.dp * i, spring(0.55f, Spring.StiffnessMediumLow))
        Box(Modifier.offset(x = 3.dp + w).size(76.dp, 34.dp)
            .clip(CircleShape).background(fg))
        Row { segs.forEachIndexed { n, s ->
            Text(s, Modifier.width(76.dp).padding(8.dp).clickable { i = n }.wrapContentHeight(Alignment.CenterVertically),
                textAlign = TextAlign.Center, fontSize = 12.sp, fontWeight = FontWeight.SemiBold,
                color = if (n == i) bg else fg.copy(0.55f))
        } }
    }`),
    ios: IOS('GlassSegmented', `    @State private var i = 1
    let segs = ["Day", "Week", "Month"]
    var body: some View {
        HStack(spacing: 0) {
            ForEach(segs.indices, id: \\.self) { n in
                Text(segs[n]).font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(n == i ? .black : .primary.opacity(0.55))
                    .frame(maxWidth: .infinity).padding(.vertical, 9)
                    .background { if n == i { Capsule().fill(.white) } }
                    .onTapGesture { withAnimation(.spring(duration: 0.46, bounce: 0.28)) { i = n } }
            }
        }
        .padding(3).background(.ultraThinMaterial, in: Capsule())
        .sensoryFeedback(.selectionTriggered, trigger: i)
    }`),
  },
  {
    id: 'slider', title: 'Haptic Slider', desc: 'Ticked rail · ring thumb · live readout', h: 'h-44',
    web: `export function HapticSlider() {
  const [v, setV] = useState(64);
  return (
    <div className="w-[228px]">
      <div className="mb-2.5 flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[.28em] opacity-45">Intensity</span>
        <span className="font-dot text-lg" style={{ color: ACC }}>{v}%</span>
      </div>
      <div className="relative h-9">
        <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between">
          {Array.from({ length: 21 }).map((_, i) => (
            <span key={i} className="w-px rounded-full transition-colors"
              style={{ height: i % 5 === 0 ? 9 : 5,
                background: (i / 20) * 100 <= v ? ACC : '#ffffff33' }} />
          ))}
        </div>
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#ff1f2c]"
          style={{ width: \`\${v}%\` }} />
        <div className="pointer-events-none absolute top-1/2 size-[22px] -translate-x-1/2 -translate-y-1/2
          rounded-full border-[3px] border-[#ff1f2c] bg-black"
          style={{ left: \`\${v}%\`, boxShadow: '0 0 0 5px #ff1f2c2e, 0 4px 14px -4px #ff1f2c' }} />
        <input type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)}
          className="absolute inset-0 w-full cursor-pointer opacity-0" />
      </div>
    </div>
  );
}`,
    android: SW('HapticSlider', `    var v by remember { mutableFloatStateOf(0.64f) }
    Column(Modifier.width(228.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("INTENSITY", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
            Text("\${(v * 100).toInt()}%", fontFamily = DotMatrix, color = Accent)
        }
        Box(Modifier.height(36.dp), contentAlignment = Alignment.Center) {
            Canvas(Modifier.fillMaxWidth().height(12.dp)) {
                repeat(21) { i ->
                    val on = i / 20f <= v
                    drawLine(if (on) Accent else fg.copy(0.2f),
                        Offset(size.width * i / 20f, if (i % 5 == 0) 0f else 2.dp.toPx()),
                        Offset(size.width * i / 20f, size.height - (if (i % 5 == 0) 0f else 2.dp.toPx())), 1.dp.toPx())
                }
            }
            Slider(value = v, onValueChange = { v = it }, modifier = Modifier.matchParentSize(),
                colors = SliderDefaults.colors(transparentThumbColor = Color.Transparent))
        }
    }`),
    ios: IOS('HapticSlider', `    @State private var v = 0.64
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("INTENSITY").font(.system(size: 10)).tracking(2.8).opacity(0.45)
                Spacer()
                Text("\\(Int(v * 100))%").font(.custom("DotGothic16", size: 18)).foregroundStyle(.red)
            }
            ZStack {
                HStack(spacing: 0) {
                    ForEach(0..<21) { i in
                        Rectangle().fill(Double(i) / 20 <= v ? .red : .primary.opacity(0.2))
                            .frame(width: 1, height: i % 5 == 0 ? 9 : 5)
                        if i < 20 { Spacer() }
                    }
                }
                Slider(value: $v).tint(.red).blendMode(.plusLighter)
            }
        }
        .frame(width: 228)
        .sensoryFeedback(.selection, trigger: v)
    }`),
  },
  {
    id: 'dial', title: 'Rotary Dial', desc: 'Drag-to-set knob with a 270° sweep', h: 'h-52',
    web: `export function RotaryDial() {
  const [v, setV] = useState(38);
  const box = useRef(null), drag = useRef(false);
  const set = (cx, cy) => {
    const r = box.current.getBoundingClientRect();
    const a = (Math.atan2(cy - r.top - r.height / 2, cx - r.left - r.width / 2) * 180) / Math.PI + 90;
    setV(Math.round(Math.max(0, Math.min(100, (((a + 360) % 360) / 270) * 100))));
  };
  const SWEEP = 270, C = 2 * Math.PI * 40;
  return (
    <div ref={box} className="relative size-[124px] select-none"
      onPointerDown={(e) => { drag.current = true; set(e.clientX, e.clientY); }}
      onPointerMove={(e) => drag.current && set(e.clientX, e.clientY)}
      onPointerUp={() => (drag.current = false)}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-[135deg] cursor-grab active:cursor-grabbing">
        <circle cx="50" cy="50" r="40" fill="none" strokeWidth="3" stroke="#ffffff24"
          strokeDasharray={\`\${(C * SWEEP) / 360} \${C}\`} strokeLinecap="round" />
        <circle cx="50" cy="50" r="40" fill="none" strokeWidth="3" stroke="#ff1f2c" strokeLinecap="round"
          strokeDasharray={\`\${(C * SWEEP * v) / 10000} \${C}\`} />
        {Array.from({ length: 28 }).map((_, i) => {
          const a = (-135 + (i / 27) * SWEEP) * Math.PI / 180, on = (i / 27) * 100 <= v;
          return <line key={i} x1={50 + Math.sin(a) * 30} y1={50 - Math.cos(a) * 30}
            x2={50 + Math.sin(a) * 26} y2={50 - Math.cos(a) * 26}
            stroke={on ? '#ff1f2c' : '#ffffff2e'} strokeWidth="1.4" strokeLinecap="round" />;
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center"><div className="font-dot text-[26px]">{v}</div>
        <div className="font-mono text-[10px] tracking-[.28em] opacity-40">DEGREES</div></div>
      </div>
    </div>
  );
}`,
    android: SW('RotaryDial', `    var v by remember { mutableFloatStateOf(0.38f) }
    Box(Modifier.size(124.dp).pointerInput(Unit) {
        detectDragGestures { change, _ ->
            val c = change.position
            val a = Math.toDegrees(atan2(c.y - size.height / 2f, c.x - size.width / 2f).toDouble()) + 90
            v = (((a + 360) % 360) / 270.0).toFloat().coerceIn(0f, 1f)
        }
    }) {
        Canvas(Modifier.fillMaxSize()) {
            rotate(-135f) {
                drawArc(fg.copy(0.14f), 0f, 270f, false, style = Stroke(3.dp.toPx(), StrokeCap.Round))
                drawArc(Accent, 0f, 270f * v, false, style = Stroke(3.dp.toPx(), StrokeCap.Round))
                repeat(28) { i ->
                    val on = i / 27f <= v
                    val a = Math.toRadians((-135 + i / 27f * 270).toDouble())
                }
            }
        }
        Column(Modifier.align(Alignment.Center), horizontalAlignment = Alignment.CenterHorizontally) {
            Text((v * 100).toInt().toString(), fontFamily = DotMatrix, fontSize = 26.sp)
            Text("DEGREES", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.4f))
        }
    }`),
    ios: IOS('RotaryDial', `    @State private var v = 0.38
    var body: some View {
        ZStack {
            Circle().trim(from: 0, to: 0.75)
                .stroke(.primary.opacity(0.14), style: StrokeStyle(lineWidth: 3, lineCap: .round))
                .rotationEffect(.degrees(135))
            Circle().trim(from: 0, to: 0.75 * v)
                .stroke(.red, style: StrokeStyle(lineWidth: 3, lineCap: .round))
                .rotationEffect(.degrees(135))
            VStack(spacing: 2) {
                Text("\\(Int(v * 100))").font(.custom("DotGothic16", size: 26))
                Text("DEGREES").font(.system(size: 10)).tracking(2.8).opacity(0.4)
            }
        }
        .frame(width: 124, height: 124)
        .gesture(DragGesture().onChanged { g in
            let a = atan2(g.location.y - 62, g.location.x - 62) * 180 / .pi + 90
            v = ((a + 360).truncatingRemainder(dividingBy: 360) / 270).clamped(0...1)
        })
    }`),
  },
  {
    id: 'joystick', title: 'Analog Joystick', desc: 'Pointer-captured stick with live axis', h: 'h-48',
    web: `export function Joystick() {
  const box = useRef(null), knob = useRef(null), on = useRef(false);
  const [xy, setXy] = useState({ x: 0, y: 0 });
  const move = (cx, cy) => {
    const r = box.current.getBoundingClientRect(), half = r.width / 2;
    let dx = (cx - r.left - half) / half, dy = (cy - r.top - half) / half;
    const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    knob.current.style.transform = \`translate(\${dx * 26}px, \${dy * 26}px)\`;
    setXy({ x: Math.round(dx * 100), y: Math.round(-dy * 100) });
  };
  return (
    <div className="flex items-center gap-5">
      <div ref={box} className="glass relative grid size-[116px] place-items-center rounded-full"
        onPointerDown={(e) => { on.current = true; e.target.setPointerCapture(e.pointerId); move(e.clientX, e.clientY); }}
        onPointerMove={(e) => on.current && move(e.clientX, e.clientY)}
        onPointerUp={() => { on.current = false; knob.current.style.transform = ''; setXy({ x: 0, y: 0 }); }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} className="absolute size-[3px] rounded-full bg-white/38"
            style={{ transform: \`rotate(\${i * 15}deg) translateY(-46px)\` }} />
        ))}
        <div ref={knob} className="grid size-[46px] place-items-center rounded-full transition-transform"
          style={{ background: 'radial-gradient(circle at 32% 28%, #fff5, transparent 55%), #ff1f2c',
            boxShadow: '0 6px 22px -6px #ff1f2c, inset 0 1px 0 #fff8',
            transitionTimingFunction: on.current ? 'linear' : 'cubic-bezier(.34,1.5,.55,1)' }}>
          <Grip size={17} className="text-black" />
        </div>
      </div>
      <div className="font-mono text-[10px]">
        <div className="opacity-45">AXIS</div>
        <div style={{ color: ACC }}>X {xy.x}</div><div className="opacity-70">Y {xy.y}</div>
      </div>
    </div>
  );
}`,
    android: SW('Joystick', `    var offset by remember { mutableStateOf(Offset.Zero) }
    Box(Modifier.size(116.dp).clip(CircleShape).background(fg.copy(0.06f))
        .pointerInput(Unit) {
            detectDragGestures(onDragEnd = { offset = Offset.Zero }) { change, amt ->
                offset = (offset + amt).coerceIn(-26.dp.toPx()..26.dp.toPx())
            }
        }, contentAlignment = Alignment.Center) {
        Icon(Icons.Filled.Gamepad, null, Modifier.size(46.dp).offset(offset.x.dp, offset.y.dp)
            .clip(CircleShape).background(Accent).padding(12.dp), tint = Color.Black)
    }`),
    ios: IOS('Joystick', `    @State private var drag: CGSize = .zero
    @GestureState private var press = false
    var body: some View {
        HStack(spacing: 20) {
            ZStack {
                Circle().fill(.primary.opacity(0.06)).frame(width: 116)
                ForEach(0..<24) { i in
                    Circle().fill(.primary.opacity(0.38)).frame(width: 3)
                        .offset(y: -46).rotationEffect(.degrees(Double(i) * 15))
                }
                Circle().frame(width: 46)
                    .foregroundStyle(.red.shadow(.red.radius(14)))
                    .overlay(Grip().font(.system(size: 17)).foregroundStyle(.black))
                    .offset(drag.clamped(to: -26...26))
            }
            .gesture(DragGesture().onEnded { _ in withAnimation(.spring(duration: 0.4, bounce: 0.4)) { drag = .zero } }
                .onChanged { drag = $0.translation })
            VStack(alignment: .leading, spacing: 2) {
                Text("AXIS").font(.caption2).tracking(2).opacity(0.45)
                Text("X \\(Int(drag.width))").font(.caption.monospaced()).foregroundStyle(.red)
                Text("Y \\(Int(-drag.height))").font(.caption.monospaced()).opacity(0.7)
            }
        }
    }`),
  },
  {
    id: 'chip', title: 'Glass Chips', desc: 'Multi-select pills with check morph', h: 'h-44',
    web: `const TAGS = ['Glyph', 'OLED', 'Dark Mode', 'Haptics'];
export function GlassChips() {
  const [on, setOn] = useState(['Glyph']);
  return (
    <div className="flex max-w-[248px] flex-wrap justify-center gap-2">
      {TAGS.map((t) => {
        const a = on.includes(t);
        return (
          <button key={t} onClick={() => setOn((s) => a ? s.filter((x) => x !== t) : [...s, t])}
            className="glass flex items-center gap-1.5 rounded-full px-3.5 py-1.5
              font-mono text-[10px] uppercase tracking-[.16em] transition-all
              active:scale-95"
            style={a ? { background: '#ff1f2c24', color: ACC, boxShadow: 'inset 0 0 0 .5px #ff1f2c66' }
                      : { opacity: .55 }}>
            {a && <Check size={11} strokeWidth={3} />} {t}
          </button>
        );
      })}
    </div>
  );
}`,
    android: SW('GlassChips', `    val tags = listOf("Glyph", "OLED", "Dark Mode", "Haptics")
    var on by remember { mutableStateOf(setOf("Glyph")) }
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        tags.forEach { t ->
            val a = t in on
            FilterChip(selected = a, onClick = { on = if (a) on - t else on + t },
                label = { Row { if (a) Icon(Icons.Filled.Check, null, Modifier.size(11.dp)); Text(t) } },
                shape = CircleShape, colors = FilterChipDefaults.filterChipColors(
                    containerColor = fg.copy(0.06f),
                    selectedContainerColor = Accent.copy(0.14f), selectedLabelColor = Accent))
        }
    }`),
    ios: IOS('GlassChips', `    let tags = ["Glyph", "OLED", "Dark Mode", "Haptics"]
    @State private var on: Set<String> = ["Glyph"]
    var body: some View {
        FlowLayout(spacing: 8) {
            ForEach(tags, id: \\.self) { t in
                let a = on.contains(t)
                HStack(spacing: 5) {
                    if a { Image(systemName: "checkmark").font(.system(size: 9, weight: .bold)) }
                    Text(t).font(.system(size: 10)).tracking(1.6).textCase(.uppercase)
                }
                .foregroundStyle(a ? .red : .primary.opacity(0.55))
                .padding(.horizontal, 14).padding(.vertical, 7)
                .background(.ultraThinMaterial, in: Capsule())
                .overlay(Capsule().stroke(a ? .red.opacity(0.4) : .clear))
                .onTapGesture { withAnimation(.spring(duration: 0.35)) { a ? on.remove(t) : on.insert(t) } }
            }
        }
    }`),
  },
  {
    id: 'stepper', title: 'Value Stepper', desc: 'Rolling number column · glass rail', h: 'h-44',
    web: `export function ValueStepper() {
  const [v, setV] = useState(2);
  return (
    <div className="glass flex items-center gap-1 rounded-full p-[4px]">
      <button onClick={() => setV(Math.max(0, v - 1))} disabled={!v}
        className="grid size-9 place-items-center rounded-full transition-colors
          hover:bg-white/10 disabled:opacity-25 active:scale-90"><Minus size={15} /></button>
      <div className="relative h-9 w-[52px] overflow-hidden">
        {[v - 1, v, v + 1].map((n, i) => (
          <span key={n} className="absolute inset-0 grid place-items-center font-dot text-[19px]
            tabular-nums transition-transform duration-[450ms]"
            style={{ transform: \`translateY(\${(i - 1) * 100}%)\`, opacity: i === 1 ? 1 : 0,
              transitionTimingFunction: 'cubic-bezier(.34,1.36,.5,1)' }}>{n}</span>
        ))}
      </div>
      <button onClick={() => setV(Math.min(9, v + 1))} disabled={v === 9}
        className="grid size-9 place-items-center rounded-full bg-[#ff1f2c] text-black
          disabled:opacity-25 active:scale-90 transition-transform"><Plus size={15} strokeWidth={2.6} /></button>
    </div>
  );
}`,
    android: SW('ValueStepper', `    var v by remember { mutableIntStateOf(2) }
    Row(Modifier.clip(CircleShape).background(fg.copy(0.06f)).padding(4.dp),
        verticalAlignment = Alignment.CenterVertically) {
        IconButton(onClick = { v-- }, enabled = v > 0, modifier = Modifier.size(36.dp)) {
            Icon(Icons.Filled.Remove, null, Modifier.size(15.dp)) }
        AnimatedContent(v, transitionSpec = { slideInVertically { it } togetherWith
            slideOutVertically { -it } }) { n ->
            Text(n.toString(), Modifier.width(52.dp), textAlign = TextAlign.Center, fontFamily = DotMatrix) }
        IconButton(onClick = { v++ }, enabled = v < 9,
            modifier = Modifier.size(36.dp).clip(CircleShape).background(Accent)) {
            Icon(Icons.Filled.Add, null, Modifier.size(15.dp), tint = Color.Black) }
    }`),
    ios: IOS('ValueStepper', `    @State private var v = 2
    var body: some View {
        HStack(spacing: 4) {
            Button { v = max(0, v - 1) } label: { Image(systemName: "minus") }
                .frame(width: 36, height: 36).opacity(v == 0 ? 0.25 : 1)
            Text("\\(v)").font(.custom("DotGothic16", size: 19)).frame(width: 52)
                .contentTransition(.numericText())
            Button { v = min(9, v + 1) } label: {
                Image(systemName: "plus").foregroundStyle(.black).bold() }
                .frame(width: 36, height: 36).background(.red, in: Circle())
                .opacity(v == 9 ? 0.25 : 1)
        }
        .padding(4).background(.ultraThinMaterial, in: Capsule())
        .buttonStyle(.plain).animation(.spring(duration: 0.45, bounce: 0.3), value: v)
        .sensoryFeedback(.selectionTriggered, trigger: v)
    }`),
  },
  {
    id: 'rating', title: 'Liquid Rating', desc: 'Bulb dots with cascading pop', h: 'h-44',
    web: `export function LiquidRating() {
  const [v, setV] = useState(4);
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} onClick={() => setV(n)}
            className="grid size-8 place-items-center rounded-full transition-transform active:scale-75">
            <span className="block rounded-full transition-all duration-300"
              style={{ width: n <= v ? 15 : 11, height: n <= v ? 15 : 11,
                background: n <= v ? ACC : 'transparent',
                boxShadow: n <= v ? '0 0 14px #ff1f2caa, inset 0 0 0 .5px #fff5'
                                   : 'inset 0 0 0 1.5px #ffffff38',
                transitionDelay: \`\${n <= v ? n * 35 : 0}ms\` }} />
          </button>
        ))}
      </div>
      <span className="font-dot text-base">{v}.0</span>
    </div>
  );
}`,
    android: SW('LiquidRating', `    var v by remember { mutableIntStateOf(4) }
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        repeat(5) { n ->
            val on = n < v
            val s by animateFloatAsState(if (on) 15f else 11f, spring(0.5f, Spring.StiffnessHigh))
            Box(Modifier.size(32.dp).clip(CircleShape).clickable { v = n + 1 }, contentAlignment = Alignment.Center) {
                Box(Modifier.size(s.dp).clip(CircleShape)
                    .background(if (on) Accent else Color.Transparent)
                    .border(1.5.dp, fg.copy(if (on) 0f else 0.22f), CircleShape)
                    .shadow(if (on) 12.dp else 0.dp, CircleShape, ambientColor = Accent))
            }
        }
        Text("$v.0", fontFamily = DotMatrix)
    }`),
    ios: IOS('LiquidRating', `    @State private var v = 4
    var body: some View {
        HStack(spacing: 12) {
            HStack(spacing: 8) {
                ForEach(1...5, id: \\.self) { n in
                    Circle()
                        .frame(width: n <= v ? 15 : 11)
                        .foregroundStyle(n <= v ? .red : .clear)
                        .overlay(Circle().strokeBorder(.primary.opacity(n <= v ? 0 : 0.22), lineWidth: 1.5))
                        .shadow(color: n <= v ? .red.opacity(0.65) : .clear, radius: 7)
                        .frame(width: 32, height: 32).contentShape(Rectangle())
                        .onTapGesture { withAnimation(.spring(duration: 0.4, bounce: 0.45)) { v = n } }
                }
            }
            Text("\\(v).0").font(.custom("DotGothic16", size: 16))
        }
        .sensoryFeedback(.selectionTriggered, trigger: v)
    }`),
  },
  {
    id: 'volume', title: 'Volume Rail', desc: 'Adaptive icon · glass capsule track', h: 'h-44',
    web: `export function VolumeRail() {
  const [v, setV] = useState(55);
  const Icon = v === 0 ? VolumeX : v < 50 ? Volume1 : Volume2;
  return (
    <div className="glass flex w-[240px] items-center gap-3 rounded-full px-3.5 py-2.5">
      <button onClick={() => setV(v === 0 ? 55 : 0)} className="shrink-0 transition-transform active:scale-90">
        <Icon size={18} className={v === 0 ? 'opacity-35' : ''} />
      </button>
      <div className="relative h-6 flex-1">
        <div className="absolute top-1/2 h-[3px] w-full -translate-y-1/2 rounded-full bg-white/24" />
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#ff1f2c]"
          style={{ width: \`\${v}%\` }} />
        <div className="pointer-events-none absolute top-1/2 size-[17px] -translate-x-1/2 -translate-y-1/2
          rounded-full border-[3px] border-[#ff1f2c] bg-black" style={{ left: \`\${v}%\` }} />
        <input type="range" value={v} onChange={(e) => setV(+e.target.value)}
          className="absolute inset-0 w-full cursor-pointer opacity-0" />
      </div>
      <span className="w-7 text-right font-mono text-[11px] opacity-55">{v}</span>
    </div>
  );
}`,
    android: SW('VolumeRail', `    var v by remember { mutableFloatStateOf(0.55f) }
    Row(Modifier.clip(CircleShape).background(fg.copy(0.06f)).padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically) {
        IconButton(onClick = { v = if (v == 0f) 0.55f else 0f }) {
            Icon(if (v == 0f) Icons.AutoMirrored.Filled.VolumeOff
                 else Icons.AutoMirrored.Filled.VolumeUp, null,
                 tint = fg.copy(if (v == 0f) 0.35f else 1f)) }
        Box(Modifier.weight(1f).height(24.dp), contentAlignment = Alignment.Center) {
            Box(Modifier.fillMaxWidth().height(3.dp).clip(CircleShape).background(fg.copy(0.24f)))
            Box(Modifier.fillMaxWidth(v).height(3.dp).clip(CircleShape).background(Accent))
            Slider(value = v, onValueChange = { v = it }, modifier = Modifier.matchParentSize(),
                colors = SliderDefaults.colors(transparentThumbColor = Color.Transparent))
        }
        Text("\${(v * 100).toInt()}", Modifier.width(28.dp), textAlign = TextAlign.End,
            fontSize = 11.sp, fontFamily = FontFamily.Monospace, color = fg.copy(0.55f))
    }`),
    ios: IOS('VolumeRail', `    @State private var v = 0.55
    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: v == 0 ? "speaker.slash.fill"
                    : v < 0.5 ? "speaker.wave.1.fill" : "speaker.wave.3.fill")
                .opacity(v == 0 ? 0.35 : 1)
                .contentTransition(.symbolEffect(.replace))
            Slider(value: $v).tint(.red)
            Text("\\(Int(v * 100))").font(.caption.monospaced()).opacity(0.55).frame(width: 28)
        }
        .padding(.horizontal, 14).padding(.vertical, 10)
        .background(.ultraThinMaterial, in: Capsule())
        .sensoryFeedback(.selection, trigger: v)
    }`),
  },
  {
    id: 'search', title: 'Glass Search', desc: 'Focus ring + clear affordance', h: 'h-40',
    web: `export function GlassSearch() {
  const [q, setQ] = useState('');
  return (
    <div className="glass flex w-[252px] items-center gap-2.5 rounded-full px-4 py-2.5
      transition-shadow duration-400 focus-within:shadow-[0_0_0_.5px_#ff1f2c,0_10px_30px_-14px_#ff1f2c]">
      <Search size={15} className="shrink-0 opacity-45" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search glyphs"
        className="w-full bg-transparent text-[13px] outline-none placeholder:opacity-35" />
      {q ? <button onClick={() => setQ('')} className="grid size-4 place-items-center
        rounded-full text-[9px] opacity-60 hover:opacity-100">✕</button>
        : <kbd className="rounded-md border border-white/30 px-1.5 py-0.5 font-mono text-[9px] opacity-45">⌘K</kbd>}
    </div>
  );
}`,
    android: SW('GlassSearch', `    var q by remember { mutableStateOf("") }
    OutlinedTextField(value = q, onValueChange = { q = it }, placeholder = {
        Text("Search glyphs", color = fg.copy(0.35f), fontSize = 13.sp) },
        leadingIcon = { Icon(Icons.Filled.Search, null, Modifier.size(15.dp), tint = fg.copy(0.45f)) },
        shape = CircleShape, singleLine = true, modifier = Modifier.width(252.dp),
        colors = OutlinedTextFieldDefaults.colors(
            focusedContainerColor = fg.copy(0.06f), unfocusedContainerColor = fg.copy(0.06f),
            focusedBorderColor = Accent, unfocusedBorderColor = Color.Transparent,
            cursorColor = Accent))`),
    ios: IOS('GlassSearch', `    @State private var q = ""
    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass").font(.system(size: 13)).opacity(0.45)
            TextField("Search glyphs", text: $q).font(.system(size: 13))
            if q.isEmpty {
                Text("⌘K").font(.caption2.monospaced()).padding(.horizontal, 6).padding(.vertical, 2)
                    .overlay(RoundedRectangle(cornerRadius: 4).stroke(.primary.opacity(0.3)))
            } else {
                Button { q = "" } label: { Image(systemName: "xmark.circle.fill").font(.system(size: 13)) }
            }
        }
        .padding(.horizontal, 16).padding(.vertical, 10)
        .background(.ultraThinMaterial, in: Capsule())
        .overlay(Capsule().stroke(.red.opacity(focused ? 1 : 0), lineWidth: 0.5))
    }`),
  },
  {
    id: 'otp', title: 'Dot OTP', desc: 'Auto-advancing glyph pin cells', h: 'h-44',
    web: `export function DotOtp() {
  const [pin, setPin] = useState('');
  const refs = [useRef(null), useRef(null), useRef(null), useRef(null)];
  return (
    <div className="flex gap-2.5">
      {[0, 1, 2, 3].map((i) => {
        const filled = !!pin[i];
        const focused = Math.min(pin.length, 3) === i;
        return (
          <div key={i} className="glass relative grid size-[50px] place-items-center overflow-hidden"
            style={{ borderRadius: 16, boxShadow: focused ? '0 0 0 .5px #ff1f2c, 0 8px 24px -14px #ff1f2c' : undefined }}>
            <span className="block rounded-full transition-all duration-300"
              style={{ width: filled ? 13 : 6, height: filled ? 13 : 6,
                background: filled ? ACC : '#ffffff40' }} />
            <input ref={refs[i]} inputMode="numeric" maxLength={1} value={pin[i] ?? ''}
              onChange={(e) => { const d = e.target.value.replace(/\\D/g, '');
                setPin((p) => (p.slice(0, i) + d + p.slice(i + 1)).slice(0, 4));
                if (d && i < 3) refs[i + 1].current?.focus(); }}
              className="absolute inset-0 cursor-pointer opacity-0" />
          </div>
        );
      })}
    </div>
  );
}`,
    android: SW('DotOtp', `    var pin by remember { mutableStateOf("") }
    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        repeat(4) { i ->
            val filled = i < pin.length
            val focused = i == pin.length.coerceAtMost(3)
            Box(Modifier.size(50.dp).clip(RoundedCornerShape(16.dp)).background(fg.copy(0.06f))
                .border(if (focused) 1.dp else 0.5.dp,
                    if (focused) Accent else fg.copy(0.15f), RoundedCornerShape(16.dp)),
                contentAlignment = Alignment.Center) {
                Box(Modifier.size((if (filled) 13 else 6).dp).clip(CircleShape)
                    .background(if (filled) Accent else fg.copy(0.25f)))
            }
        }
    }`),
    ios: IOS('DotOtp', `    @FocusState private var focus: Bool
    @State private var pin = ""
    var body: some View {
        HStack(spacing: 10) {
            ForEach(0..<4) { i in
                let filled = pin.count > i
                ZStack {
                    RoundedRectangle(cornerRadius: 16).fill(.ultraThinMaterial)
                        .overlay(RoundedRectangle(cornerRadius: 16)
                            .stroke(i == pin.count ? .red : .primary.opacity(0.15)))
                    Circle().frame(width: filled ? 13 : 6)
                        .foregroundStyle(filled ? .red : .primary.opacity(0.25))
                        .animation(.spring(duration: 0.35, bounce: 0.4), value: filled)
                }.frame(width: 50, height: 50)
            }
        }
        .background(TextField("", text: $pin).keyboardType(.numberPad).focused($focus).opacity(0.01))
        .onTapGesture { focus = true }
    }`),
  },
  {
    id: 'composer', title: 'Prompt Composer', desc: 'Auto-grow textarea · attach rail · send', h: 'h-52',
    web: `export function PromptComposer({ onSend }) {
  const [v, setV] = useState('');
  return (
    <div className="glass w-[264px] rounded-[22px] p-3">
      <textarea rows={2} value={v} onChange={(e) => setV(e.target.value)}
        placeholder="Describe a glyph pattern…"
        className="w-full resize-none bg-transparent text-[13px] leading-relaxed outline-none placeholder:opacity-35" />
      <div className="flex items-center justify-between pt-1.5">
        <div className="flex gap-1">
          {[Mic, Camera, Sparkles].map((I, i) => (
            <button key={i} className="grid size-7 place-items-center rounded-full opacity-45 hover:opacity-100">
              <I size={13} /></button>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[9px] opacity-35">{v.length}/140</span>
          <button onClick={() => { onSend(v); setV(''); }} disabled={!v}
            className="grid size-8 place-items-center rounded-full bg-[#ff1f2c] text-black
              disabled:opacity-25 active:scale-90 transition-transform"><Send size={13} /></button>
        </div>
      </div>
    </div>
  );
}`,
    android: SW('PromptComposer', `    var v by remember { mutableStateOf("") }
    Column(Modifier.width(264.dp).clip(RoundedCornerShape(22.dp))
        .background(fg.copy(0.06f)).padding(12.dp)) {
        BasicTextField(value = v, onValueChange = { if (it.length <= 140) v = it },
            modifier = Modifier.fillMaxWidth().height(48.dp),
            textStyle = LocalTextStyle.current.copy(fontSize = 13.sp),
            decorationBox = { inner -> if (v.isEmpty()) Text("Describe a glyph pattern…",
                fontSize = 13.sp, color = fg.copy(0.35f)) else inner() })
        Row(Modifier.fillMaxWidth().padding(top = 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Row { listOf(Icons.Filled.Mic, Icons.Filled.Camera, Icons.Filled.AutoAwesome).forEach {
                Icon(it, null, Modifier.size(28.dp).padding(7.dp), tint = fg.copy(0.45f)) } }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("\${v.length}/140", fontSize = 9.sp, color = fg.copy(0.35f))
                Spacer(Modifier.width(10.dp))
                Box(Modifier.size(32.dp).clip(CircleShape).background(Accent), contentAlignment = Alignment.Center) {
                    Icon(Icons.AutoMirrored.Filled.Send, null, Modifier.size(13.dp), tint = Color.Black) }
            }
        }
    }`),
    ios: IOS('PromptComposer', `    @State private var v = ""
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            TextField("Describe a glyph pattern…", text: $v, axis: .vertical)
                .lineLimit(2...4).font(.system(size: 13))
            HStack {
                HStack(spacing: 4) {
                    ForEach(["mic", "camera", "sparkles"], id: \\.self) {
                        Image(systemName: $0).font(.system(size: 12)).frame(width: 28, height: 28).opacity(0.45)
                    }
                }
                Spacer()
                Text("\\(v.count)/140").font(.caption2.monospaced()).opacity(0.35)
                Button { v = "" } label: { Image(systemName: "arrow.up").font(.system(size: 12, weight: .bold)) }
                    .foregroundStyle(.black).frame(width: 32, height: 32).background(.red, in: Circle())
                    .opacity(v.isEmpty ? 0.25 : 1)
            }
        }
        .padding(12).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 22))
    }`),
  },
  {
    id: 'input', title: 'Floating Field', desc: 'Label lifts · underline sweeps in', h: 'h-44',
    web: `export function FloatingField() {
  const [v, setV] = useState('');
  const float = v.length > 0;
  return (
    <div className="relative w-[248px]">
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder=" "
        className="peer w-full bg-transparent pb-2.5 pt-5 text-[14px] outline-none" />
      <span className="pointer-events-none absolute left-0 transition-all duration-300"
        style={{ top: float ? -12 : 19, fontSize: float ? 10 : 14,
          letterSpacing: float ? '.24em' : 0, color: float ? ACC : '#ffffff66' }}>
        {float ? 'DISPLAY NAME' : 'Display name'}
      </span>
      <span className="absolute bottom-0 h-px w-full bg-white/26" />
      <span className="absolute bottom-0 h-px w-full origin-left bg-[#ff1f2c] transition-transform
        duration-500" style={{ transform: \`scaleX(\${float ? 1 : 0})\` }} />
    </div>
  );
}`,
    android: SW('FloatingField', `    var v by remember { mutableStateOf("") }
    Column {
        BasicTextField(value = v, onValueChange = { v = it }, singleLine = true,
            modifier = Modifier.width(248.dp).padding(top = 20.dp),
            textStyle = LocalTextStyle.current.copy(fontSize = 14.sp),
            decorationBox = { inner -> Box { if (v.isEmpty()) Text("Display name",
                fontSize = 14.sp, color = fg.copy(0.4f)); inner() } })
        Box(Modifier.width(248.dp).height(1.dp).background(fg.copy(0.26f)))
        Box(Modifier.width(248.dp).height(1.dp)
            .animateContentSize().background(if (v.isEmpty()) Color.Transparent else Accent))
    }`),
    ios: IOS('FloatingField', `    @FocusState private var focus: Bool
    @State private var v = ""
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(v.isEmpty ? "Display name" : "DISPLAY NAME")
                .font(.system(size: v.isEmpty ? 14 : 10))
                .tracking(v.isEmpty ? 0 : 2.4)
                .foregroundStyle(v.isEmpty ? .primary.opacity(0.4) : .red)
                .offset(y: v.isEmpty ? 0 : -14)
            TextField("", text: $v).focused($focus).font(.system(size: 14))
            Rectangle().fill(.red).frame(height: 1)
                .scaleEffect(x: v.isEmpty && !focus ? 0 : 1, anchor: .leading)
                .animation(.easeOut(duration: 0.4), value: v.isEmpty)
            Rectangle().fill(.primary.opacity(0.26)).frame(height: 1)
        }
        .frame(width: 248)
    }`),
  },
  {
    id: 'keypad', title: 'Passcode Keypad', desc: 'iOS passcode grid with dot fill', h: 'h-56',
    web: `const KEYS = ['1','2','3','4','5','6','7','8','9','','0','del'];
export function PasscodePad() {
  const [pin, setPin] = useState('');
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="rounded-full transition-all duration-300"
            style={{ width: i < pin.length ? 10 : 7, height: i < pin.length ? 10 : 7,
              background: i < pin.length ? ACC : '#ffffff38' }} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {KEYS.map((k, i) => (
          <button key={i} disabled={!k}
            onClick={() => setPin((p) => k === 'del' ? p.slice(0, -1) : p.length < 5 ? p + k : p)}
            className="glass grid size-[42px] place-items-center rounded-[14px] text-[15px]
              font-medium transition-all active:bg-white/15 disabled:opacity-0">
            {k === 'del' ? <Delete size={15} /> : k}
          </button>
        ))}
      </div>
    </div>
  );
}`,
    android: SW('PasscodePad', `    var pin by remember { mutableStateOf("") }
    val keys = listOf("1","2","3","4","5","6","7","8","9","","0","del")
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            repeat(5) { i -> Box(Modifier.size(if (i < pin.length) 10.dp else 7.dp).clip(CircleShape)
                .background(if (i < pin.length) Accent else fg.copy(0.22f))) }
        }
        androidx.compose.foundation.layout.arrangement.Arrangement
        LazyVerticalGrid(GridCells.Fixed(3), Modifier.padding(top = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)) {
            items(keys.size) { i ->
                val k = keys[i]
                Box(Modifier.size(42.dp).clip(RoundedCornerShape(14.dp)).background(fg.copy(0.06f))
                    .clickable(enabled = k.isNotEmpty()) {
                        pin = if (k == "del") pin.dropLast(1) else (pin + k).take(5) },
                    contentAlignment = Alignment.Center) {
                    if (k == "del") Icon(Icons.AutoMirrored.Filled.Backspace, null, Modifier.size(15.dp))
                    else Text(k, fontSize = 15.sp, fontWeight = FontWeight.Medium)
                }
            }
        }
    }`),
    ios: IOS('PasscodePad', `    @State private var pin = ""
    let keys = ["1","2","3","4","5","6","7","8","9","","0","delete.left"]
    var body: some View {
        VStack(spacing: 16) {
            HStack(spacing: 10) {
                ForEach(0..<5) { i in
                    Circle().frame(width: i < pin.count ? 10 : 7)
                        .foregroundStyle(i < pin.count ? .red : .primary.opacity(0.22))
                        .animation(.spring(duration: 0.3, bounce: 0.4), value: pin.count)
                }
            }
            LazyVGrid(columns: Array(repeating: GridItem(.fixed(42), spacing: 6), count: 3), spacing: 6) {
                ForEach(keys, id: \\.self) { k in
                    Group {
                        if k == "" { Color.clear }
                        else if k == "delete.left" { Image(systemName: k) }
                        else { Text(k).font(.system(size: 15, weight: .medium)) }
                    }
                    .frame(width: 42, height: 42).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14))
                    .contentShape(Rectangle()).onTapGesture {
                        pin = k == "delete.left" ? String(pin.dropLast()) : (pin + k).prefix(5).description
                    }
                }
            }
        }
        .sensoryFeedback(.selection, trigger: pin.count)
    }`),
  },
  {
    id: 'balance', title: 'Balance Card', desc: 'Self-drawing sparkline · glass lens', h: 'h-52',
    web: `export function BalanceCard() {
  const pts = [12, 18, 15, 24, 22, 31, 28, 39, 45, 41, 52, 60];
  const [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShow(true), 180); return () => clearTimeout(t); }, []);
  const max = 60;
  return (
    <div className="glass w-[262px] rounded-[26px] p-4">
      <div className="flex items-start justify-between">
        <div><div className="font-mono text-[10px] uppercase tracking-[.28em] opacity-45">Total balance</div>
          <div className="mt-1.5 font-dot text-[30px] leading-none">4,820<span className="text-base opacity-50">.00</span></div></div>
        <span className="grid size-9 place-items-center rounded-full bg-[#ff1f2c29] text-[#ff1f2c]">
          <ArrowUpRight size={15} /></span>
      </div>
      <svg viewBox="0 0 120 44" className="mt-3.5 w-full">
        <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff1f2c" stopOpacity=".28" /><stop offset="100%" stopColor="#ff1f2c" stopOpacity="0" />
        </linearGradient></defs>
        <polygon fill="url(#g)" opacity={show ? 1 : 0} style={{ transition: 'opacity .8s .3s' }}
          points={\`0,44 \${pts.map((p, i) => \`\${i * 10.9},\${44 - (p / max) * 40}\`).join(' ')} 120,44\`} />
        <polyline fill="none" stroke="#ff1f2c" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"
          points={pts.map((p, i) => \`\${i * 10.9},\${44 - (p / max) * 40}\`).join(' ')}
          style={{ strokeDasharray: 260, strokeDashoffset: show ? 0 : 260,
            transition: 'stroke-dashoffset 1.3s cubic-bezier(.65,.02,.23,1)' }} />
      </svg>
      <div className="mt-2 flex justify-between font-mono text-[10px]">
        <span className="opacity-35">LAST 12 WEEKS</span><span style={{ color: ACC }}>+24.8%</span></div>
    </div>
  );
}`,
    android: SW('BalanceCard', `    val pts = listOf(12, 18, 15, 24, 22, 31, 28, 39, 45, 41, 52, 60)
    var show by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { delay(180); show = true }
    val prog by animateFloatAsState(if (show) 1f else 0f, tween(1300, easing = FastOutSlowInEasing))
    Column(Modifier.width(262.dp).clip(RoundedCornerShape(26.dp))
        .background(fg.copy(0.06f)).padding(16.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Top) {
            Column { Text("TOTAL BALANCE", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
                Text("4,820.00", fontFamily = DotMatrix, fontSize = 30.sp) }
            Spacer(Modifier.weight(1f))
            Box(Modifier.size(36.dp).clip(CircleShape).background(Accent.copy(0.16f)), contentAlignment = Alignment.Center) {
                Icon(Icons.Filled.NorthEast, null, Modifier.size(15.dp), tint = Accent) }
        }
        Canvas(Modifier.fillMaxWidth().height(44.dp).padding(top = 14.dp)) {
            val step = size.width / (pts.size - 1)
            val path = Path().apply { pts.forEachIndexed { i, p ->
                if (i == 0) moveTo(0f, size.height - p / 60f * 40) else lineTo(i * step, size.height - p / 60f * 40) } }
            drawPath(path, Accent, style = Stroke(4f, cap = StrokeCap.Round, pathEffect =
                PathEffect.dashPathEffect(floatArrayOf(size.width * 2 * prog, size.width * 2))))
        }
    }`),
    ios: IOS('BalanceCard', `    let pts: [Double] = [12, 18, 15, 24, 22, 31, 28, 39, 45, 41, 52, 60]
    @State private var show = false
    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 5) {
                    Text("TOTAL BALANCE").font(.system(size: 10)).tracking(2.8).opacity(0.45)
                    Text("4,820.00").font(.custom("DotGothic16", size: 30))
                }
                Spacer()
                Image(systemName: "arrow.up.right").font(.system(size: 13)).foregroundStyle(.red)
                    .frame(width: 36, height: 36).background(.red.opacity(0.16), in: Circle())
            }
            Sparkline(points: pts, progress: show ? 1 : 0).frame(height: 44)
                .animation(.easeOut(duration: 1.3), value: show)
            HStack { Text("LAST 12 WEEKS").font(.caption2).opacity(0.35); Spacer()
                Text("+24.8%").font(.caption2).foregroundStyle(.red) }
        }
        .padding(16).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 26))
        .onAppear { show = true }
    }`),
  },
  {
    id: 'task', title: 'Task Card', desc: 'Drawn check · strike-through morph', h: 'h-44',
    web: `export function TaskCard() {
  const [done, setDone] = useState(false);
  return (
    <div className="glass w-[258px] rounded-[22px] p-3.5">
      <div className="flex items-start gap-3">
        <button onClick={() => setDone(!done)} className="grid size-[22px] shrink-0 place-items-center
          rounded-full transition-colors"
          style={{ background: done ? ACC : 'transparent',
            boxShadow: done ? 'none' : 'inset 0 0 0 1.5px #ffffff47' }}>
          <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="#0a0a0a"
            strokeWidth="2.6" strokeLinecap="round">
            <path d="M3 8.5 L6.5 12 L13 4" style={{ strokeDasharray: 16,
              strokeDashoffset: done ? 0 : 16, transition: 'stroke-dashoffset .38s cubic-bezier(.65,.02,.23,1)' }} />
          </svg>
        </button>
        <div className="flex-1">
          <div className={\`text-[13.5px] font-medium transition-all \${done ? 'opacity-40 line-through' : ''}\`}>
            Ship the glyph pack</div>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-[10px] tracking-[.28em] opacity-35">TODAY · 4:00 PM</span>
            <span className="rounded-full bg-[#ff1f2c24] px-1.5 py-0.5 font-mono text-[8px] text-[#ff1f2c]">P1</span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1.5">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-[#ff1f2c] transition-[width] duration-500"
            style={{ width: done ? '100%' : '62%' }} /></div>
        <span className="font-mono text-[9px] opacity-40">{done ? 100 : 62}%</span>
      </div>
    </div>
  );
}`,
    android: SW('TaskCard', `    var done by remember { mutableStateOf(false) }
    Column(Modifier.width(258.dp).clip(RoundedCornerShape(22.dp)).background(fg.copy(0.06f)).padding(14.dp)) {
        Row {
            Box(Modifier.size(22.dp).clip(CircleShape)
                .background(if (done) Accent else Color.Transparent)
                .border(1.5.dp, fg.copy(if (done) 0f else 0.28f), CircleShape)
                .clickable { done = !done }, contentAlignment = Alignment.Center) {
                if (done) Icon(Icons.Filled.Check, null, Modifier.size(12.dp), tint = Color.Black,
                    modifier = Modifier.graphicsLayer { scale = 1f }) }
            Spacer(Modifier.width(12.dp))
            Column {
                Text("Ship the glyph pack", fontSize = 13.sp, fontWeight = FontWeight.Medium,
                    textDecoration = if (done) TextDecoration.LineThrough else null,
                    color = fg.copy(if (done) 0.4f else 1f))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("TODAY · 4:00 PM", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.35f))
                    Spacer(Modifier.width(8.dp))
                    Text("P1", fontSize = 8.sp, color = Accent, modifier = Modifier
                        .background(Accent.copy(0.14f), CircleShape).padding(horizontal = 6.dp, vertical = 2.dp))
                }
            }
        }
    }`),
    ios: IOS('TaskCard', `    @State private var done = false
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top, spacing: 12) {
                ZStack {
                    Circle().fill(done ? .red : .clear)
                        .overlay(Circle().strokeBorder(.primary.opacity(0.28), lineWidth: 1.5))
                    Image(systemName: "checkmark")
                        .font(.system(size: 10, weight: .bold)).foregroundStyle(.black)
                        .opacity(done ? 1 : 0).scaleEffect(done ? 1 : 0.3)
                }.frame(width: 22, height: 22).onTapGesture { withAnimation(.spring(duration: 0.4)) { done.toggle() } }
                VStack(alignment: .leading, spacing: 4) {
                    Text("Ship the glyph pack").font(.system(size: 13.5, weight: .medium))
                        .strikethrough(done).opacity(done ? 0.4 : 1)
                    HStack(spacing: 8) {
                        Text("TODAY · 4:00 PM").font(.system(size: 10)).tracking(2.8).opacity(0.35)
                        Text("P1").font(.system(size: 8)).foregroundStyle(.red)
                            .padding(.horizontal, 6).padding(.vertical, 2)
                            .background(.red.opacity(0.14), in: Capsule())
                    }
                }
            }
            ProgressView(value: done ? 1 : 0.62).tint(.red)
        }
        .padding(14).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 22))
        .sensoryFeedback(.success, trigger: done)
    }`),
  },
  {
    id: 'weather-card', title: 'Glass Weather', desc: 'Rotating sun · 8-hour forecast dots', h: 'h-52',
    web: `export function GlassWeather() {
  const hours = [18, 19, 21, 24, 26, 27, 25, 22];
  return (
    <div className="glass w-[262px] rounded-[26px] p-4">
      <div className="flex items-start justify-between">
        <div><div className="font-mono text-[10px] tracking-[.28em] opacity-45">LONDON</div>
          <div className="mt-1 font-dot text-[40px] leading-none">24°</div></div>
        <div className="relative mt-1">
          <Sun size={44} strokeWidth={1.2} className="animate-[spin_18s_linear_infinite] text-[#ff1f2c]" />
          <span className="absolute -bottom-1 -right-1.5 rounded-full bg-white/20 p-[3px]">
            <Cloud size={14} fill="currentColor" strokeWidth={0} /></span>
        </div>
      </div>
      <div className="mt-1 text-[11.5px] opacity-55">Partly cloudy · feels 26°</div>
      <div className="my-3 h-px w-full bg-white/15" />
      <div className="flex justify-between">
        {hours.map((t, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <span className="font-mono text-[8px] opacity-30">{(i * 3 + 9) % 24}h</span>
            <span className="rounded-full" style={{ width: i === 3 ? 6 : 4, height: i === 3 ? 6 : 4,
              background: i === 3 ? ACC : '#ffffff59',
              boxShadow: i === 3 ? '0 0 8px #ff1f2c' : undefined }} />
            <span className="font-mono text-[9px] opacity-70">{t}°</span>
          </div>
        ))}
      </div>
    </div>
  );
}`,
    android: SW('GlassWeather', `    val hours = listOf(18, 19, 21, 24, 26, 27, 25, 22)
    val spin = rememberInfiniteTransition().animateFloat(0f, 360f,
        infiniteRepeatable(tween(18000, easing = LinearEasing)))
    Column(Modifier.width(262.dp).clip(RoundedCornerShape(26.dp)).background(fg.copy(0.06f)).padding(16.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Top) {
            Column { Text("LONDON", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
                Text("24°", fontFamily = DotMatrix, fontSize = 40.sp) }
            Spacer(Modifier.weight(1f))
            Box(contentAlignment = Alignment.BottomEnd) {
                Icon(Icons.Outlined.WbSunny, null, Modifier.size(44.dp).rotate(spin.value), tint = Accent)
                Icon(Icons.Outlined.Cloud, null, Modifier.size(20.dp).clip(CircleShape).background(fg.copy(0.2f)).padding(3.dp))
            }
        }
        HorizontalDivider(Modifier.padding(vertical = 12.dp), color = fg.copy(0.15f))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            hours.forEachIndexed { i, t ->
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("\${(i * 3 + 9) % 24}h", fontSize = 8.sp, color = fg.copy(0.3f))
                    Box(Modifier.padding(vertical = 6.dp).size(if (i == 3) 6.dp else 4.dp).clip(CircleShape)
                        .background(if (i == 3) Accent else fg.copy(0.35f)))
                    Text("\${t}°", fontSize = 9.sp, color = fg.copy(0.7f))
                }
            }
        }
    }`),
    ios: IOS('GlassWeather', `    let hours = [18, 19, 21, 24, 26, 27, 25, 22]
    @State private var spin = false
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("LONDON").font(.system(size: 10)).tracking(2.8).opacity(0.45)
                    Text("24°").font(.custom("DotGothic16", size: 40))
                    Text("Partly cloudy · feels 26°").font(.system(size: 11.5)).opacity(0.55)
                }
                Spacer()
                Image(systemName: "sun.max")
                    .font(.system(size: 38, weight: .ultraLight)).foregroundStyle(.red)
                    .rotationEffect(.degrees(spin ? 360 : 0))
                    .animation(.linear(duration: 18).repeatForever(autoreverses: false), value: spin)
                    .overlay(alignment: .bottomTrailing) {
                        Image(systemName: "cloud.fill").font(.system(size: 12)).padding(3)
                            .background(.primary.opacity(0.2), in: Circle()).offset(x: 4, y: 4) }
            }
            Divider().opacity(0.3)
            HStack {
                ForEach(hours.indices, id: \\.self) { i in
                    VStack(spacing: 6) {
                        Text("\\((i * 3 + 9) % 24)h").font(.system(size: 8)).opacity(0.3)
                        Circle().frame(width: i == 3 ? 6 : 4)
                            .foregroundStyle(i == 3 ? .red : .primary.opacity(0.35))
                        Text("\\(hours[i])°").font(.system(size: 9)).opacity(0.7)
                    }.frame(maxWidth: .infinity)
                }
            }
        }
        .padding(16).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 26))
        .onAppear { spin = true }
    }`),
  },
  {
    id: 'player', title: 'Vinyl Player', desc: 'Spinning record · live EQ · scrub', h: 'h-52',
    web: `export function VinylPlayer() {
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(48);
  useEffect(() => { if (!playing) return;
    const id = setInterval(() => setT((v) => (v + 1) % 212), 1000); return () => clearInterval(id); }, [playing]);
  const fmt = (s) => \`\${Math.floor(s / 60)}:\${String(s % 60).padStart(2, '0')}\`;
  return (
    <div className="glass w-[266px] rounded-[26px] p-3.5">
      <div className="flex items-center gap-3">
        <div className="relative grid size-[52px] shrink-0 place-items-center rounded-full"
          style={{ background: \`conic-gradient(from 0deg, #ff1f2c, #111 40%, #222 60%, #ff1f2c)\`,
            animation: playing ? 'spin 4s linear infinite' : 'none' }}>
          <span className="grid size-4 place-items-center rounded-full bg-black">
            <span className="size-1 rounded-full bg-white/40" /></span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13.5px] font-semibold">glyph — doto.play()</div>
          <div className="font-mono text-[9px] tracking-[.28em] opacity-40">LED ARRAY · SIDE A</div>
        </div>
        <Star size={15} className="shrink-0" />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="font-mono text-[9px] opacity-45">{fmt(t)}</span>
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-[#ff1f2c]" style={{ width: \`\${(t / 212) * 100}%\` }} /></div>
        <span className="font-mono text-[9px] opacity-45">3:32</span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex h-5 items-end gap-[3px]">
          {[0,1,2,3,4,5,6].map((i) => (
            <span key={i} className="w-[2.5px] origin-bottom rounded-full bg-[#ff1f2c]"
              style={{ height: '100%', transform: 'scaleY(.2)',
                animation: playing ? \`eq \${.7 + i * .1}s ease-in-out \${i * .1}s infinite alternate\` : 'none' }} />
          ))}
        </div>
        <button onClick={() => setPlaying(!playing)} className="grid size-10 place-items-center
          rounded-full bg-[#ff1f2c] text-black active:scale-90 transition-transform">
          {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
        </button>
      </div>
    </div>
  );
}`,
    android: SW('VinylPlayer', `    var playing by remember { mutableStateOf(true) }
    var t by remember { mutableIntStateOf(48) }
    LaunchedEffect(playing) { while (playing) { delay(1000); t = (t + 1) % 212 } }
    val spin = rememberInfiniteTransition().animateFloat(0f, 360f,
        infiniteRepeatable(tween(4000, easing = LinearEasing)))
    Column(Modifier.width(266.dp).clip(RoundedCornerShape(26.dp)).background(fg.copy(0.06f)).padding(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(52.dp).clip(CircleShape).background(Brush.sweepGradient(listOf(Accent, Color(0xFF111111), Accent)))
                .rotate(if (playing) spin.value else 0f), contentAlignment = Alignment.Center) {
                Box(Modifier.size(16.dp).clip(CircleShape).background(Color.Black)) }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text("glyph — doto.play()", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
                Text("LED ARRAY · SIDE A", fontSize = 9.sp, letterSpacing = 2.8.sp, color = fg.copy(0.4f)) }
            Icon(Icons.Outlined.Star, null, Modifier.size(15.dp))
        }
        LinearProgressIndicator(progress = { t / 212f }, color = Accent,
            trackColor = fg.copy(0.2f), modifier = Modifier.fillMaxWidth().padding(top = 12.dp))
        Row(Modifier.fillMaxWidth().padding(top = 12.dp), horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically) {
            Row(Modifier.height(20.dp), horizontalArrangement = Arrangement.spacedBy(3.dp),
                verticalAlignment = Alignment.Bottom) {
                repeat(7) { i ->
                    val h by rememberInfiniteTransition().animateFloat(0.2f, 1f, infiniteRepeatable(
                        tween(700 + i * 100, easing = LinearEasing), RepeatMode.Reverse))
                    Box(Modifier.width(2.5.dp).fillMaxHeight(if (playing) h else 0.2f)
                        .clip(CircleShape).background(Accent)) }
            }
            Box(Modifier.size(40.dp).clip(CircleShape).background(Accent).clickable { playing = !playing },
                contentAlignment = Alignment.Center) {
                Icon(if (playing) Icons.Filled.Pause else Icons.Filled.PlayArrow, null,
                    Modifier.size(13.dp), tint = Color.Black) }
        }
    }`),
    ios: IOS('VinylPlayer', `    @State private var playing = true
    @State private var t: Double = 48
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    var body: some View {
        VStack(spacing: 12) {
            HStack(spacing: 12) {
                Circle()
                    .fill(AngularGradient(colors: [.red, .black, .red], center: .center))
                    .frame(width: 52)
                    .rotationEffect(.degrees(playing ? 360 : 0))
                    .animation(.linear(duration: 4).repeatForever(autoreverses: false), value: playing)
                    .overlay(Circle().fill(.black).frame(width: 16))
                VStack(alignment: .leading) {
                    Text("glyph — doto.play()").font(.system(size: 13.5, weight: .semibold)).lineLimit(1)
                    Text("LED ARRAY · SIDE A").font(.system(size: 9)).tracking(2.8).opacity(0.4)
                }
                Spacer()
                Image(systemName: "star").font(.system(size: 13))
            }
            ProgressView(value: t, total: 212).tint(.red)
            HStack {
                HStack(spacing: 3) {
                    ForEach(0..<7) { i in
                        Capsule().fill(.red).frame(width: 2.5)
                            .scaleEffect(y: playing ? 1 : 0.2, anchor: .bottom)
                            .animation(.easeInOut(duration: 0.6 + Double(i) * 0.08).repeatForever(autoreverses: true), value: playing)
                    }
                }.frame(height: 20, alignment: .bottom)
                Spacer()
                Button { playing.toggle() } label: {
                    Image(systemName: playing ? "pause.fill" : "play.fill").font(.system(size: 12))
                        .foregroundStyle(.black).frame(width: 40, height: 40).background(.red, in: Circle())
                }.buttonStyle(.plain)
            }
        }
        .padding(14).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 26))
        .onReceive(timer) { _ in if playing { t = t.truncatingRemainder(dividingBy: 212) + 1 } }
    }`),
  },
  {
    id: 'swap', title: 'Swap Card', desc: 'Flip-direction token exchange', h: 'h-56',
    web: `export function SwapCard() {
  const [dir, setDir] = useState(false);
  return (
    <div className="glass relative w-[252px] rounded-[26px] p-3.5">
      <div className="flex justify-between font-mono text-[10px] tracking-[.28em]">
        <span className="opacity-45">EXCHANGE</span><span className="opacity-35">1 ETH ≈ 3,142</span></div>
      {[{ k: 'ETH', a: '1.2400', top: true }, { k: 'USD', a: '3,896.10', top: false }].map((r) => (
        <div key={r.k} className="mt-2 flex items-center gap-3 rounded-2xl bg-white/10 p-3">
          <span className="grid size-8 place-items-center rounded-full font-mono text-[9px] font-bold"
            style={{ background: r.top ? '#ff1f2c29' : '#ffffff1f', color: r.top ? ACC : undefined }}>{r.k}</span>
          <div><div className="font-dot text-[17px] leading-none tabular-nums">{r.a}</div>
            <div className="font-mono text-[8px] tracking-[.28em] opacity-35">{r.top ? 'YOU PAY' : 'YOU GET'}</div></div>
        </div>
      ))}
      <button onClick={() => setDir(!dir)} className="absolute left-1/2 top-[92px] grid size-8 -translate-x-1/2
        place-items-center rounded-full border border-white/30 bg-black active:scale-90 transition-transform">
        <ArrowLeftRight size={13} style={{ transform: dir ? 'rotate(180deg)' : 'none',
          transition: 'transform .45s cubic-bezier(.34,1.5,.55,1)', color: ACC }} /></button>
      <button className="mt-3 w-full rounded-full bg-[#ff1f2c] py-2.5 text-[12px] font-bold
        text-black active:scale-[.98] transition-transform">Swap now</button>
    </div>
  );
}`,
    android: SW('SwapCard', `    var dir by remember { mutableStateOf(false) }
    val rot by animateFloatAsState(if (dir) 180f else 0f, spring(0.5f, Spring.StiffnessMediumLow))
    Box(Modifier.width(252.dp).clip(RoundedCornerShape(26.dp)).background(fg.copy(0.06f)).padding(14.dp)) {
        Column {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("EXCHANGE", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
                Text("1 ETH ≈ 3,142", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.35f)) }
            listOf("ETH" to "1.2400", "USD" to "3,896.10").forEachIndexed { i, (k, a) ->
                Row(Modifier.padding(top = 8.dp).clip(RoundedCornerShape(16.dp))
                    .background(fg.copy(if (i == 0) 0.16f else 0.12f)).padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(32.dp).clip(CircleShape).background(if (i == 0) Accent.copy(0.16f) else fg.copy(0.12f)),
                        contentAlignment = Alignment.Center) { Text(k, fontSize = 9.sp, fontWeight = FontWeight.Bold,
                            color = if (i == 0) Accent else fg) }
                    Spacer(Modifier.width(12.dp))
                    Column { Text(a, fontFamily = DotMatrix, fontSize = 17.sp)
                        Text(if (i == 0) "YOU PAY" else "YOU GET", fontSize = 8.sp, letterSpacing = 2.8.sp, color = fg.copy(0.35f)) }
                }
            }
            Button(onClick = { dir = !dir }, modifier = Modifier.fillMaxWidth().padding(top = 12.dp),
                shape = CircleShape, colors = ButtonDefaults.buttonColors(containerColor = Accent)) {
                Text("Swap now", color = Color.Black, fontWeight = FontWeight.Bold) }
        }
        IconButton(onClick = { dir = !dir }, modifier = Modifier.align(Alignment.TopCenter)
            .padding(top = 76.dp).size(32.dp).clip(CircleShape).background(bg)
            .border(1.dp, fg.copy(0.3f), CircleShape).rotate(rot)) {
            Icon(Icons.Filled.SwapVert, null, Modifier.size(13.dp), tint = Accent) }
    }`),
    ios: IOS('SwapCard', `    @State private var dir = false
    var body: some View {
        VStack(spacing: 8) {
            HStack { Text("EXCHANGE").font(.system(size: 10)).tracking(2.8).opacity(0.45)
                Spacer(); Text("1 ETH ≈ 3,142").font(.system(size: 10)).tracking(2.8).opacity(0.35) }
            ForEach(Array([("ETH", "1.2400", true), ("USD", "3,896.10", false)].enumerated()), id: \\.offset) { _, r in
                HStack(spacing: 12) {
                    Text(r.0).font(.system(size: 9, weight: .bold))
                        .frame(width: 32, height: 32).background(r.2 ? .red.opacity(0.16) : .primary.opacity(0.12), in: Circle())
                        .foregroundStyle(r.2 ? .red : .primary)
                    VStack(alignment: .leading) {
                        Text(r.1).font(.custom("DotGothic16", size: 17))
                        Text(r.2 ? "YOU PAY" : "YOU GET").font(.system(size: 8)).tracking(2.8).opacity(0.35)
                    }
                    Spacer()
                }.padding(12).background(.primary.opacity(0.1), in: RoundedRectangle(cornerRadius: 16))
            }
            Button("Swap now") { withAnimation(.spring(duration: 0.45, bounce: 0.3)) { dir.toggle() } }
                .frame(maxWidth: .infinity).padding(.vertical, 11)
                .background(.red, in: Capsule()).foregroundStyle(.black).bold().font(.system(size: 12))
        }
        .padding(14).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 26))
        .overlay(Image(systemName: "arrow.left.arrow.right").font(.system(size: 12)).foregroundStyle(.red)
            .frame(width: 32, height: 32).background(.background, in: Circle())
            .overlay(Circle().stroke(.primary.opacity(0.3)))
            .rotationEffect(.degrees(dir ? 180 : 0)).offset(y: -30))
    }`),
  },
  {
    id: 'cart', title: 'Add To Cart', desc: 'Zero-state → quantity morph', h: 'h-52',
    web: `export function AddToCart() {
  const [n, setN] = useState(0);
  return (
    <div className="glass w-[252px] rounded-[26px] p-3.5">
      <div className="flex items-center gap-3">
        <div className="grid size-[54px] place-items-center rounded-2xl"
          style={{ background: 'linear-gradient(140deg,#ff1f2c42,#ff1f2c0f)' }}>
          <ShoppingBag size={20} className="text-[#ff1f2c]" /></div>
        <div><div className="text-[13.5px] font-semibold">Glyph Case</div>
          <div className="font-mono text-[9px] tracking-[.28em] opacity-40">TRANSPARENT · MATTE</div>
          <div className="mt-1 font-dot text-[15px]">$49</div></div>
      </div>
      <div className="mt-3.5">
        {n === 0 ? (
          <button onClick={() => setN(1)} className="w-full rounded-full bg-[#ff1f2c] py-2.5 text-[12px]
            font-bold text-black active:scale-[.98] transition-transform">Add to cart</button>
        ) : (
          <div className="flex w-full items-center justify-between rounded-full bg-white/12 p-1
            transition-all duration-400" style={{ transitionTimingFunction: 'cubic-bezier(.34,1.36,.5,1)' }}>
            <button onClick={() => setN(n - 1)} className="grid size-8 place-items-center rounded-full
              active:scale-90 transition-transform"><Minus size={14} /></button>
            <span key={n} className="font-dot text-[16px] tabular-nums text-[#ff1f2c]"
              style={{ animation: 'morphIn .38s cubic-bezier(.34,1.4,.5,1)' }}>{n}</span>
            <button onClick={() => setN(n + 1)} className="grid size-8 place-items-center rounded-full
              bg-[#ff1f2c] text-black active:scale-90 transition-transform"><Plus size={14} strokeWidth={2.6} /></button>
          </div>
        )}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[10px]">
        <span className="tracking-[.28em] opacity-35">FREE SHIPPING</span>
        <span className="opacity-60">\${n * 49}</span></div>
    </div>
  );
}`,
    android: SW('AddToCart', `    var n by remember { mutableIntStateOf(0) }
    Column(Modifier.width(252.dp).clip(RoundedCornerShape(26.dp)).background(fg.copy(0.06f)).padding(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(54.dp).clip(RoundedCornerShape(16.dp))
                .background(Brush.linearGradient(listOf(Accent.copy(0.26f), Accent.copy(0.06f)))),
                contentAlignment = Alignment.Center) { Icon(Icons.Outlined.ShoppingBag, null, Modifier.size(20.dp), tint = Accent) }
            Spacer(Modifier.width(12.dp))
            Column { Text("Glyph Case", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                Text("TRANSPARENT · MATTE", fontSize = 9.sp, letterSpacing = 2.8.sp, color = fg.copy(0.4f))
                Text("$49", fontFamily = DotMatrix, fontSize = 15.sp) }
        }
        AnimatedContent(n, transitionSpec = { scaleIn() togetherWith scaleOut() },
            modifier = Modifier.padding(top = 14.dp)) { v ->
            if (v == 0) Button(onClick = { n = 1 }, modifier = Modifier.fillMaxWidth(),
                shape = CircleShape, colors = ButtonDefaults.buttonColors(Accent)) {
                Text("Add to cart", color = Color.Black, fontWeight = FontWeight.Bold) }
            else Row(Modifier.fillMaxWidth().clip(CircleShape).background(fg.copy(0.12f)).padding(4.dp),
                horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = { n-- }) { Icon(Icons.Filled.Remove, null) }
                Text(v.toString(), fontFamily = DotMatrix, color = Accent)
                IconButton(onClick = { n++ }, modifier = Modifier.clip(CircleShape).background(Accent)) {
                    Icon(Icons.Filled.Add, null, tint = Color.Black) }
            }
        }
    }`),
    ios: IOS('AddToCart', `    @State private var n = 0
    var body: some View {
        VStack(spacing: 14) {
            HStack(spacing: 12) {
                Image(systemName: "bag").font(.system(size: 18)).foregroundStyle(.red)
                    .frame(width: 54, height: 54)
                    .background(LinearGradient(colors: [.red.opacity(0.26), .red.opacity(0.06)],
                        startPoint: .topLeading, endPoint: .bottomTrailing), in: RoundedRectangle(cornerRadius: 16))
                VStack(alignment: .leading, spacing: 2) {
                    Text("Glyph Case").font(.system(size: 13.5, weight: .semibold))
                    Text("TRANSPARENT · MATTE").font(.system(size: 9)).tracking(2.8).opacity(0.4)
                    Text("$49").font(.custom("DotGothic16", size: 15))
                }
                Spacer()
            }
            if n == 0 {
                Button("Add to cart") { withAnimation(.spring(duration: 0.45, bounce: 0.3)) { n = 1 } }
                    .frame(maxWidth: .infinity).padding(.vertical, 11)
                    .background(.red, in: Capsule()).foregroundStyle(.black).bold().font(.system(size: 12))
            } else {
                HStack {
                    Button { n -= 1 } label: { Image(systemName: "minus").font(.system(size: 13)) }
                        .frame(width: 32, height: 32)
                    Text("\\(n)").font(.custom("DotGothic16", size: 16)).foregroundStyle(.red)
                        .contentTransition(.numericText())
                    Button { n += 1 } label: { Image(systemName: "plus").font(.system(size: 13, weight: .bold)) }
                        .foregroundStyle(.black).frame(width: 32, height: 32).background(.red, in: Circle())
                }.padding(4).background(.primary.opacity(0.12), in: Capsule())
            }
        }
        .padding(14).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 26))
        .animation(.spring(duration: 0.45, bounce: 0.3), value: n)
        .sensoryFeedback(.success, trigger: n)
    }`),
  },
  {
    id: 'notify', title: 'Notification', desc: 'Live LED strip · dual action', h: 'h-52',
    web: `export function NotifyCard() {
  return (
    <div className="glass w-[258px] rounded-[26px] p-3.5">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-2xl bg-[#ff1f2c29]">
          <MessageCircle size={16} className="text-[#ff1f2c]" /></div>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold">Glyph Interface</div>
          <div className="text-[11px] opacity-50">Flip to see who's calling</div></div>
        <span className="font-mono text-[8px] tracking-[.28em] opacity-30">NOW</span>
      </div>
      <div className="mt-3 flex justify-center gap-[3px]">
        {Array.from({ length: 28 }).map((_, i) => {
          const on = (i * 7919) % 7 < 3;
          return <span key={i} className="size-1 rounded-full"
            style={{ background: on ? ACC : '#ffffff2e',
              animation: on ? 'breathe 2.4s ease-in-out infinite' : 'none',
              animationDelay: \`\${(i * 7919) % 900}ms\` }} />;
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <button className="flex-1 rounded-full bg-white/12 py-1.5 text-[11px] font-medium">Ignore</button>
        <button className="flex-1 rounded-full bg-[#ff1f2c] py-1.5 text-[11px] font-bold text-black">Flip phone</button>
      </div>
    </div>
  );
}`,
    android: SW('NotifyCard', `    Column(Modifier.width(258.dp).clip(RoundedCornerShape(26.dp)).background(fg.copy(0.06f)).padding(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(40.dp).clip(RoundedCornerShape(14.dp)).background(Accent.copy(0.16f)),
                contentAlignment = Alignment.Center) { Icon(Icons.Outlined.Chat, null, Modifier.size(16.dp), tint = Accent) }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) { Text("Glyph Interface", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                Text("Flip to see who's calling", fontSize = 11.sp, color = fg.copy(0.5f)) }
            Text("NOW", fontSize = 8.sp, letterSpacing = 2.8.sp, color = fg.copy(0.3f))
        }
        Row(Modifier.fillMaxWidth().padding(top = 12.dp), horizontalArrangement = Arrangement.Center) {
            repeat(28) { i ->
                val on = (i * 7919) % 7 < 3
                val a by if (on) rememberInfiniteTransition().animateFloat(0.3f, 1f,
                    infiniteRepeatable(tween(1200, delayMillis = (i * 7919) % 900, easing = LinearEasing), RepeatMode.Reverse))
                    else remember { mutableFloatStateOf(1f) }
                Box(Modifier.padding(horizontal = 1.5.dp).size(4.dp).clip(CircleShape)
                    .background((if (on) Accent else fg.copy(0.18f)).copy(alpha = a))) }
        }
        Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = {}, Modifier.weight(1f), shape = CircleShape) { Text("Ignore") }
            Button(onClick = {}, Modifier.weight(1f), shape = CircleShape,
                colors = ButtonDefaults.buttonColors(Accent)) { Text("Flip phone", color = Color.Black) }
        }
    }`),
    ios: IOS('NotifyCard', `    var body: some View {
        VStack(spacing: 12) {
            HStack(spacing: 12) {
                Image(systemName: "message").font(.system(size: 14)).foregroundStyle(.red)
                    .frame(width: 40, height: 40).background(.red.opacity(0.16), in: RoundedRectangle(cornerRadius: 14))
                VStack(alignment: .leading) {
                    Text("Glyph Interface").font(.system(size: 13, weight: .semibold))
                    Text("Flip to see who's calling").font(.system(size: 11)).opacity(0.5)
                }
                Spacer()
                Text("NOW").font(.system(size: 8)).tracking(2.8).opacity(0.3)
            }
            HStack(spacing: 3) {
                ForEach(0..<28) { i in
                    Circle().frame(width: 4)
                        .foregroundStyle((i * 7919) % 7 < 3 ? .red : .primary.opacity(0.18))
                        .symbolEffect(.pulse, options: .repeating, value: i)
                }
            }
            HStack(spacing: 8) {
                Button("Ignore") {}.frame(maxWidth: .infinity).padding(.vertical, 7)
                    .background(.primary.opacity(0.12), in: Capsule()).font(.system(size: 11))
                Button("Flip phone") {}.frame(maxWidth: .infinity).padding(.vertical, 7)
                    .background(.red, in: Capsule()).foregroundStyle(.black).bold().font(.system(size: 11))
            }.buttonStyle(.plain)
        }
        .padding(14).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 26))
    }`),
  },
  {
    id: 'stat', title: 'Stat Tile', desc: 'Auto-advancing focus bars', h: 'h-48',
    web: `const BARS = [42, 68, 55, 80, 36, 92, 60];
export function StatTile() {
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI((x) => (x + 1) % 7), 1400);
    return () => clearInterval(id); }, []);
  return (
    <div className="glass w-[240px] rounded-[26px] p-4">
      <div className="flex items-start justify-between">
        <div><div className="font-mono text-[10px] tracking-[.28em] opacity-45">DEEP FOCUS</div>
          <div className="mt-1 font-dot text-[27px] leading-none">7<span className="text-sm opacity-50">h 12m</span></div></div>
        <span className="grid size-8 place-items-center rounded-full bg-[#ff1f2c24] text-[#ff1f2c]"><Zap size={14} /></span>
      </div>
      <div className="mt-4 flex h-[52px] items-end gap-1.5">
        {BARS.map((h, n) => (
          <span key={n} className="flex-1 origin-bottom rounded-full transition-all duration-500"
            style={{ height: \`\${h}%\`, background: n === i ? ACC : '#ffffff2e',
              transform: n === i ? 'scaleY(1)' : 'scaleY(.92)',
              transitionTimingFunction: 'cubic-bezier(.34,1.36,.5,1)' }} />
        ))}
      </div>
      <div className="mt-2.5 flex justify-between font-mono text-[8px] tracking-[.14em]">
        {['M','T','W','T','F','S','S'].map((d, n) => (
          <span key={n} style={{ color: n === i ? ACC : undefined, opacity: n === i ? 1 : .3 }}>{d}</span>))}
      </div>
    </div>
  );
}`,
    android: SW('StatTile', `    val bars = listOf(42, 68, 55, 80, 36, 92, 60)
    var i by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) { while (true) { delay(1400); i = (i + 1) % 7 } }
    Column(Modifier.width(240.dp).clip(RoundedCornerShape(26.dp)).background(fg.copy(0.06f)).padding(16.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Top) {
            Column { Text("DEEP FOCUS", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
                Text("7h 12m", fontFamily = DotMatrix, fontSize = 27.sp) }
            Spacer(Modifier.weight(1f))
            Box(Modifier.size(32.dp).clip(CircleShape).background(Accent.copy(0.14f)), contentAlignment = Alignment.Center) {
                Icon(Icons.Filled.Bolt, null, Modifier.size(14.dp), tint = Accent) }
        }
        Row(Modifier.fillMaxWidth().height(52.dp).padding(top = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.Bottom) {
            bars.forEachIndexed { n, h ->
                val s by animateFloatAsState(if (n == i) 1f else 0.92f, spring(0.5f, Spring.StiffnessMediumLow))
                Box(Modifier.weight(1f).fillMaxHeight(h / 100f).graphicsLayer { scaleY = s }
                    .clip(CircleShape).background(if (n == i) Accent else fg.copy(0.18f))) }
        }
    }`),
    ios: IOS('StatTile', `    let bars: [Double] = [42, 68, 55, 80, 36, 92, 60]
    @State private var i = 0
    let timer = Timer.publish(every: 1.4, on: .main, in: .common).autoconnect()
    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("DEEP FOCUS").font(.system(size: 10)).tracking(2.8).opacity(0.45)
                    Text("7h 12m").font(.custom("DotGothic16", size: 27))
                }
                Spacer()
                Image(systemName: "bolt.fill").font(.system(size: 12)).foregroundStyle(.red)
                    .frame(width: 32, height: 32).background(.red.opacity(0.14), in: Circle())
            }
            HStack(alignment: .bottom, spacing: 6) {
                ForEach(bars.indices, id: \\.self) { n in
                    Capsule().fill(n == i ? .red : .primary.opacity(0.18))
                        .frame(maxWidth: .infinity).frame(height: bars[n] * 0.52)
                        .scaleEffect(n == i ? 1 : 0.92, anchor: .bottom)
                }
            }.frame(height: 52, alignment: .bottom)
            HStack { ForEach(0..<7) { n in
                Text(Array("MTWTFSS")[n]).font(.system(size: 8)).tracking(1.4)
                    .foregroundStyle(n == i ? .red : .primary.opacity(0.3)).frame(maxWidth: .infinity) } }
        }
        .padding(16).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 26))
        .onReceive(timer) { _ in i = (i + 1) % 7 }
    }`),
  },
  {
    id: 'tabs', title: 'Liquid Tabs', desc: 'Sliding tinted panel · icon tabs', h: 'h-48',
    web: `const TABS = [{ I: Sparkles, l: 'Glyphs' }, { I: Zap, l: 'Lights' }, { I: Bell, l: 'Sound' }];
export function LiquidTabs() {
  const [t, setT] = useState(0);
  return (
    <div className="glass w-[248px] rounded-[22px] p-2">
      <div className="relative flex">
        <span className="absolute top-0 h-full rounded-2xl"
          style={{ width: \`\${100 / 3}%\`, transform: \`translateX(\${t * 100}%)\`,
            background: '#ff1f2c26', boxShadow: 'inset 0 0 0 .5px #ff1f2c8c',
            transition: 'transform .46s cubic-bezier(.34,1.36,.5,1)' }} />
        {TABS.map(({ I, l }, n) => (
          <button key={l} onClick={() => setT(n)}
            className={\`relative z-10 flex flex-1 flex-col items-center gap-1.5 rounded-2xl py-3
              transition-opacity \${n === t ? '' : 'opacity-45'}\`}>
            <I size={16} style={{ color: n === t ? ACC : undefined }} />
            <span className="font-mono text-[8px] tracking-[.14em] uppercase">{l}</span>
          </button>
        ))}
      </div>
      <div key={t} className="px-3 pb-2 pt-1 text-[11px] opacity-55"
        style={{ animation: 'blurIn .6s cubic-bezier(.16,1,.3,1)' }}>
        {['460 animated glyph icons', '3 LED zones · 8 patterns', 'Dot chimes & haptics'][t]}
      </div>
    </div>
  );
}`,
    android: SW('LiquidTabs', `    var t by remember { mutableIntStateOf(0) }
    val tabs = listOf(Icons.Filled.AutoAwesome to "GLYPHS", Icons.Filled.Bolt to "LIGHTS", Icons.Filled.Notifications to "SOUND")
    val x by animateDpAsState((t * 80).dp, spring(0.55f, Spring.StiffnessMediumLow))
    Column(Modifier.width(248.dp).clip(RoundedCornerShape(22.dp)).background(fg.copy(0.06f)).padding(8.dp)) {
        Box {
            Box(Modifier.offset(x = x).size(80.dp, 56.dp).clip(RoundedCornerShape(16.dp))
                .background(Accent.copy(0.15f)).border(0.5.dp, Accent.copy(0.55f), RoundedCornerShape(16.dp)))
            Row { tabs.forEachIndexed { n, (ic, l) ->
                Column(Modifier.width(80.dp).clickable { t = n }.padding(vertical = 14.dp),
                    horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(ic, null, Modifier.size(16.dp), tint = if (n == t) Accent else fg.copy(0.45f))
                    Text(l, fontSize = 8.sp, letterSpacing = 1.4.sp,
                        color = fg.copy(if (n == t) 1f else 0.45f), modifier = Modifier.padding(top = 6.dp)) } } }
        }
        Text(listOf("460 animated glyph icons", "3 LED zones · 8 patterns", "Dot chimes & haptics")[t],
            fontSize = 11.sp, color = fg.copy(0.55f), modifier = Modifier.padding(12.dp))
    }`),
    ios: IOS('LiquidTabs', `    @State private var t = 0
    let tabs = [("sparkles", "GLYPHS"), ("bolt.fill", "LIGHTS"), ("bell.fill", "SOUND")]
    let copy = ["460 animated glyph icons", "3 LED zones · 8 patterns", "Dot chimes & haptics"]
    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 0) {
                ForEach(tabs.indices, id: \\.self) { n in
                    VStack(spacing: 6) {
                        Image(systemName: tabs[n].0).font(.system(size: 15))
                            .foregroundStyle(n == t ? .red : .primary.opacity(0.45))
                        Text(tabs[n].1).font(.system(size: 8)).tracking(1.4)
                            .foregroundStyle(.primary.opacity(n == t ? 1 : 0.45))
                    }.frame(maxWidth: .infinity).padding(.vertical, 14)
                        .background { if n == t {
                            RoundedRectangle(cornerRadius: 16).fill(.red.opacity(0.15))
                                .overlay(RoundedRectangle(cornerRadius: 16).stroke(.red.opacity(0.55), lineWidth: 0.5)) } }
                        .onTapGesture { withAnimation(.spring(duration: 0.46, bounce: 0.28)) { t = n } }
                }
            }
            Text(copy[t]).font(.system(size: 11)).opacity(0.55).padding(12)
        }
        .padding(8).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 22))
        .sensoryFeedback(.selectionTriggered, trigger: t)
    }`),
  },
  {
    id: 'tabbar', title: 'Float Tab Bar', desc: 'iOS 26 glass dock with tinted blob', h: 'h-44',
    web: `const ITEMS = [{ I: House, l: 'Home' }, { I: Compass, l: 'Explore' }, { I: Plus, l: 'Create' },
  { I: Bell, l: 'Alerts' }, { I: User, l: 'You' }];
export function FloatTabBar() {
  const [t, setT] = useState(0);
  return (
    <div className="glass flex w-[272px] rounded-full p-1.5">
      {ITEMS.map(({ I, l }, n) => (
        <button key={l} onClick={() => setT(n)}
          className="relative z-10 flex h-[52px] flex-1 flex-col items-center justify-center gap-1"
          style={{ color: n === t ? ACC : undefined }}>
          <span className="grid size-7 place-items-center rounded-full transition-colors"
            style={{ background: n === t ? '#ff1f2c29' : 'transparent' }}>
            <I size={15} strokeWidth={n === t ? 2.4 : 1.9} /></span>
          <span className="font-mono text-[7.5px] uppercase tracking-[.14em]"
            style={{ opacity: n === t ? 1 : .4 }}>{l}</span>
        </button>
      ))}
      <span className="pointer-events-none absolute top-1.5 h-[52px] rounded-full"
        style={{ width: \`\${100 / 5}%\`, transform: \`translateX(\${t * 100}%)\`,
          background: '#ffffff17', transition: 'transform .46s cubic-bezier(.34,1.36,.5,1)' }} />
    </div>
  );
}`,
    android: SW('FloatTabBar', `    var t by remember { mutableIntStateOf(0) }
    val items = listOf(Icons.Outlined.Home to "HOME", Icons.Outlined.Explore to "EXPLORE",
        Icons.Filled.Add to "CREATE", Icons.Outlined.Notifications to "ALERTS", Icons.Outlined.Person to "YOU")
    val x by animateDpAsState((t * 52).dp, spring(0.55f, Spring.StiffnessMediumLow))
    Row(Modifier.width(272.dp).clip(CircleShape).background(fg.copy(0.06f)).padding(6.dp)) {
        items.forEachIndexed { n, (ic, l) ->
            Column(Modifier.width(52.dp).clickable { t = n }.padding(vertical = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally) {
                Box(Modifier.size(28.dp).clip(CircleShape).background(if (n == t) Accent.copy(0.16f) else Color.Transparent),
                    contentAlignment = Alignment.Center) {
                    Icon(ic, null, Modifier.size(15.dp), tint = if (n == t) Accent else fg) }
                Text(l, fontSize = 7.5.sp, letterSpacing = 1.4.sp,
                    color = if (n == t) Accent else fg.copy(0.4f), modifier = Modifier.padding(top = 4.dp)) } }
    }`),
    ios: IOS('FloatTabBar', `    @State private var t = 0
    let items = [("house", "HOME"), ("safari", "EXPLORE"), ("plus", "CREATE"),
                 ("bell", "ALERTS"), ("person", "YOU")]
    var body: some View {
        HStack(spacing: 0) {
            ForEach(items.indices, id: \\.self) { n in
                VStack(spacing: 4) {
                    Image(systemName: items[n].0).font(.system(size: 14, weight: n == t ? .semibold : .regular))
                        .foregroundStyle(n == t ? .red : .primary)
                        .frame(width: 28, height: 28)
                        .background(n == t ? .red.opacity(0.16) : .clear, in: Circle())
                    Text(items[n].1).font(.system(size: 7.5)).tracking(1.4)
                        .foregroundStyle(.primary.opacity(n == t ? 1 : 0.4))
                }.frame(maxWidth: .infinity).padding(.vertical, 8)
                    .onTapGesture { withAnimation(.spring(duration: 0.46, bounce: 0.28)) { t = n } }
            }
        }
        .background(.ultraThinMaterial, in: Capsule())
        .sensoryFeedback(.selectionTriggered, trigger: t)
    }`),
  },
  {
    id: 'pagination', title: 'Page Dots', desc: 'Elastic pill indicator · arrows', h: 'h-44',
    web: `export function PageDots() {
  const [p, setP] = useState(2);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <button key={i} onClick={() => setP(i)} className="h-2 rounded-full transition-all duration-300"
            style={{ width: i === p ? 24 : 8, background: i === p ? ACC : '#ffffff38',
              transitionTimingFunction: 'cubic-bezier(.34,1.5,.55,1)' }} />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => setP(Math.max(0, p - 1))} disabled={!p}
          className="grid size-8 place-items-center rounded-full bg-white/12 disabled:opacity-25">
          <ChevronLeft size={15} /></button>
        <span className="w-10 text-center font-mono text-[10px] tracking-[.28em] opacity-50">{p + 1} / 5</span>
        <button onClick={() => setP(Math.min(4, p + 1))} disabled={p === 4}
          className="grid size-8 place-items-center rounded-full bg-white/12 disabled:opacity-25">
          <ChevronRight size={15} /></button>
      </div>
    </div>
  );
}`,
    android: SW('PageDots', `    var p by remember { mutableIntStateOf(2) }
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            repeat(5) { i ->
                val w by animateDpAsState(if (i == p) 24.dp else 8.dp, spring(0.6f, Spring.StiffnessMediumLow))
                Box(Modifier.height(8.dp).width(w).clip(CircleShape)
                    .background(if (i == p) Accent else fg.copy(0.22f)).clickable { p = i }) }
        }
        Row(Modifier.padding(top = 16.dp), verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            FilledIconButton(onClick = { p-- }, enabled = p > 0, modifier = Modifier.size(32.dp)) {
                Icon(Icons.Filled.ChevronLeft, null, Modifier.size(15.dp)) }
            Text("\${p + 1} / 5", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.5f))
            FilledIconButton(onClick = { p++ }, enabled = p < 4, modifier = Modifier.size(32.dp)) {
                Icon(Icons.Filled.ChevronRight, null, Modifier.size(15.dp)) }
        }
    }`),
    ios: IOS('PageDots', `    @State private var p = 2
    var body: some View {
        VStack(spacing: 16) {
            HStack(spacing: 8) {
                ForEach(0..<5) { i in
                    Capsule().fill(i == p ? .red : .primary.opacity(0.22))
                        .frame(width: i == p ? 24 : 8, height: 8)
                        .onTapGesture { withAnimation(.spring(duration: 0.4, bounce: 0.35)) { p = i } }
                }
            }
            HStack(spacing: 12) {
                Button { p = max(0, p - 1) } label: { Image(systemName: "chevron.left").font(.system(size: 13)) }
                    .frame(width: 32, height: 32).background(.primary.opacity(0.12), in: Circle())
                    .opacity(p == 0 ? 0.25 : 1)
                Text("\\(p + 1) / 5").font(.system(size: 10)).tracking(2.8).opacity(0.5).frame(width: 40)
                Button { p = min(4, p + 1) } label: { Image(systemName: "chevron.right").font(.system(size: 13)) }
                    .frame(width: 32, height: 32).background(.primary.opacity(0.12), in: Circle())
                    .opacity(p == 4 ? 0.25 : 1)
            }.buttonStyle(.plain)
        }
        .sensoryFeedback(.selectionTriggered, trigger: p)
    }`),
  },
  {
    id: 'toast', title: 'Glass Toast', desc: 'Floating pill with seal check', h: 'h-40',
    web: `export function GlassToast({ msg = 'Glyph pack installed' }) {
  return (
    <div className="glass flex items-center gap-2.5 rounded-full py-2.5 pl-2.5 pr-4"
      style={{ animation: 'morphIn .38s cubic-bezier(.34,1.4,.5,1)' }}>
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#ff1f2c]">
        <Check size={13} strokeWidth={3.2} className="text-black" /></span>
      <span className="text-[12.5px]">{msg}</span>
    </div>
  );
}`,
    android: SW('GlassToast', `@Composable
fun GlassToast(msg: String = "Glyph pack installed") {
    Row(Modifier.clip(CircleShape).background(fg.copy(0.08f))
        .border(0.5.dp, fg.copy(0.15f), CircleShape)
        .padding(start = 10.dp, end = 16.dp, top = 10.dp, bottom = 10.dp),
        verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(24.dp).clip(CircleShape).background(Accent), contentAlignment = Alignment.Center) {
            Icon(Icons.Filled.Check, null, Modifier.size(13.dp), tint = Color.Black) }
        Spacer(Modifier.width(10.dp))
        Text(msg, fontSize = 12.5.sp)
    }
}`),
    ios: IOS('GlassToast', `    var msg = "Glyph pack installed"
    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "checkmark").font(.system(size: 12, weight: .bold))
                .foregroundStyle(.black).frame(width: 24, height: 24).background(.red, in: Circle())
            Text(msg).font(.system(size: 12.5))
        }
        .padding(.leading, 10).padding(.trailing, 16).padding(.vertical, 10)
        .background(.ultraThinMaterial, in: Capsule())
        .overlay(Capsule().stroke(.primary.opacity(0.15), lineWidth: 0.5))
        .transition(.scale.combined(with: .opacity))
    }`),
  },
  {
    id: 'alert', title: 'Glass Alert', desc: 'iOS alert · split hairline actions', h: 'h-56',
    web: `export function GlassAlert() {
  const [open, setOpen] = useState(true);
  if (!open) return <button onClick={() => setOpen(true)}
    className="rounded-full bg-white/12 px-4 py-2 font-mono text-[10px] uppercase tracking-[.2em]">Show alert</button>;
  return (
    <div className="grid size-full place-items-center rounded-3xl bg-black/50 backdrop-blur-[3px]"
      onClick={() => setOpen(false)}>
      <div className="glass w-[248px] overflow-hidden rounded-[30px]" onClick={(e) => e.stopPropagation()}
        style={{ animation: 'morphIn .38s cubic-bezier(.34,1.4,.5,1)' }}>
        <div className="px-5 pb-4 pt-5 text-center">
          <div className="mx-auto mb-3 grid size-11 place-items-center rounded-full bg-[#ff1f2c29]">
            <span className="size-2.5 animate-pulse rounded-full bg-[#ff1f2c]" /></div>
          <div className="text-[14.5px] font-semibold">Enable Glyph Interface?</div>
          <p className="mt-1.5 text-[12px] leading-relaxed opacity-55">LED strips will mirror notifications in real time.</p>
        </div>
        <div className="flex border-t border-white/20 text-[13px]">
          <button onClick={() => setOpen(false)} className="flex-1 border-r border-white/20 py-3">Later</button>
          <button onClick={() => setOpen(false)} className="flex-1 py-3 font-semibold text-[#ff1f2c]">Enable</button>
        </div>
      </div>
    </div>
  );
}`,
    android: SW('GlassAlert', `    var open by remember { mutableStateOf(true) }
    if (open) AlertDialog(onDismissRequest = { open = false },
        shape = RoundedCornerShape(30.dp),
        containerColor = Color(0xFF1A1A1A),
        icon = { Box(Modifier.size(44.dp).clip(CircleShape).background(Accent.copy(0.16f)),
            contentAlignment = Alignment.Center) { Box(Modifier.size(10.dp).clip(CircleShape).background(Accent)) } },
        title = { Text("Enable Glyph Interface?", fontSize = 15.sp, fontWeight = FontWeight.SemiBold) },
        text = { Text("LED strips will mirror notifications in real time.",
            fontSize = 12.sp, color = fg.copy(0.55f), textAlign = TextAlign.Center) },
        confirmButton = { TextButton(onClick = { open = false }) { Text("Enable", color = Accent, fontWeight = FontWeight.SemiBold) } },
        dismissButton = { TextButton(onClick = { open = false }) { Text("Later") } })`),
    ios: IOS('ContentView', `    @State private var show = true
    var body: some View {
        Button("Show alert") { show = true }
            .alert("Enable Glyph Interface?", isPresented: $show) {
                Button("Later", role: .cancel) {}
                Button("Enable") { Haptics.warning() }
            } message: {
                Text("LED strips will mirror notifications in real time.")
            }
            .tint(.red)
    }`),
  },
  {
    id: 'sheet', title: 'Bottom Sheet', desc: 'Detents · drag handle · spring entry', h: 'h-60',
    web: `export function BottomSheet() {
  const [open, setOpen] = useState(true);
  const [tall, setTall] = useState(false);
  return (
    <div className="relative size-full overflow-hidden rounded-3xl"
      style={{ background: 'linear-gradient(180deg,#ff1f2c1a,transparent 70%)' }}>
      {open && (
        <div className="absolute inset-x-2 bottom-2" style={{ animation: 'sheetUp .55s cubic-bezier(.16,1,.3,1)' }}>
          <div className="glass rounded-[30px] p-4 pb-5">
            <button onClick={() => setTall(!tall)} className="mx-auto mb-3.5 block h-1 w-9 rounded-full bg-white/45" />
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-2xl bg-[#ff1f2c29]"><Zap size={16} className="text-[#ff1f2c]" /></div>
              <div className="flex-1"><div className="text-[13px] font-semibold">Glyph Composer</div>
                <div className="text-[11px] opacity-50">Design your LED patterns</div></div>
            </div>
            {tall && <div className="mt-3.5 grid grid-cols-4 gap-2"
              style={{ animation: 'blurIn .5s cubic-bezier(.16,1,.3,1)' }}>
              {[Mic, Camera, Plane, Sparkles].map((I, i) => (
                <div key={i} className="grid h-11 place-items-center rounded-2xl bg-white/12"><I size={15} /></div>))}
            </div>}
            <button onClick={() => { setOpen(false); setTimeout(() => setOpen(true), 900); }}
              className="mt-4 w-full rounded-full bg-[#ff1f2c] py-2.5 text-[12.5px] font-bold text-black
                active:scale-[.98] transition-transform">{tall ? 'Save pattern' : 'Continue'}</button>
          </div>
        </div>
      )}
    </div>
  );
}`,
    android: SW('BottomSheet', `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BottomSheet() {
    val sheet = rememberModalBottomSheetState(skipPartiallyExpanded = false)
    var open by remember { mutableStateOf(true) }
    if (open) ModalBottomSheet(onDismissRequest = { open = false }, sheetState = sheet,
        containerColor = Color(0xFF161616), shape = RoundedCornerShape(topStart = 30.dp, topEnd = 30.dp),
        dragHandle = { BottomSheetDefaults.DragHandle(color = fg.copy(0.45f), width = 36.dp) }) {
        Column(Modifier.padding(horizontal = 20.dp).padding(bottom = 24.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(40.dp).clip(RoundedCornerShape(14.dp)).background(Accent.copy(0.16f)),
                    contentAlignment = Alignment.Center) { Icon(Icons.Filled.Bolt, null, Modifier.size(16.dp), tint = Accent) }
                Spacer(Modifier.width(12.dp))
                Column { Text("Glyph Composer", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    Text("Design your LED patterns", fontSize = 11.sp, color = fg.copy(0.5f)) }
            }
            Button(onClick = { open = false }, modifier = Modifier.fillMaxWidth().padding(top = 16.dp),
                shape = CircleShape, colors = ButtonDefaults.buttonColors(Accent)) {
                Text("Continue", color = Color.Black, fontWeight = FontWeight.Bold) }
        }
    }
}`),
    ios: IOS('ContentView', `    @State private var show = false
    @State private var detent: PresentationDetent = .height(200)
    var body: some View {
        Button("Open sheet") { show = true }
            .sheet(isPresented: $show) {
                VStack(spacing: 16) {
                    HStack(spacing: 12) {
                        Image(systemName: "bolt.fill").font(.system(size: 15)).foregroundStyle(.red)
                            .frame(width: 40, height: 40).background(.red.opacity(0.16), in: RoundedRectangle(cornerRadius: 14))
                        VStack(alignment: .leading) {
                            Text("Glyph Composer").font(.system(size: 13, weight: .semibold))
                            Text("Design your LED patterns").font(.system(size: 11)).opacity(0.5)
                        }
                        Spacer()
                    }
                    Button("Continue") { show = false }
                        .frame(maxWidth: .infinity).padding(.vertical, 11)
                        .background(.red, in: Capsule()).foregroundStyle(.black).bold().font(.system(size: 12.5))
                }.padding(20)
                .presentationDetents([.height(180), .height(300)], selection: $detent)
                .presentationDragIndicator(.visible)
                .presentationBackground(.ultraThinMaterial)
                .presentationCornerRadius(30)
            }
            .tint(.red)
    }`),
  },
  {
    id: 'snackbar', title: 'Snackbar', desc: 'Edge action with undo pill', h: 'h-56',
    web: `export function Snackbar() {
  const [open, setOpen] = useState(false);
  const fire = () => { setOpen(true); setTimeout(() => setOpen(false), 3400); };
  return (
    <div className="relative grid size-full place-items-center">
      <button onClick={fire} className="rounded-full bg-white/12 px-4 py-2 font-mono text-[10px]
        uppercase tracking-[.2em]">Delete widget</button>
      {open && (
        <div className="glass absolute inset-x-3 bottom-2.5 flex items-center gap-3 rounded-[20px]
          py-2.5 pl-3.5 pr-2.5" style={{ animation: 'morphIn .38s cubic-bezier(.34,1.4,.5,1)' }}>
          <span className="size-1.5 shrink-0 rounded-full bg-[#ff1f2c] shadow-[0_0_6px_#ff1f2c]" />
          <span className="flex-1 text-[12px]">Widget removed</span>
          <button onClick={() => setOpen(false)} className="shrink-0 rounded-full px-3 py-1.5 font-mono
            text-[10px] font-bold uppercase tracking-[.16em] text-[#ff1f2c]">Undo</button>
        </div>
      )}
    </div>
  );
}`,
    android: SW('Snackbar', `@Composable
fun SnackbarHost() {
    val host = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    LaunchedEffect(Unit) {
        val r = host.showSnackbar("Widget removed", actionLabel = "Undo", duration = SnackbarDuration.Short)
        if (r == SnackbarResult.ActionPerformed) { /* restore */ }
    }
    SnackbarHost(host) { d ->
        Row(Modifier.padding(12.dp).clip(RoundedCornerShape(20.dp)).background(fg.copy(0.08f))
            .border(0.5.dp, fg.copy(0.15f), RoundedCornerShape(20.dp)).padding(14.dp),
            verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(6.dp).clip(CircleShape).background(Accent).align(Alignment.CenterVertically))
            Text(d.visuals.message, Modifier.weight(1f).padding(start = 12.dp), fontSize = 12.sp)
            TextButton(onClick = { d.performAction() }) {
                Text(d.visuals.actionLabel ?: "", color = Accent, fontSize = 10.sp, fontWeight = FontWeight.Bold) }
        }
    }
}`),
    ios: IOS('SnackbarView', `    @Binding var show: Bool
    var body: some View {
        VStack {
            Spacer()
            if show {
                HStack(spacing: 12) {
                    Circle().fill(.red).frame(width: 6).shadow(color: .red, radius: 4)
                    Text("Widget removed").font(.system(size: 12))
                    Spacer()
                    Button("Undo") { show = false }
                        .font(.system(size: 10, weight: .bold)).tracking(1.6).textCase(.uppercase)
                        .foregroundStyle(.red).padding(.horizontal, 12).padding(.vertical, 6)
                }
                .padding(14).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 20))
                .overlay(RoundedRectangle(cornerRadius: 20).stroke(.primary.opacity(0.15), lineWidth: 0.5))
                .padding(.horizontal, 16)
                .transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(.spring(duration: 0.45, bounce: 0.25), value: show)
    }`),
  },
  {
    id: 'skeleton', title: 'Glass Skeleton', desc: 'Sweep shimmer on a glass frame', h: 'h-52',
    web: `export function GlassSkeleton() {
  const sk = 'background:color-mix(in srgb,#fff 9%,transparent);background-image:' +
    'linear-gradient(100deg,transparent 20%,rgba(255,255,255,.13) 50%,transparent 80%);' +
    'background-size:200% 100%;animation:sk 1.5s linear infinite';
  return (
    <div className="glass w-[252px] rounded-[24px] p-4">
      <div className="flex items-center gap-3">
        <div className="size-11 shrink-0 rounded-full" style={{ cssText: sk }} />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-3/4 rounded-full" style={{ cssText: sk }} />
          <div className="h-3 w-1/2 rounded-full" style={{ cssText: sk }} /></div>
      </div>
      <div className="mt-4 h-[74px] rounded-2xl" style={{ cssText: sk }} />
      <div className="mt-3 flex gap-2">
        <div className="h-7 flex-1 rounded-full" style={{ cssText: sk }} />
        <div className="h-7 w-16 rounded-full bg-white/20" /></div>
    </div>
  );
}`,
    android: SW('GlassSkeleton', `@Composable
fun GlassSkeleton() {
    val shift by rememberInfiniteTransition().animateFloat(0f, 1400f,
        infiniteRepeatable(tween(1500, easing = LinearEasing)))
    val brush = Brush.linearGradient(listOf(fg.copy(0.09f), fg.copy(0.16f), fg.copy(0.09f)),
        start = Offset(shift - 700f, 0f), end = Offset(shift, 0f))
    Column(Modifier.width(252.dp).clip(RoundedCornerShape(24.dp)).background(fg.copy(0.06f)).padding(16.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(44.dp).clip(CircleShape).background(brush))
            Spacer(Modifier.width(12.dp))
            Column { Box(Modifier.width(140.dp).height(12.dp).clip(CircleShape).background(brush))
                Spacer(Modifier.height(8.dp))
                Box(Modifier.width(90.dp).height(12.dp).clip(CircleShape).background(brush)) }
        }
        Spacer(Modifier.height(16.dp))
        Box(Modifier.fillMaxWidth().height(74.dp).clip(RoundedCornerShape(16.dp)).background(brush))
        Spacer(Modifier.height(12.dp))
        Row { Box(Modifier.weight(1f).height(28.dp).clip(CircleShape).background(brush))
            Spacer(Modifier.width(8.dp))
            Box(Modifier.width(64.dp).height(28.dp).clip(CircleShape).background(brush)) }
    }
}`),
    ios: IOS('GlassSkeleton', `    @State private var shift: CGFloat = -300
    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 12) {
                Circle().frame(width: 44)
                VStack(alignment: .leading, spacing: 8) {
                    Capsule().frame(width: 140, height: 12)
                    Capsule().frame(width: 90, height: 12)
                }
            }
            RoundedRectangle(cornerRadius: 16).frame(height: 74)
            HStack(spacing: 8) { Capsule().frame(height: 28); Capsule().frame(width: 64, height: 28) }
        }
        .foregroundStyle(.primary.opacity(0.1))
        .overlay(GeometryReader { g in
            LinearGradient(colors: [.clear, .white.opacity(0.14), .clear], startPoint: .leading, endPoint: .trailing)
                .frame(width: g.size.width * 0.6).offset(x: shift)
        }.clipped())
        .padding(16).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
        .onAppear { withAnimation(.linear(duration: 1.5).repeatForever(autoreverses: false)) { shift = 300 } }
    }`),
  },
  {
    id: 'loader', title: 'Arc Loader', desc: 'Stepped sweep · morphing dots', h: 'h-48',
    web: `export function ArcLoader() {
  const [n, setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN((v) => (v + 1) % 4), 420);
    return () => clearInterval(id); }, []);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative size-[54px]">
        <svg viewBox="0 0 48 48" className="size-full"
          style={{ animation: 'spin 1.1s cubic-bezier(.5,.15,.5,.85) infinite' }}>
          <circle cx="24" cy="24" r="20" fill="none" stroke="#ff1f2c" strokeWidth="3.2"
            strokeLinecap="round" strokeDasharray="46 130" /></svg>
        <span className="absolute inset-0 grid place-items-center">
          <span className="size-1.5 rounded-full bg-[#ff1f2c] shadow-[0_0_6px_#ff1f2c]" /></span>
      </div>
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-[5px] rounded-full transition-all duration-300"
            style={{ width: n === i ? 14 : 5, background: n === i ? ACC : '#ffffff40',
              transitionTimingFunction: 'cubic-bezier(.34,1.36,.5,1)' }} />
        ))}
      </div>
      <span className="font-mono text-[10px] uppercase tracking-[.28em] opacity-40">Syncing</span>
    </div>
  );
}`,
    android: SW('ArcLoader', `@Composable
fun ArcLoader() {
    var n by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) { while (true) { delay(420); n = (n + 1) % 4 } }
    val spin = rememberInfiniteTransition().animateFloat(0f, 360f,
        infiniteRepeatable(tween(1100, easing = LinearEasing)))
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Canvas(Modifier.size(54.dp).rotate(spin.value)) {
            drawArc(Accent, 0f, 148f, false, style = Stroke(3.2.dp.toPx(), cap = StrokeCap.Round))
        }
        Row(Modifier.padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            repeat(3) { i ->
                val w by animateDpAsState(if (n == i) 14.dp else 5.dp, spring(0.55f, Spring.StiffnessMedium))
                Box(Modifier.height(5.dp).width(w).clip(CircleShape)
                    .background(if (n == i) Accent else fg.copy(0.25f))) }
        }
        Text("SYNCING", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.4f),
            modifier = Modifier.padding(top = 16.dp))
    }
}`),
    ios: IOS('ArcLoader', `    @State private var n = 0
    let timer = Timer.publish(every: 0.42, on: .main, in: .common).autoconnect()
    var body: some View {
        VStack(spacing: 16) {
            Circle().trim(from: 0, to: 0.41)
                .stroke(.red, style: StrokeStyle(lineWidth: 3.2, lineCap: .round))
                .frame(width: 54)
                .rotationEffect(.degrees(n * 90))
                .animation(.spring(duration: 0.5, bounce: 0.15), value: n)
            HStack(spacing: 6) {
                ForEach(0..<3) { i in
                    Capsule().fill(i == n % 3 ? .red : .primary.opacity(0.25))
                        .frame(width: i == n % 3 ? 14 : 5, height: 5)
                        .animation(.spring(duration: 0.45, bounce: 0.3), value: n)
                }
            }
            Text("SYNCING").font(.system(size: 10)).tracking(2.8).opacity(0.4)
        }
        .onReceive(timer) { _ in n = (n + 1) % 4 }
    }`),
  },
  {
    id: 'progress', title: 'Striped Progress', desc: 'Barber-pole fill · tap to advance', h: 'h-40',
    web: `export function StripedProgress() {
  const [v, setV] = useState(72);
  return (
    <button onClick={() => setV(v >= 100 ? 12 : v + 21)} className="w-[232px] text-left">
      <div className="mb-2 flex justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[.28em] opacity-45">Installing glyph os</span>
        <span className="font-mono text-[10px] text-[#ff1f2c]">{v}%</span></div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/16">
        <div className="h-full rounded-full"
          style={{ width: \`\${v}%\`, background: 'repeating-linear-gradient(-45deg,#ff1f2c 0 7px,transparent 7px 14px)',
            backgroundSize: '20px 100%', animation: 'barber .8s linear infinite',
            transition: 'width .8s cubic-bezier(.16,1,.3,1)' }} /></div>
      <div className="mt-2 font-mono text-[10px] uppercase tracking-[.28em] opacity-30">Tap to fast-forward</div>
    </button>
  );
}`,
    android: SW('StripedProgress', `@Composable
fun StripedProgress() {
    var v by remember { mutableFloatStateOf(0.72f) }
    val anim by animateFloatAsState(v, tween(800, easing = FastOutSlowInEasing))
    val shift by rememberInfiniteTransition().animateFloat(0f, 28.28f,
        infiniteRepeatable(tween(800, easing = LinearEasing)))
    Column(Modifier.width(232.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("INSTALLING GLYPH OS", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
            Text("\${(v * 100).toInt()}%", fontSize = 10.sp, color = Accent,
                fontFamily = FontFamily.Monospace) }
        Spacer(Modifier.height(8.dp))
        Canvas(Modifier.fillMaxWidth().height(10.dp).clip(CircleShape)) {
            drawRoundRect(fg.copy(0.16f), cornerRadius = CornerRadius(99f))
            clipPath(Path().apply { addRoundRect(RoundRect(0f, 0f, size.width * anim, size.height, CornerRadius(99f))) }) {
                rotate(-45f) {
                    var x = -size.height + shift
                    while (x < size.width + size.height) {
                        drawRect(Accent, topLeft = Offset(x, -size.height), size = Size(7f, size.height * 3))
                        x += 20f
                    }
                }
            }
        }
    }
}`),
    ios: IOS('StripedProgress', `    @State private var v = 0.72
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack { Text("INSTALLING GLYPH OS").font(.system(size: 10)).tracking(2.8).opacity(0.45)
                Spacer(); Text("\\(Int(v * 100))%").font(.caption2.monospaced()).foregroundStyle(.red) }
            Capsule().fill(.primary.opacity(0.16)).frame(height: 10)
                .overlay(alignment: .leading) {
                    Capsule().fill(.red).frame(width: 232 * v)
                        .overlay(Stripes().mask(Capsule().frame(width: 232 * v)))
                }
            Text("TAP TO FAST-FORWARD").font(.system(size: 9)).tracking(2.8).opacity(0.3)
        }
        .frame(width: 232).onTapGesture { withAnimation(.easeOut(duration: 0.8)) {
            v = v >= 1 ? 0.12 : min(1, v + 0.21) } }
    }
    struct Stripes: View {
        var body: some View {
            GeometryReader { g in
                ForEach(0..<20) { i in
                    Rectangle().fill(.background).frame(width: 7, height: 60)
                        .rotationEffect(.degrees(-45))
                        .offset(x: CGFloat(i) * 20 - 20)
                }
            }.frame(height: 10).clipped()
        }
    }`),
  },
  {
    id: 'ring', title: 'Progress Ring', desc: 'Glowing stroke · center readout', h: 'h-48',
    web: `export function ProgressRing() {
  const [v, setV] = useState(.68);
  const C = 2 * Math.PI * 30;
  useEffect(() => { const id = setInterval(() => setV((x) => (x > .92 ? .3 : x + .09)), 1600);
    return () => clearInterval(id); }, []);
  return (
    <div className="relative grid size-[104px] place-items-center">
      <svg viewBox="0 0 72 72" className="size-full -rotate-90">
        <circle cx="36" cy="36" r="30" fill="none" strokeWidth="6" stroke="#ffffff1a" />
        <circle cx="36" cy="36" r="30" fill="none" strokeWidth="6" stroke="#ff1f2c" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - v)}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)',
            filter: 'drop-shadow(0 0 5px #ff1f2cbb)' }} />
      </svg>
      <div className="absolute text-center">
        <div className="font-dot text-[19px] leading-none">{Math.round(v * 100)}<span className="text-[10px] opacity-60">%</span></div>
        <div className="font-mono text-[7.5px] uppercase tracking-[.28em] opacity-40">charged</div>
      </div>
    </div>
  );
}`,
    android: SW('ProgressRing', `@Composable
fun ProgressRing() {
    var v by remember { mutableFloatStateOf(0.68f) }
    LaunchedEffect(Unit) { while (true) { delay(1600); v = if (v > 0.92f) 0.3f else v + 0.09f } }
    val anim by animateFloatAsState(v, tween(1200, easing = FastOutSlowInEasing))
    Box(Modifier.size(104.dp), contentAlignment = Alignment.Center) {
        CircularProgressIndicator(progress = { anim }, color = Accent, trackColor = fg.copy(0.1f),
            strokeWidth = 6.dp, strokeCap = StrokeCap.Round, modifier = Modifier.fillMaxSize())
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text("\${(anim * 100).toInt()}%", fontFamily = DotMatrix, fontSize = 19.sp)
            Text("CHARGED", fontSize = 7.5.sp, letterSpacing = 2.8.sp, color = fg.copy(0.4f)) }
    }
}`),
    ios: IOS('ProgressRing', `    @State private var v = 0.68
    let timer = Timer.publish(every: 1.6, on: .main, in: .common).autoconnect()
    var body: some View {
        ZStack {
            Circle().stroke(.primary.opacity(0.1), lineWidth: 6)
            Circle().trim(from: 0, to: v)
                .stroke(.red, style: StrokeStyle(lineWidth: 6, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .shadow(color: .red.opacity(0.7), radius: 5)
            VStack(spacing: 2) {
                Text("\\(Int(v * 100))").font(.custom("DotGothic16", size: 19))
                Text("CHARGED").font(.system(size: 7.5)).tracking(2.8).opacity(0.4)
            }
        }
        .frame(width: 104, height: 104)
        .animation(.easeOut(duration: 1.2), value: v)
        .onReceive(timer) { _ in v = v > 0.92 ? 0.3 : v + 0.09 }
    }`),
  },
  {
    id: 'listrow', title: 'Grouped List', desc: 'iOS inset rows · switches · chevrons', h: 'h-56',
    web: `export function GroupedList() {
  const [wifi, setWifi] = useState(true);
  const [bt, setBt] = useState(false);
  const rows = [
    { I: Wifi, t: 'Wi-Fi', s: 'Doto Mesh', kind: 't', v: wifi, set: setWifi },
    { I: Bluetooth, t: 'Bluetooth', s: bt ? 'Ear (open) · connected' : 'Off', kind: 't', v: bt, set: setBt },
    { I: Moon, t: 'Focus', s: '22:00 — 07:00', kind: 'l' },
    { I: Bell, t: 'Glyph notifications', s: '3 patterns', kind: 'l' },
  ];
  return (
    <div className="glass w-[264px] overflow-hidden rounded-[22px]">
      {rows.map(({ I, t, s, kind, v, set }, i) => (
        <div key={t} className="flex items-center gap-3 px-3.5 py-2.5"
          style={i ? { borderTop: '.5px solid #ffffff1c' } : undefined}>
          <span className="grid size-[30px] shrink-0 place-items-center rounded-[9px]"
            style={{ background: i === 0 ? '#ff1f2c29' : '#ffffff14', color: i === 0 ? ACC : undefined }}>
            <I size={14} /></span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-medium">{t}</div>
            <div className="truncate text-[10.5px] opacity-45">{s}</div></div>
          {kind === 't' ? (
            <button role="switch" aria-checked={v} onClick={() => set?.(!v)}
              className="relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors"
              style={{ background: v ? ACC : '#ffffff29' }}>
              <span className="absolute top-[3px] size-5 rounded-full bg-[#fafafa] shadow transition-[left]
                duration-[450ms]" style={{ left: v ? 21 : 3, transitionTimingFunction: 'cubic-bezier(.34,1.5,.55,1)' }} />
            </button>
          ) : <ChevronRight size={14} className="shrink-0 opacity-30" />}
        </div>
      ))}
    </div>
  );
}`,
    android: SW('GroupedList', `    var wifi by remember { mutableStateOf(true) }
    var bt by remember { mutableStateOf(false) }
    Column(Modifier.width(264.dp).clip(RoundedCornerShape(22.dp)).background(fg.copy(0.06f))) {
        listOf(
            Triple(Icons.Outlined.Wifi, "Wi-Fi", true),
            Triple(Icons.Outlined.Bluetooth, "Bluetooth", true),
            Triple(Icons.Outlined.DarkMode, "Focus", false),
            Triple(Icons.Outlined.Notifications, "Glyph notifications", false),
        ).forEachIndexed { i, (ic, t, isToggle) ->
            if (i > 0) HorizontalDivider(Modifier.padding(start = 58.dp), thickness = 0.5.dp, color = fg.copy(0.11f))
            Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(30.dp).clip(RoundedCornerShape(9.dp))
                    .background(if (i == 0) Accent.copy(0.16f) else fg.copy(0.08f)),
                    contentAlignment = Alignment.Center) { Icon(ic, null, Modifier.size(14.dp),
                        tint = if (i == 0) Accent else fg) }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) { Text(t, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                    Text(if (t == "Bluetooth" && bt) "Ear (open) · connected" else "—",
                        fontSize = 10.5.sp, color = fg.copy(0.45f)) }
                if (isToggle) Switch(checked = if (t == "Wi-Fi") wifi else bt,
                    onCheckedChange = { if (t == "Wi-Fi") wifi = it else bt = it },
                    colors = SwitchDefaults.colors(checkedTrackColor = Accent, checkedThumbColor = Color(0xFFFAFAFA)))
                else Icon(Icons.Filled.ChevronRight, null, Modifier.size(14.dp), tint = fg.copy(0.3f))
            }
        }
    }`),
    ios: IOS('GroupedList', `    @State private var wifi = true
    @State private var bt = false
    var body: some View {
        VStack(spacing: 0) {
            LabeledContent {
                Toggle("", isOn: $wifi).tint(.red).labelsHidden()
            } label: {
                Row(icon: "wifi", title: "Wi-Fi", sub: "Doto Mesh", tint: .red)
            }.padding(.horizontal, 14).padding(.vertical, 10)
            Divider().padding(.leading, 58)
            LabeledContent {
                Toggle("", isOn: $bt).tint(.red).labelsHidden()
            } label: {
                Row(icon: "bluetooth", title: "Bluetooth",
                    sub: bt ? "Ear (open) · connected" : "Off", tint: .primary)
            }.padding(.horizontal, 14).padding(.vertical, 10)
            Divider().padding(.leading, 58)
            LabeledContent { Image(systemName: "chevron.right").font(.system(size: 12)).opacity(0.3) } label: {
                Row(icon: "moon", title: "Focus", sub: "22:00 — 07:00", tint: .primary)
            }.padding(.horizontal, 14).padding(.vertical, 10)
        }
        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 22))
    }
    func Row(icon: String, title: String, sub: String, tint: Color) -> some View {
        HStack(spacing: 12) {
            Image(systemName: icon).font(.system(size: 12)).foregroundStyle(tint)
                .frame(width: 30, height: 30).background(.primary.opacity(0.08), in: RoundedRectangle(cornerRadius: 9))
            VStack(alignment: .leading) {
                Text(title).font(.system(size: 13, weight: .medium))
                Text(sub).font(.system(size: 10.5)).opacity(0.45)
            }
        }
    }`),
  },
  {
    id: 'members', title: 'Add Member', desc: 'Fan-out avatars · selection pills', h: 'h-48',
    web: `const ALL = ['JN', 'MK', 'AD', 'TW', 'RS', '+'];
export function AddMember() {
  const [sel, setSel] = useState(['JN', 'AD']);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex -space-x-2.5">
        {ALL.map((p, i) => {
          const on = sel.includes(p), isAdd = p === '+';
          return (
            <button key={p} disabled={isAdd}
              onClick={() => setSel((s) => on ? s.filter((x) => x !== p) : [...s, p])}
              className="relative grid size-[42px] place-items-center rounded-full border-2 border-black
                font-mono text-[10.5px] transition-all duration-300"
              style={{ zIndex: i, background: isAdd ? '#ffffff1a' : on ? ACC : '#ffffff29',
                color: on && !isAdd ? '#0a0a0a' : undefined,
                transform: \`translateY(\${on && !isAdd ? -4 : 0}px)\`,
                transitionDelay: \`\${i * 30}ms\`, transitionTimingFunction: 'cubic-bezier(.34,1.5,.55,1)' }}>
              {isAdd ? <Plus size={14} className="opacity-60" /> : p}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        {sel.length === 0 ? <span className="font-mono text-[10px] uppercase tracking-[.28em] opacity-40">No members yet</span>
          : sel.map((p) => <span key={p} className="rounded-full bg-[#ff1f2c24] px-2.5 py-1 font-mono
            text-[9px] text-[#ff1f2c]" style={{ animation: 'morphIn .38s cubic-bezier(.34,1.4,.5,1)' }}>{p}</span>)}
      </div>
    </div>
  );
}`,
    android: SW('AddMember', `    val all = listOf("JN", "MK", "AD", "TW", "RS")
    var sel by remember { mutableStateOf(setOf("JN", "AD")) }
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Row(horizontalArrangement = Arrangement.spacedBy((-10).dp)) {
            all.forEachIndexed { i, p ->
                val on = p in sel
                val y by animateDpAsState(if (on) (-4).dp else 0.dp, spring(0.55f, Spring.StiffnessMediumLow))
                Box(Modifier.offset(y = y).zIndex(i.toFloat()).size(42.dp).clip(CircleShape)
                    .background(if (on) Accent else fg.copy(0.16f)).border(2.dp, bg, CircleShape)
                    .clickable { sel = if (on) sel - p else sel + p },
                    contentAlignment = Alignment.Center) {
                    Text(p, fontSize = 10.5.sp, fontFamily = FontFamily.Monospace,
                        color = if (on) Color.Black else fg) }
            }
            Box(Modifier.size(42.dp).clip(CircleShape).background(fg.copy(0.1f))
                .border(2.dp, bg, CircleShape), contentAlignment = Alignment.Center) {
                Icon(Icons.Filled.Add, null, Modifier.size(14.dp), tint = fg.copy(0.6f)) }
        }
        Row(Modifier.padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            sel.forEach { p -> Text(p, fontSize = 9.sp, color = Accent,
                modifier = Modifier.background(Accent.copy(0.14f), CircleShape).padding(horizontal = 10.dp, vertical = 4.dp)) }
        }
    }`),
    ios: IOS('AddMember', `    let all = ["JN", "MK", "AD", "TW", "RS"]
    @State private var sel: Set<String> = ["JN", "AD"]
    var body: some View {
        VStack(spacing: 16) {
            HStack(spacing: -10) {
                ForEach(all.indices, id: \\.self) { i in
                    let p = all[i], on = sel.contains(p)
                    Text(p).font(.system(size: 10.5, design: .monospaced))
                        .foregroundStyle(on ? .black : .primary)
                        .frame(width: 42, height: 42).background(on ? .red : .primary.opacity(0.16), in: Circle())
                        .overlay(Circle().strokeBorder(.black, lineWidth: 2))
                        .offset(y: on ? -4 : 0)
                        .onTapGesture { withAnimation(.spring(duration: 0.4, bounce: 0.35)) {
                            on ? sel.remove(p) : sel.insert(p) } }
                }
                Image(systemName: "plus").font(.system(size: 13)).opacity(0.6)
                    .frame(width: 42, height: 42).background(.primary.opacity(0.1), in: Circle())
                    .overlay(Circle().strokeBorder(.black, lineWidth: 2))
            }
            HStack(spacing: 8) {
                if sel.isEmpty { Text("No members yet").font(.system(size: 10)).tracking(2.8).opacity(0.4) }
                ForEach(Array(sel).sorted(), id: \\.self) { p in
                    Text(p).font(.system(size: 9)).foregroundStyle(.red)
                        .padding(.horizontal, 10).padding(.vertical, 4)
                        .background(.red.opacity(0.14), in: Capsule())
                }
            }
        }
        .sensoryFeedback(.selectionTriggered, trigger: sel)
    }`),
  },
  {
    id: 'chat', title: 'Chat Bubbles', desc: 'Tail-less bubbles · typing dots', h: 'h-52',
    web: `const MSGS = [
  { me: false, t: 'Did you ship the glyph pack?' },
  { me: true, t: 'Just pushed v1.0 🎉' },
  { me: false, t: 'The animations are unreal' },
  { me: true, t: 'Liquid glass + dot matrix ✨' },
];
export function ChatBubbles() {
  const [n, setN] = useState(1);
  useEffect(() => { const id = setInterval(() => setN((v) => (v + 1) % 4), 2200);
    return () => clearInterval(id); }, []);
  return (
    <div className="flex w-[262px] flex-col gap-2">
      {MSGS.slice(0, Math.max(2, n + 1)).map((m, i) => (
        <div key={i} className={\`flex \${m.me ? 'justify-end' : 'justify-start'}\`}>
          <div className="max-w-[76%] px-3.5 py-2 text-[12.5px] leading-snug"
            style={{ borderRadius: m.me ? '18px 18px 6px 18px' : '18px 18px 18px 6px',
              background: m.me ? ACC : '#ffffff17', color: m.me ? '#0a0a0a' : undefined,
              animation: 'blurIn .5s cubic-bezier(.16,1,.3,1) both' }}>{m.t}</div>
        </div>
      ))}
      {n % 2 === 1 && (
        <div className="flex gap-1 pl-1.5">
          {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full bg-white/60"
            style={{ animation: 'breathe 1.1s ease-in-out infinite', animationDelay: \`\${i * 160}ms\` }} />)}
        </div>
      )}
    </div>
  );
}`,
    android: SW('ChatBubbles', `    val msgs = listOf("Did you ship the glyph pack?" to false,
        "Just pushed v1.0 🎉" to true, "The animations are unreal" to false)
    var n by remember { mutableIntStateOf(1) }
    LaunchedEffect(Unit) { while (true) { delay(2200); n = (n + 1) % 4 } }
    Column(Modifier.width(262.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        msgs.take(maxOf(2, n + 1)).forEach { (t, me) ->
            Box(Modifier.fillMaxWidth(), contentAlignment = if (me) Alignment.CenterEnd else Alignment.CenterStart) {
                Box(Modifier.widthIn(max = 200.dp).clip(RoundedCornerShape(
                    if (me) 18.dp else 18.dp, 18.dp, if (me) 6.dp else 18.dp, if (me) 18.dp else 6.dp))
                    .background(if (me) Accent else fg.copy(0.09f)).padding(horizontal = 14.dp, vertical = 8.dp)) {
                    Text(t, fontSize = 12.5.sp, color = if (me) Color.Black else fg) }
            }
        }
        if (n % 2 == 1) Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            repeat(3) { i ->
                val a by rememberInfiniteTransition().animateFloat(0.3f, 1f,
                    infiniteRepeatable(tween(550, delayMillis = i * 160, easing = LinearEasing), RepeatMode.Reverse))
                Box(Modifier.size(6.dp).clip(CircleShape).background(fg.copy(0.6f).copy(alpha = a))) }
        }
    }`),
    ios: IOS('ChatBubbles', `    let msgs = [("Did you ship the glyph pack?", false), ("Just pushed v1.0 🎉", true),
                ("The animations are unreal", false), ("Liquid glass + dot matrix ✨", true)]
    @State private var n = 1
    let timer = Timer.publish(every: 2.2, on: .main, in: .common).autoconnect()
    var body: some View {
        VStack(spacing: 8) {
            ForEach(msgs.prefix(max(2, n + 1)).indices, id: \\.self) { i in
                let m = msgs[i]
                HStack { if m.1 { Spacer() }
                    Text(m.0).font(.system(size: 12.5))
                        .padding(.horizontal, 14).padding(.vertical, 8)
                        .background(m.1 ? .red : .primary.opacity(0.09),
                            in: RoundedRectangle(cornerRadius: 18,
                                cornerRadii: .init(topLeading: 18, bottomLeading: 18,
                                    bottomTrailing: m.1 ? 18 : 6, topTrailing: m.1 ? 6 : 18)))
                        .foregroundStyle(m.1 ? .black : .primary)
                    if !m.1 { Spacer() }
                }
            }
            if n % 2 == 1 {
                HStack(spacing: 4) {
                    ForEach(0..<3) { i in
                        Circle().fill(.primary.opacity(0.6)).frame(width: 6)
                            .symbolEffect(.pulse, options: .repeating, delays: DelayConfiguration(i * 0.16))
                    }
                    Spacer()
                }.padding(.leading, 6)
            }
        }.frame(width: 262).onReceive(timer) { _ in n = (n + 1) % 4 }
    }`),
  },
  {
    id: 'accordion', title: 'Drop Accordion', desc: 'Grid-row height morph · glass cards', h: 'h-56',
    web: `const QA = [
  ['What is the Glyph Interface?', 'An LED matrix on the back that mirrors calls, timers and charging states.'],
  ['Does it drain the battery?', 'No — the LEDs draw under 0.4W and only fire on mapped events.'],
];
export function GlassAccordion() {
  const [open, setOpen] = useState(0);
  return (
    <div className="w-[262px] space-y-2">
      {QA.map(([q, a], i) => (
        <div key={q} className="glass overflow-hidden rounded-[18px]">
          <button onClick={() => setOpen(open === i ? -1 : i)}
            className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left">
            <span className="text-[12.5px] font-medium">{q}</span>
            <span className="grid size-5 shrink-0 place-items-center rounded-full transition-colors"
              style={{ background: open === i ? ACC : '#ffffff1a' }}>
              <ChevronDown size={11} strokeWidth={3} className="transition-transform duration-400"
                style={{ transform: open === i ? 'rotate(180deg)' : 'none', color: open === i ? '#0a0a0a' : undefined }} />
            </span>
          </button>
          <div className="grid transition-all duration-[420ms]"
            style={{ gridTemplateRows: open === i ? '1fr' : '0fr', transitionTimingFunction: 'cubic-bezier(.16,1,.3,1)' }}>
            <div className="overflow-hidden"><p className="px-3.5 pb-3.5 text-[11.5px] leading-relaxed opacity-55">{a}</p></div>
          </div>
        </div>
      ))}
    </div>
  );
}`,
    android: SW('GlassAccordion', `    var open by remember { mutableIntStateOf(0) }
    val qa = listOf("What is the Glyph Interface?" to "An LED matrix on the back.",
        "Does it drain the battery?" to "No — LEDs draw under 0.4W.")
    Column(Modifier.width(262.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        qa.forEachIndexed { i, (q, a) ->
            Column(Modifier.clip(RoundedCornerShape(18.dp)).background(fg.copy(0.06f))
                .clickable { open = if (open == i) -1 else i }) {
                Row(Modifier.fillMaxWidth().padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(q, Modifier.weight(1f), fontSize = 12.5.sp, fontWeight = FontWeight.Medium)
                    Box(Modifier.size(20.dp).clip(CircleShape)
                        .background(if (open == i) Accent else fg.copy(0.1f)),
                        contentAlignment = Alignment.Center) {
                        val r by animateFloatAsState(if (open == i) 180f else 0f, tween(400))
                        Icon(Icons.Filled.ExpandMore, null, Modifier.size(11.dp).rotate(r),
                            tint = if (open == i) Color.Black else fg) }
                }
                AnimatedVisibility(open == i, enter = expandVertically() + fadeIn(),
                    exit = shrinkVertically() + fadeOut()) {
                    Text(a, fontSize = 11.5.sp, lineHeight = 17.sp, color = fg.copy(0.55f),
                        modifier = Modifier.padding(start = 14.dp, end = 14.dp, bottom = 14.dp)) }
            }
        }
    }`),
    ios: IOS('GlassAccordion', `    let qa = [("What is the Glyph Interface?", "An LED matrix on the back that mirrors calls, timers and charging states."),
              ("Does it drain the battery?", "No — the LEDs draw under 0.4W and only fire on mapped events.")]
    @State private var open = 0
    var body: some View {
        VStack(spacing: 8) {
            ForEach(qa.indices, id: \\.self) { i in
                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 12) {
                        Text(qa[i].0).font(.system(size: 12.5, weight: .medium))
                        Spacer()
                        Image(systemName: "chevron.down").font(.system(size: 9, weight: .bold))
                            .foregroundStyle(open == i ? .black : .primary)
                            .frame(width: 20, height: 20).background(open == i ? .red : .primary.opacity(0.1), in: Circle())
                            .rotationEffect(.degrees(open == i ? 180 : 0))
                    }
                    if open == i {
                        Text(qa[i].1).font(.system(size: 11.5)).opacity(0.55).fixedSize(horizontal: false, vertical: true)
                    }
                }
                .padding(14).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 18))
                .onTapGesture { withAnimation(.spring(duration: 0.42, bounce: 0.2)) { open = open == i ? -1 : i } }
            }
        }.frame(width: 262)
    }`),
  },
  {
    id: 'menu', title: 'Context Menu', desc: 'Staggered glass popover', h: 'h-52',
    web: `const ITEMS = [
  { I: Copy, l: 'Duplicate' }, { I: Share2, l: 'Share' },
  { I: Sparkles, l: 'Remix glyph' }, { I: Trash2, l: 'Delete', d: true },
];
export function ContextMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="glass grid size-11 place-items-center rounded-full transition-transform active:scale-90">
        <MoreHorizontal size={17} /></button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="glass absolute left-1/2 top-13 z-20 w-[168px] -translate-x-1/2 rounded-[18px] p-1.5"
            style={{ animation: 'morphIn .38s cubic-bezier(.34,1.4,.5,1)' }}>
            {ITEMS.map(({ I, l, d }, n) => (
              <button key={l} onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12.5px]
                  transition-colors hover:bg-white/10"
                style={{ color: d ? ACC : undefined, animation: \`blurIn .4s cubic-bezier(.16,1,.3,1) both\`,
                  animationDelay: \`\${n * 38}ms\` }}>
                <I size={13} /> {l}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}`,
    android: SW('ContextMenu', `    var open by remember { mutableStateOf(false) }
    Box {
        IconButton(onClick = { open = true }, modifier = Modifier.size(44.dp)
            .clip(CircleShape).background(fg.copy(0.06f))) {
            Icon(Icons.Filled.MoreHoriz, null) }
        DropdownMenu(expanded = open, onDismissRequest = { open = false },
            offset = DpOffset(x = (-60).dp, y = 8.dp),
            shape = RoundedCornerShape(18.dp), containerColor = Color(0xFF1A1A1A)) {
            listOf("Duplicate" to Icons.Filled.ContentCopy, "Share" to Icons.Outlined.Share,
                "Remix glyph" to Icons.Filled.AutoAwesome, "Delete" to Icons.Outlined.Delete)
                .forEach { (l, ic) ->
                    DropdownMenuItem(text = { Text(l, fontSize = 12.5.sp,
                        color = if (l == "Delete") Accent else fg) },
                        leadingIcon = { Icon(ic, null, Modifier.size(13.dp)) },
                        onClick = { open = false })
                }
        }
    }`),
    ios: IOS('ContextMenu', `    var body: some View {
        Menu {
            Button { } label: { Label("Duplicate", systemImage: "doc.on.doc") }
            Button { } label: { Label("Share", systemImage: "square.and.arrow.up") }
            Button { } label: { Label("Remix glyph", systemImage: "sparkles") }
            Button(role: .destructive) { } label: { Label("Delete", systemImage: "trash") }
        } label: {
            Image(systemName: "ellipsis").font(.system(size: 16))
                .frame(width: 44, height: 44)
                .background(.ultraThinMaterial, in: Circle())
                .overlay(Circle().strokeBorder(.primary.opacity(0.15), lineWidth: 0.5))
        }
        .menuStyle(.button).menuIndicator(.hidden)
        .tint(.primary)
    }`),
  },
];

import { MORE } from './ccode2';
import { KIT_COMPONENTS } from '../kit/registry';
const DEPRECATED_LEGACY = new Set(['switch', 'slider', 'keypad', 'goo', 'swap', 'cart', 'chat']);
const CLEAN_BASE = BASE.filter((item) => !DEPRECATED_LEGACY.has(item.id));
const CLEAN_MORE = MORE.filter((item) => !DEPRECATED_LEGACY.has(item.id));
const KIT_CODES: CCode[] = KIT_COMPONENTS.map(({ id, title, desc, web, android, ios }) => ({ id, title, desc, h: '', web, android, ios }));

export const COMPONENTS: CCode[] = Array.from(
  new Map([...CLEAN_MORE, ...CLEAN_BASE, ...KIT_CODES].map((item) => [item.id, item])).values()
);
export const COMPONENT_COUNT = COMPONENTS.length;
