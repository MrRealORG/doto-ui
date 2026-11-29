import type { WCode } from './wcode';

export const MORE_WIDGETS: WCode[] = [
  {
    id: 'matrix', title: 'Glyph Matrix', desc: 'Paint LED dots with your pointer', span: 'sm:col-span-2',
    web: `const N = 11;
export function GlyphMatrix() {
  const [cells, setCells] = useState<boolean[]>(() => Array(N * N).fill(false));
  const box = useRef<HTMLDivElement>(null), mode = useRef<boolean | null>(null);
  const at = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * N), y = Math.floor(((e.clientY - r.top) / r.height) * N);
    return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1;
  };
  const paint = (i: number) => {
    if (i < 0 || mode.current == null) return;
    setCells((c) => (c[i] === mode.current ? c : c.map((v, k) => (k === i ? mode.current! : v))));
  };
  return (
    <div ref={box} className="grid touch-none gap-[5px] rounded-[20px] bg-[#060606] p-3"
      style={{ gridTemplateColumns: \`repeat(\${N}, 1fr)\`, width: 214 }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const i = at(e); if (i >= 0) { mode.current = !cells[i]; paint(i); } }}
      onPointerMove={(e) => paint(at(e))} onPointerUp={() => (mode.current = null)}>
      {cells.map((on, i) => (
        <span key={i} className="aspect-square rounded-full transition-all duration-200"
          style={{ background: on ? '#ff1f2c' : '#ffffff1a', boxShadow: on ? '0 0 8px #ff1f2c' : 'none',
            transform: on ? 'scale(1.08)' : 'scale(.82)' }} />
      ))}
    </div>
  );
}`,
    android: `@Composable
fun GlyphMatrix(n: Int = 11) {
    val cells = remember { mutableStateListOf<Boolean>().apply { repeat(n * n) { add(false) } } }
    var mode by remember { mutableStateOf<Boolean?>(null) }
    var size by remember { mutableStateOf(IntSize.Zero) }
    fun idx(p: Offset): Int { val x = (p.x / size.width * n).toInt(); val y = (p.y / size.height * n).toInt()
        return if (x in 0 until n && y in 0 until n) y * n + x else -1 }
    Box(Modifier.width(214.dp).aspectRatio(1f).clip(RoundedCornerShape(20.dp)).background(Color(0xFF060606))
        .onSizeChanged { size = it }.padding(12.dp)
        .pointerInput(Unit) { detectDragGestures(onDragStart = { p -> idx(p).takeIf { it >= 0 }?.let { mode = !cells[it]; cells[it] = mode!! } },
            onDragEnd = { mode = null }) { c, _ -> idx(c.position).takeIf { it >= 0 && mode != null }?.let { cells[it] = mode!! } } }) {
        LazyVerticalGrid(GridCells.Fixed(n), userScrollEnabled = false, verticalArrangement = Arrangement.spacedBy(5.dp),
            horizontalArrangement = Arrangement.spacedBy(5.dp)) {
            items(n * n) { i -> val s by animateFloatAsState(if (cells[i]) 1.08f else 0.82f, spring(0.5f))
                Box(Modifier.aspectRatio(1f).scale(s).clip(CircleShape).background(if (cells[i]) Accent else Color.White.copy(0.1f))) } }
    }
}`,
    ios: `struct GlyphMatrix: View {
    let n = 11
    @State private var cells = Array(repeating: false, count: 121)
    @State private var mode: Bool? = nil
    var body: some View {
        GeometryReader { g in
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 5), count: n), spacing: 5) {
                ForEach(0..<n*n, id: \\.self) { i in
                    Circle().fill(cells[i] ? .red : .white.opacity(0.1))
                        .shadow(color: cells[i] ? .red : .clear, radius: 4)
                        .scaleEffect(cells[i] ? 1.08 : 0.82)
                        .animation(.spring(duration: 0.25, bounce: 0.4), value: cells[i])
                }
            }
            .padding(12).background(Color(white: 0.02), in: RoundedRectangle(cornerRadius: 20))
            .gesture(DragGesture(minimumDistance: 0).onChanged { v in
                let x = Int(v.location.x / g.size.width * CGFloat(n)), y = Int(v.location.y / g.size.height * CGFloat(n))
                guard (0..<n).contains(x), (0..<n).contains(y) else { return }
                let i = y * n + x
                if mode == nil { mode = !cells[i] }
                cells[i] = mode!
            }.onEnded { _ in mode = nil })
        }.frame(width: 214, height: 214)
        .sensoryFeedback(.selection, trigger: cells)
    }
}`,
  },
  {
    id: 'ecg', title: 'Heart Rate', desc: 'Scrolling ECG synced to the BPM', span: '',
    web: `const BEAT = (o: number) => \`L\${o+14},30 L\${o+18},26 L\${o+22},30 L\${o+28},30 L\${o+31},37 L\${o+35},5 L\${o+39},49 L\${o+43},30 L\${o+52},30 L\${o+56},25 L\${o+60},30\`;
export function HeartRate({ bpm = 72 }) {
  const d = \`M0,30 \${Array.from({ length: 10 }, (_, i) => BEAT(i * 60)).join(' ')}\`;
  return (
    <div className="glass w-[236px] rounded-3xl p-4">
      <div className="flex justify-between">
        <div><span className="font-mono text-[10px] uppercase tracking-[.28em] opacity-45">Heart rate</span>
          <div className="font-dot text-[36px]">{bpm}<small className="ml-1 text-sm opacity-50">bpm</small></div></div>
        <Heart fill="#ff1f2c" color="#ff1f2c" className="animate-pulse" />
      </div>
      <div className="relative mt-3 h-[54px] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_88%,transparent)]">
        <svg width="600" height="54" className="absolute left-0 top-0"
          style={{ animation: \`ecg \${(60 / bpm) * 2}s linear infinite\` }}>
          <path d={d} fill="none" stroke="#ff1f2c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
/* @keyframes ecg { to { transform: translateX(-120px) } }  — two beats per loop = seamless */`,
    android: `@Composable
fun HeartRate(bpm: Int = 72) {
    val shift by rememberInfiniteTransition().animateFloat(0f, -120f,
        infiniteRepeatable(tween((60000f / bpm * 2).toInt(), easing = LinearEasing)))
    Column(Modifier.width(236.dp).clip(RoundedCornerShape(24.dp)).background(fg.copy(0.07f)).padding(16.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Column { Text("HEART RATE", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
                Text("$bpm bpm", fontFamily = DotMatrix, fontSize = 36.sp) }
            Icon(Icons.Filled.Favorite, null, tint = Accent) }
        Canvas(Modifier.fillMaxWidth().height(54.dp).padding(top = 12.dp).clipToBounds()) {
            val p = Path().apply { moveTo(shift, 30f); for (i in 0 until 10) { val o = shift + i * 60f
                lineTo(o + 14, 30f); lineTo(o + 18, 26f); lineTo(o + 22, 30f); lineTo(o + 28, 30f); lineTo(o + 31, 37f)
                lineTo(o + 35, 5f); lineTo(o + 39, 49f); lineTo(o + 43, 30f); lineTo(o + 52, 30f); lineTo(o + 56, 25f); lineTo(o + 60, 30f) } }
            drawPath(p, Accent, style = Stroke(3f, cap = StrokeCap.Round, join = StrokeJoin.Round))
        }
    }
}`,
    ios: `struct HeartRate: View {
    var bpm = 72
    @State private var shift: CGFloat = 0
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack { VStack(alignment: .leading) {
                Text("HEART RATE").font(.system(size: 10)).tracking(2.8).opacity(0.45)
                Text("\\(bpm) bpm").font(.custom("DotGothic16", size: 36)) }
                Spacer(); Image(systemName: "heart.fill").foregroundStyle(.red).symbolEffect(.pulse) }
            ECG().stroke(.red, style: StrokeStyle(lineWidth: 1.8, lineCap: .round, lineJoin: .round))
                .frame(width: 600, height: 54).offset(x: shift)
                .frame(width: 204, alignment: .leading).clipped()
                .mask(LinearGradient(colors: [.clear, .black, .black, .clear], startPoint: .leading, endPoint: .trailing))
                .onAppear { withAnimation(.linear(duration: 120.0 / Double(bpm)).repeatForever(autoreverses: false)) { shift = -120 } }
        }
        .padding(16).frame(width: 236).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
    }
}`,
  },
  {
    id: 'world', title: 'World Clock', desc: 'Three zones with day / night dots', span: '',
    web: `const ZONES = [['Tokyo', 'Asia/Tokyo'], ['London', 'Europe/London'], ['New York', 'America/New_York']];
export function WorldClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  return (
    <div className="glass w-[236px] overflow-hidden rounded-3xl">
      {ZONES.map(([city, tz], i) => {
        const hr = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: tz }).format(now) % 24;
        const day = hr >= 6 && hr < 19;
        return (
          <div key={city} className="flex items-center justify-between px-4 py-3" style={i ? { borderTop: '.5px solid #ffffff1c' } : undefined}>
            <div className="flex items-center gap-2.5">
              <span className="size-2 rounded-full" style={{ background: day ? '#ff1f2c' : '#ffffff40', boxShadow: day ? '0 0 8px #ff1f2c' : 'none' }} />
              <span className="text-[13px] font-medium">{city}</span>
            </div>
            <span className="font-dot text-[22px] tabular-nums">{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz })}</span>
          </div>
        );
      })}
    </div>
  );
}`,
    android: `@Composable
fun WorldClock() {
    var now by remember { mutableStateOf(Instant.now()) }
    LaunchedEffect(Unit) { while (true) { delay(1000); now = Instant.now() } }
    val zones = listOf("Tokyo" to "Asia/Tokyo", "London" to "Europe/London", "New York" to "America/New_York")
    Column(Modifier.width(236.dp).clip(RoundedCornerShape(24.dp)).background(fg.copy(0.07f))) {
        zones.forEachIndexed { i, (city, tz) ->
            val t = now.atZone(ZoneId.of(tz)); val day = t.hour in 6..18
            if (i > 0) HorizontalDivider(thickness = 0.5.dp, color = fg.copy(0.11f))
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(8.dp).clip(CircleShape).background(if (day) Accent else fg.copy(0.25f)))
                Text(city, Modifier.weight(1f).padding(start = 10.dp), fontSize = 13.sp, fontWeight = FontWeight.Medium)
                Text("%02d:%02d".format(t.hour, t.minute), fontFamily = DotMatrix, fontSize = 22.sp) }
        }
    }
}`,
    ios: `struct WorldClock: View {
    let zones = [("Tokyo", "Asia/Tokyo"), ("London", "Europe/London"), ("New York", "America/New_York")]
    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            VStack(spacing: 0) {
                ForEach(zones.indices, id: \\.self) { i in
                    let tz = TimeZone(identifier: zones[i].1)!
                    var cal = Calendar.current; let _ = cal.timeZone = tz
                    let hr = cal.component(.hour, from: ctx.date), day = (6..<19).contains(hr)
                    HStack {
                        Circle().fill(day ? .red : .primary.opacity(0.25)).frame(width: 8)
                        Text(zones[i].0).font(.system(size: 13, weight: .medium))
                        Spacer()
                        Text(ctx.date, format: .dateTime.hour().minute().timeZone(tz)).font(.custom("DotGothic16", size: 22)).monospacedDigit()
                    }.padding(.horizontal, 16).padding(.vertical, 12)
                    if i < zones.count - 1 { Divider().opacity(0.3) }
                }
            }
        }
        .frame(width: 236).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
    }
}`,
  },
  {
    id: 'stocks', title: 'Ticker', desc: 'Live random-walk sparkline', span: '',
    web: `export function Ticker() {
  const [pts, setPts] = useState<number[]>(() => { let v = 100; return Array.from({ length: 32 }, () => (v += (Math.random() - .46) * 3)); });
  useEffect(() => { const id = setInterval(() => setPts((p) => [...p.slice(1), p[p.length - 1] + (Math.random() - .46) * 3]), 900); return () => clearInterval(id); }, []);
  const min = Math.min(...pts), max = Math.max(...pts), up = pts.at(-1)! >= pts[0];
  const y = (v: number) => 4 + (1 - (v - min) / (max - min || 1)) * 44;
  return (
    <div className="glass w-[236px] rounded-3xl p-4">
      <div className="flex justify-between">
        <div><span className="font-mono text-[10px] uppercase tracking-[.28em] opacity-45">DOTO · Doto Labs</span>
          <div className="font-dot text-[30px] tabular-nums">{pts.at(-1)!.toFixed(2)}</div></div>
        <span className={\`h-fit rounded-full px-2 py-1 font-mono text-[9.5px] \${up ? 'bg-[#ff1f2c24] text-[#ff1f2c]' : 'bg-white/10'}\`}>
          {(((pts.at(-1)! - pts[0]) / pts[0]) * 100).toFixed(2)}%</span>
      </div>
      <svg viewBox="0 0 200 52" className="mt-3 w-full overflow-visible">
        <polyline fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke={up ? '#ff1f2c' : '#ffffff88'}
          points={pts.map((v, i) => \`\${(i / (pts.length - 1)) * 200},\${y(v)}\`).join(' ')} />
      </svg>
    </div>
  );
}`,
    android: `@Composable
fun Ticker() {
    val pts = remember { mutableStateListOf<Float>().apply { var v = 100f; repeat(32) { v += (Random.nextFloat() - .46f) * 3; add(v) } } }
    LaunchedEffect(Unit) { while (true) { delay(900); pts.removeAt(0); pts.add(pts.last() + (Random.nextFloat() - .46f) * 3) } }
    val up = pts.last() >= pts.first()
    Column(Modifier.width(236.dp).clip(RoundedCornerShape(24.dp)).background(fg.copy(0.07f)).padding(16.dp)) {
        Text("DOTO · DOTO LABS", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
        Text("%.2f".format(pts.last()), fontFamily = DotMatrix, fontSize = 30.sp)
        Canvas(Modifier.fillMaxWidth().height(52.dp).padding(top = 12.dp)) {
            val mn = pts.min(); val mx = pts.max()
            val path = Path().apply { pts.forEachIndexed { i, v -> val x = i / 31f * size.width; val y = 4 + (1 - (v - mn) / (mx - mn + 1e-4f)) * (size.height - 8)
                if (i == 0) moveTo(x, y) else lineTo(x, y) } }
            drawPath(path, if (up) Accent else Color.White.copy(0.5f), style = Stroke(4f, cap = StrokeCap.Round, join = StrokeJoin.Round))
        }
    }
}`,
    ios: `struct Ticker: View {
    @State private var pts: [Double] = { var v = 100.0; return (0..<32).map { _ in v += (.random(in: 0...1) - 0.46) * 3; return v } }()
    let timer = Timer.publish(every: 0.9, on: .main, in: .common).autoconnect()
    var body: some View {
        let up = pts.last! >= pts.first!
        VStack(alignment: .leading, spacing: 10) {
            Text("DOTO · DOTO LABS").font(.system(size: 10)).tracking(2.8).opacity(0.45)
            Text(String(format: "%.2f", pts.last!)).font(.custom("DotGothic16", size: 30)).contentTransition(.numericText())
            Chart(Array(pts.enumerated()), id: \\.offset) { LineMark(x: .value("t", $0.offset), y: .value("p", $0.element)) }
                .chartXAxis(.hidden).chartYAxis(.hidden).chartYScale(domain: .automatic(includesZero: false))
                .foregroundStyle(up ? .red : .primary.opacity(0.5)).frame(height: 52)
        }
        .padding(16).frame(width: 236).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
        .onReceive(timer) { _ in withAnimation(.easeOut(duration: 0.6)) { pts.removeFirst(); pts.append(pts.last! + (.random(in: 0...1) - 0.46) * 3) } }
    }
}`,
  },
  {
    id: 'sleep', title: 'Sleep', desc: 'Dot-matrix hypnogram — stages as lit dots', span: '',
    web: `const STAGES = [0, 1, 2, 3, 3, 3, 2, 2, 1, 2, 3, 3, 2, 2, 1, 2, 2, 1, 1, 2, 1, 0, 1, 0];
const NAMES = ['Awake', 'REM', 'Light', 'Deep'];
export function SleepMatrix() {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 150); return () => clearTimeout(t); }, []);
  return (
    <div className="glass w-[256px] rounded-3xl p-4">
      <div className="flex justify-between">
        <div><span className="font-mono text-[10px] uppercase tracking-[.28em] opacity-45">Sleep</span>
          <div className="font-dot text-[28px]">7<small className="text-sm opacity-50">h </small>24<small className="text-sm opacity-50">m</small></div></div>
        <Moon className="text-[#ff1f2c]" />
      </div>
      <div className="mt-3 flex gap-2">
        <div className="flex flex-col justify-between">{NAMES.map((n) => <span key={n} className="font-mono text-[6.5px] uppercase opacity-35">{n}</span>)}</div>
        <div className="grid flex-1 gap-[5px]" style={{ gridTemplateColumns: \`repeat(\${STAGES.length}, 1fr)\` }}>
          {[0, 1, 2, 3].map((r) => STAGES.map((s, c) => {
            const lit = s === r;
            return <span key={\`\${r}-\${c}\`} className="aspect-square rounded-full"
              style={{ background: lit ? (r === 3 ? '#ff1f2c' : '#fff') : '#ffffff17', opacity: lit ? (on ? .85 : 0) : 1,
                transform: lit && !on ? 'scale(0)' : 'scale(1)',
                transition: \`opacity .5s \${c * 35}ms, transform .5s cubic-bezier(.34,1.4,.5,1) \${c * 35}ms\` }} />;
          }))}
        </div>
      </div>
    </div>
  );
}`,
    android: `@Composable
fun SleepMatrix() {
    val stages = listOf(0,1,2,3,3,3,2,2,1,2,3,3,2,2,1,2,2,1,1,2,1,0,1,0)
    var on by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { delay(150); on = true }
    Column(Modifier.width(256.dp).clip(RoundedCornerShape(24.dp)).background(fg.copy(0.07f)).padding(16.dp)) {
        Text("SLEEP", fontSize = 10.sp, letterSpacing = 2.8.sp, color = fg.copy(0.45f))
        Text("7h 24m", fontFamily = DotMatrix, fontSize = 28.sp)
        Column(Modifier.padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
            repeat(4) { r -> Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                stages.forEachIndexed { c, s -> val lit = s == r
                    val a by animateFloatAsState(if (lit && !on) 0f else 1f, tween(500, c * 35))
                    Box(Modifier.weight(1f).aspectRatio(1f).scale(a).clip(CircleShape)
                        .background(if (lit) (if (r == 3) Accent else Color.White.copy(0.85f)) else Color.White.copy(0.09f))) } } }
        }
    }
}`,
    ios: `struct SleepMatrix: View {
    let stages = [0,1,2,3,3,3,2,2,1,2,3,3,2,2,1,2,2,1,1,2,1,0,1,0]
    @State private var on = false
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack { VStack(alignment: .leading) {
                Text("SLEEP").font(.system(size: 10)).tracking(2.8).opacity(0.45)
                Text("7h 24m").font(.custom("DotGothic16", size: 28)) }
                Spacer(); Image(systemName: "moon.fill").foregroundStyle(.red).symbolEffect(.breathe) }
            VStack(spacing: 5) {
                ForEach(0..<4, id: \\.self) { r in
                    HStack(spacing: 5) { ForEach(stages.indices, id: \\.self) { c in
                        let lit = stages[c] == r
                        Circle().fill(lit ? (r == 3 ? Color.red : .white.opacity(0.85)) : .white.opacity(0.09))
                            .scaleEffect(lit && !on ? 0 : 1)
                            .animation(.spring(duration: 0.5, bounce: 0.35).delay(Double(c) * 0.035), value: on)
                    } }
                }
            }
        }
        .padding(16).frame(width: 256).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
        .onAppear { on = true }
    }
}`,
  },
];
