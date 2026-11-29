export interface WCode {
  id: string;
  title: string;
  desc: string;
  span: string;
  web: string;
  android: string;
  ios: string;
}

const SPAN_2 = '';
const SPAN_3 = '';
const SPAN_WIDE = 'sm:col-span-2';

export const WIDGETS: WCode[] = [
  {
    id: 'clock-glyph', title: 'Glyph Clock', desc: 'Live analog time — 60-dot dial with a red sweep', span: SPAN_2,
    web: `export function GlyphClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = now.getSeconds() / 60, m = now.getMinutes() / 60;
  const h = (now.getHours() % 12) / 12 + m / 12;
  return (
    <svg viewBox="0 0 160 160" className="size-40">
      {Array.from({ length: 60 }).map((_, i) => {
        const a = (i / 60) * Math.PI * 2, big = i % 5 === 0;
        const r = big ? 66 : 70;
        return <circle key={i} cx={80 + Math.sin(a) * r} cy={80 - Math.cos(a) * r}
          r={big ? 2.6 : 1.2} fill="currentColor" opacity={big ? 0.9 : 0.4} />;
      })}
      <line x1="80" y1="80" x2={80 + Math.sin(h * 6.283) * 36} y2={80 - Math.cos(h * 6.283) * 36}
        stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <line x1="80" y1="80" x2={80 + Math.sin(m * 6.283) * 52} y2={80 - Math.cos(m * 6.283) * 52}
        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="80" y1="86" x2={80 + Math.sin(s * 6.283) * 58} y2={86 - Math.cos(s * 6.283) * 62}
        stroke="#ff1f2c" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="80" cy="80" r="4" fill="#ff1f2c" />
    </svg>
  );
}`,
    android: `@Composable
fun GlyphClock() {
    var now by remember { mutableStateOf(LocalTime.now()) }
    LaunchedEffect(Unit) { while (true) { now = LocalTime.now(); delay(1000) } }
    Canvas(Modifier.size(160.dp)) {
        repeat(60) { i ->
            val a = Math.toRadians((i / 60f) * 360.0)
            val big = i % 5 == 0
            val r = if (big) 66f else 70f
            drawCircle(fg, radius = if (big) 2.6f else 1.2f,
                center = Offset(80f + sin(a).toFloat() * r, 80f - cos(a).toFloat() * r))
        }
        drawLine(fg, center, polar(center, now.hour % 12 / 12f, 36f), 5f)
        drawLine(fg, center, polar(center, now.minute / 60f, 52f), 3f)
        drawLine(accent, center + Offset(0f, 6f), polar(center, now.second / 60f, 58f), 1.5f)
        drawCircle(accent, 4f, center)
    }
}`,
    ios: `struct GlyphClock: View {
    @State private var now = Date()
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    var body: some View {
        ZStack {
            ForEach(0..<60) { i in
                Circle()
                    .frame(width: i % 5 == 0 ? 5 : 2.5)
                    .offset(y: -70)
                    .rotationEffect(.degrees(Double(i) * 6))
                    .opacity(i % 5 == 0 ? 0.9 : 0.4)
            }
            Hand(length: 36, width: 5).rotationEffect(.degrees(hourAngle(now)))
            Hand(length: 52, width: 3).rotationEffect(.degrees(minuteAngle(now)))
            Hand(length: 58, width: 1.5).foregroundStyle(.red)
                .rotationEffect(.degrees(secondAngle(now)))
            Circle().fill(.red).frame(width: 8)
        }
        .onReceive(timer) { now = $0 }
    }
}`,
  },
  {
    id: 'clock-dot', title: 'N-Dot Digital', desc: 'Dot-matrix readout with blinking colon', span: SPAN_2,
    web: `export function DotClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <div className="font-dot text-5xl tracking-wider">
      {pad(now.getHours())}
      <span className="animate-pulse text-[#ff1f2c]">:</span>
      {pad(now.getMinutes())}
      <div className="mt-2 flex gap-1">
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} className={"size-1 rounded-full " +
            (i < Math.floor(now.getSeconds() / 2.5) ? "bg-[#ff1f2c]" : "bg-current opacity-20")} />
        ))}
      </div>
    </div>
  );
}`,
    android: `@Composable
fun DotClock() {
    var now by remember { mutableStateOf(LocalTime.now()) }
    LaunchedEffect(Unit) { while (true) { now = LocalTime.now(); delay(1000) } }
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text("%02d:%02d".format(now.hour, now.minute),
            fontFamily = DotMatrix, fontSize = 48.sp, color = Color.White)
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            repeat(24) { i ->
                val on = i < now.second / 2.5f
                Box(Modifier.size(4.dp).clip(CircleShape)
                    .background(if (on) Accent else Color.White.copy(alpha = 0.2f)))
            }
        }
    }
}`,
    ios: `struct DotClock: View {
    @State private var now = Date()
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    var body: some View {
        VStack(spacing: 10) {
            Text(now, format: .dateTime.hour().minute())
                .font(.custom("DotGothic16", size: 48))
            HStack(spacing: 4) {
                ForEach(0..<24) { i in
                    Circle().frame(width: 4)
                        .opacity(Double(i) < second(now) / 2.5 ? 1 : 0.2)
                        .foregroundStyle(.red)
                }
            }
        }
        .onReceive(timer) { now = $0 }
    }
}`,
  },
  {
    id: 'weather', title: 'Weather', desc: 'Rotating sun rays, drifting cloud, 8-hour dots', span: SPAN_2,
    web: `export function WeatherGlyph({ temp = 24, hours = [18,19,21,24,26,27,25,22] }) {
  return (
    <div className="flex items-center gap-5">
      <div className="relative">
        <Sun size={56} strokeWidth={1.5} className="animate-[spin_16s_linear_infinite]" />
        <Cloud size={30} className="absolute -right-2 -bottom-1 animate-pulse" fill="currentColor" />
      </div>
      <div>
        <div className="font-dot text-5xl">{temp}°</div>
        <div className="text-xs opacity-60 tracking-widest">PARTLY CLOUDY</div>
        <svg width="120" height="26" className="mt-2">
          <polyline fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4"
            points={hours.map((t, i) => (i * 16 + 6) + "," + (24 - (t - 16) * 1.8)).join(' ')} />
          {hours.map((t, i) => (
            <circle key={i} cx={i * 16 + 6} cy={24 - (t - 16) * 1.8} r={i === 3 ? 3.5 : 2}
              fill={i === 3 ? '#ff1f2c' : 'currentColor'} />
          ))}
        </svg>
      </div>
    </div>
  );
}`,
    android: `@Composable
fun WeatherGlyph(temp: Int = 24, hours: List<Int> = listOf(18,19,21,24,26,27,25,22)) {
    val ticks = rememberInfiniteTransition().animateFloat(0f, 360f,
        infiniteRepeatable(tween(16000, easing = LinearEasing)))
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(20.dp)) {
        Icon(Icons.Outlined.WbSunny, null, Modifier.size(56.dp).rotate(ticks.value))
        Column {
            Text("$temp°", fontFamily = DotMatrix, fontSize = 48.sp)
            Text("PARTLY CLOUDY", fontSize = 11.sp, letterSpacing = 2.sp)
            Canvas(Modifier.width(120.dp).height(26.dp).padding(top = 8.dp)) {
                hours.forEachIndexed { i, t ->
                    drawCircle(if (i == 3) Accent else fg, if (i == 3) 3.5f else 2f,
                        Offset(i * 16f + 6f, 24f - (t - 16) * 1.8f))
                }
            }
        }
    }
}`,
    ios: `struct WeatherGlyph: View {
    var hours = [18, 19, 21, 24, 26, 27, 25, 22]
    @State private var spin = false
    var body: some View {
        HStack(spacing: 20) {
            Image(systemName: "sun.max")
                .font(.system(size: 44))
                .rotationEffect(.degrees(spin ? 360 : 0))
                .animation(.linear(duration: 16).repeatForever(autoreverses: false), value: spin)
                .onAppear { spin = true }
            VStack(alignment: .leading) {
                Text("24°").font(.custom("DotGothic16", size: 48))
                Text("PARTLY CLOUDY").font(.caption2).tracking(2).opacity(0.6)
                Path { p in
                    for (i, t) in hours.enumerated() {
                        let pt = CGPoint(x: i * 16 + 6, y: 24 - CGFloat(t - 16) * 1.8)
                        i == 0 ? p.move(to: pt) : p.addLine(to: pt)
                    }
                }.stroke(.primary.opacity(0.4))
            }
        }
    }
}`,
  },
  {
    id: 'battery', title: 'Battery Glyph', desc: 'Charge ring with flickering bolt', span: SPAN_2,
    web: `export function BatteryGlyph({ level = 78, charging = true }) {
  const C = 2 * Math.PI * 44;
  return (
    <div className="relative grid place-items-center">
      <svg viewBox="0 0 100 100" className="size-32 -rotate-90">
        <circle cx="50" cy="50" r="44" fill="none" strokeWidth="6"
          stroke="currentColor" opacity="0.12" />
        <circle cx="50" cy="50" r="44" fill="none" stroke="#ff1f2c" strokeWidth="6"
          strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - level / 100)}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)' }} />
      </svg>
      <div className="absolute text-center">
        <Zap size={20} className={charging ? 'animate-pulse mx-auto' : 'mx-auto opacity-40'} fill="#ff1f2c" color="#ff1f2c" />
        <div className="font-dot text-3xl mt-1">{level}%</div>
      </div>
    </div>
  );
}`,
    android: `@Composable
fun BatteryGlyph(level: Int = 78, charging: Boolean = true) {
    val anim by animateFloatAsState(level / 100f, tween(1000, easing = FastOutSlowInEasing))
    Box(contentAlignment = Alignment.Center) {
        Canvas(Modifier.size(128.dp)) {
            drawArc(fg.copy(alpha = 0.12f), 0f, 360f, false, style = Stroke(6.dp.toPx(), cap = StrokeCap.Round))
            drawArc(Accent, -90f, 360f * anim, false, style = Stroke(6.dp.toPx(), cap = StrokeCap.Round))
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Icons.Filled.Bolt, null, tint = Accent,
                modifier = Modifier.alpha(if (charging) 1f else 0.4f))
            Text("$level%", fontFamily = DotMatrix, fontSize = 28.sp)
        }
    }
}`,
    ios: `struct BatteryGlyph: View {
    var level: Double = 0.78
    var charging = true
    var body: some View {
        ZStack {
            Circle().stroke(.primary.opacity(0.12), lineWidth: 6)
            Circle()
                .trim(from: 0, to: level)
                .stroke(.red, style: StrokeStyle(lineWidth: 6, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .animation(.easeOut(duration: 1), value: level)
            VStack(spacing: 4) {
                Image(systemName: "bolt.fill").foregroundStyle(.red)
                    .opacity(charging ? 1 : 0.4)
                    .symbolEffect(.pulse, isActive: charging)
                Text("78%").font(.custom("DotGothic16", size: 28))
            }
        }
        .frame(width: 128, height: 128)
    }
}`,
  },
  {
    id: 'music', title: 'Now Playing', desc: 'Spinning disc, live EQ, scrub progress', span: SPAN_WIDE,
    web: `export function NowPlaying() {
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(48);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((v) => (v + 1) % 212), 1000);
    return () => clearInterval(id);
  }, [playing]);
  return (
    <div className="w-full flex items-center gap-4 px-2">
      <Disc3 size={54} strokeWidth={1.2} className={playing ? "animate-[spin_3s_linear_infinite]" : "opacity-40"} />
      <div className="flex-1 min-w-0">
        <div className="font-dot text-lg truncate">glyph — doto.play()</div>
        <div className="text-[11px] tracking-[.25em] opacity-50">LED ARRAY · SIDE A</div>
        <div className="h-1 rounded bg-current/10 mt-2">
          <div className="h-full rounded bg-[#ff1f2c] transition-all duration-700" style={{ width: (t / 212 * 100) + '%' }} />
        </div>
      </div>
      <div className="flex items-end gap-[3px] h-6">
        {[0,1,2,3,4].map((i) => (
          <span key={i} className="w-[3px] rounded bg-[#ff1f2c]" style={{
            height: '100%', animation: playing ? 'eq 0.9s ease-in-out ' + (i * 0.12) + 's infinite' : 'none',
            transform: 'scaleY(.3)', transformOrigin: 'bottom' }} />
        ))}
      </div>
      <button onClick={() => setPlaying(!playing)} className="grid place-items-center size-11 rounded-full bg-[#ff1f2c] text-black">
        {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
      </button>
    </div>
  );
}`,
    android: `@Composable
fun NowPlaying() {
    var playing by remember { mutableStateOf(true) }
    var sec by remember { mutableIntStateOf(48) }
    LaunchedEffect(playing) { while (playing) { delay(1000); sec = (sec + 1) % 212 } }
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Icon(Icons.Outlined.Album, null, Modifier.size(54.dp))
        Column(Modifier.weight(1f)) {
            Text("glyph — doto.play()", fontFamily = DotMatrix, fontSize = 18.sp, maxLines = 1)
            Text("LED ARRAY · SIDE A", fontSize = 10.sp, letterSpacing = 3.sp, color = fg.copy(0.5f))
            LinearProgressIndicator(progress = { sec / 212f }, color = Accent,
                modifier = Modifier.fillMaxWidth().padding(top = 8.dp))
        }
        IconButton(onClick = { playing = !playing },
            modifier = Modifier.size(44.dp).clip(CircleShape).background(Accent)) {
            Icon(if (playing) Icons.Filled.Pause else Icons.Filled.Play, null, tint = Color.Black)
        }
    }
}`,
    ios: `struct NowPlaying: View {
    @State private var playing = true
    @State private var sec: Double = 48
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    var body: some View {
        HStack(spacing: 14) {
            Image(systemName: "opticaldisc").font(.system(size: 44))
                .rotationEffect(.degrees(playing ? 360 : 0))
                .animation(.linear(duration: 3).repeatForever(autoreverses: false), value: playing)
            VStack(alignment: .leading, spacing: 4) {
                Text("glyph — doto.play()").font(.custom("DotGothic16", size: 18)).lineLimit(1)
                Text("LED ARRAY · SIDE A").font(.system(size: 10)).tracking(3).opacity(0.5)
                ProgressView(value: sec, total: 212).tint(.red)
            }
            Button { playing.toggle() } label: {
                Image(systemName: playing ? "pause.fill" : "play.fill")
                    .foregroundStyle(.black).frame(width: 44, height: 44)
                    .background(.red, in: Circle())
            }
        }
        .onReceive(timer) { _ in if playing { sec = sec.truncatingRemainder(dividingBy: 212) + 1 } }
    }
}`,
  },
  {
    id: 'steps', title: 'Steps', desc: 'Count-up ring toward a 10K goal', span: SPAN_2,
    web: `export function StepsRing({ steps = 7234, goal = 10000 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf: number; const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1400);
      setN(Math.round(steps * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [steps]);
  const C = 2 * Math.PI * 34;
  return (
    <div className="relative grid place-items-center">
      <svg viewBox="0 0 84 84" className="size-28 -rotate-90">
        <circle cx="42" cy="42" r="34" fill="none" strokeWidth="5" stroke="currentColor" opacity=".12" />
        <circle cx="42" cy="42" r="34" fill="none" stroke="#ff1f2c" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - n / goal)} />
      </svg>
      <div className="absolute text-center">
        <Footprints size={16} className="mx-auto opacity-70" />
        <div className="font-dot text-xl">{n.toLocaleString()}</div>
        <div className="text-[9px] tracking-widest opacity-50">/ {goal.toLocaleString()}</div>
      </div>
    </div>
  );
}`,
    android: `@Composable
fun StepsRing(steps: Int = 7234, goal: Int = 10000) {
    val anim = remember { Animatable(0f) }
    LaunchedEffect(steps) { anim.animateTo(steps / goal.toFloat(), tween(1400, easing = FastOutSlowInEasing)) }
    Box(contentAlignment = Alignment.Center) {
        CircularProgressIndicator(progress = { anim.value }, color = Accent,
            trackColor = fg.copy(0.12f), modifier = Modifier.size(112.dp))
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Icons.Outlined.DirectionsWalk, null)
            Text("%,d".format((steps * anim.value / (steps / goal.toFloat() / goal)).toInt().coerceAtMost(steps)),
                fontFamily = DotMatrix, fontSize = 20.sp)
        }
    }
}`,
    ios: `struct StepsRing: View {
    var steps = 7234; var goal = 10000
    @State private var shown = 0
    var body: some View {
        ZStack {
            Circle().stroke(.primary.opacity(0.12), lineWidth: 5).frame(width: 96)
            Circle().trim(from: 0, to: Double(shown) / Double(goal))
                .stroke(.red, style: StrokeStyle(lineWidth: 5, lineCap: .round))
                .rotationEffect(.degrees(-90)).frame(width: 96)
            VStack {
                Image(systemName: "figure.walk").font(.caption)
                Text(shown.formatted()).font(.custom("DotGothic16", size: 20))
            }
        }
        .onAppear { withAnimation(.easeOut(duration: 1.4)) { shown = steps } }
    }
}`,
  },
  {
    id: 'compass', title: 'Compass', desc: 'Damped needle hunts magnetic north', span: SPAN_2,
    web: `export function CompassGlyph() {
  const [deg, setDeg] = useState(32);
  return (
    <button onClick={() => setDeg(Math.floor(Math.random() * 360))}
      className="relative grid place-items-center size-32 rounded-full border border-current/15">
      {['N','E','S','W'].map((d, i) => (
        <span key={d} className="absolute font-dot text-[10px] opacity-60"
          style={{ transform: 'rotate(' + (i * 90) + 'deg) translateY(-52px)' }}>{d}</span>
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <span key={i} className="absolute size-[3px] rounded-full bg-current opacity-25"
          style={{ transform: 'rotate(' + (i * 30) + 'deg) translateY(-42px)' }} />
      ))}
      <div className="absolute inset-0 grid place-items-center transition-transform duration-700"
        style={{ transform: 'rotate(' + deg + 'deg)', transitionTimingFunction: 'cubic-bezier(.34,1.56,.64,1)' }}>
        <Navigation2 size={40} fill="#ff1f2c" stroke="#ff1f2c" strokeWidth={1} />
      </div>
      <span className="absolute bottom-2 font-mono text-[10px] opacity-60">{deg}°</span>
    </button>
  );
}`,
    android: `@Composable
fun CompassGlyph() {
    var heading by remember { mutableFloatStateOf(32f) }
    val anim by animateFloatAsState(heading, spring(dampingRatio = 0.6f, stiffness = Spring.StiffnessLow))
    Box(Modifier.size(128.dp).clip(CircleShape).border(1.dp, fg.copy(0.15f), CircleShape)
        .clickable { heading = Random.nextInt(360).toFloat() }, contentAlignment = Alignment.Center) {
        listOf("N","E","S","W").forEachIndexed { i, d ->
            Text(d, fontFamily = DotMatrix, fontSize = 10.sp, color = fg.copy(0.6f),
                modifier = Modifier.rotate((i * 90).toFloat()).offset(y = (-52).dp))
        }
        Icon(Icons.Filled.Navigation, null, tint = Accent, modifier = Modifier.rotate(anim).size(40.dp))
        Text(anim.toInt().toString() + "°", fontSize = 10.sp, color = fg.copy(0.6f),
            modifier = Modifier.align(Alignment.BottomCenter).padding(8.dp))
    }
}`,
    ios: `struct CompassGlyph: View {
    @State private var deg = 32.0
    var body: some View {
        ZStack {
            Circle().stroke(.primary.opacity(0.15))
            ForEach(Array("NESW").enumerated(), id: \\.offset) { i, d in
                Text(String(d)).font(.custom("DotGothic16", size: 10)).opacity(0.6)
                    .offset(y: -52).rotationEffect(.degrees(Double(i) * 90))
            }
            Image(systemName: "location.north.fill").font(.title).foregroundStyle(.red)
                .rotationEffect(.degrees(deg))
                .animation(.spring(duration: 0.7, bounce: 0.4), value: deg)
            Text("\\(Int(deg))°").font(.caption2).opacity(0.6).offset(y: 46)
        }
        .frame(width: 128, height: 128)
        .onTapGesture { deg = Double.random(in: 0..<360) }
    }
}`,
  },
  {
    id: 'toggles', title: 'Quick Toggles', desc: 'Press-responsive glyph pills', span: SPAN_2,
    web: `const TOGGLES = [
  { id: 'wifi', icon: Wifi }, { id: 'bt', icon: Bluetooth },
  { id: 'torch', icon: Flashlight }, { id: 'dnd', icon: Moon },
];
export function QuickToggles() {
  const [on, setOn] = useState<string[]>(['wifi']);
  return (
    <div className="grid grid-cols-2 gap-3">
      {TOGGLES.map(({ id, icon: Icon }) => {
        const active = on.includes(id);
        return (
          <button key={id}
            onClick={() => setOn((s) => active ? s.filter((x) => x !== id) : [...s, id])}
            className={"grid place-items-center size-14 rounded-full transition-all duration-300 active:scale-90 " +
              (active ? 'bg-[#ff1f2c] text-black shadow-[0_8px_30px_-6px_#ff1f2c]'
                      : 'border border-current/20 hover:border-current/50')}>
            <Icon size={22} strokeWidth={1.8} className={active ? 'animate-pulse' : ''} />
          </button>
        );
      })}
    </div>
  );
}`,
    android: `@Composable
fun QuickToggles() {
    val icons = listOf(Icons.Outlined.Wifi, Icons.Outlined.Bluetooth,
        Icons.Outlined.FlashlightOn, Icons.Outlined.DarkMode)
    var active by remember { mutableStateOf(setOf(0)) }
    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        icons.forEachIndexed { i, icon ->
            val on = i in active
            Box(Modifier.size(56.dp).clip(CircleShape)
                .background(if (on) Accent else Color.Transparent)
                .border(1.dp, fg.copy(if (on) 0f else 0.2f), CircleShape)
                .clickable { active = if (on) active - i else active + i },
                contentAlignment = Alignment.Center) {
                Icon(icon, null, tint = if (on) Color.Black else fg)
            }
        }
    }
}`,
    ios: `struct QuickToggles: View {
    let icons = ["wifi", "bluetooth", "flashlight.on.fill", "moon.fill"]
    @State private var active: Set<Int> = [0]
    var body: some View {
        HStack(spacing: 12) {
            ForEach(icons.indices, id: \\.self) { i in
                let on = active.contains(i)
                Image(systemName: icons[i])
                    .foregroundStyle(on ? .black : .primary)
                    .frame(width: 56, height: 56)
                    .background(on ? Color.red : .clear, in: Circle())
                    .overlay(Circle().stroke(.primary.opacity(on ? 0 : 0.2)))
                    .scaleEffect(on ? 1.05 : 1)
                    .animation(.spring(duration: 0.35, bounce: 0.5), value: on)
                    .onTapGesture { on ? active.remove(i) : active.insert(i) }
            }
        }
    }
}`,
  },
  {
    id: 'screentime', title: 'Screen Time', desc: 'Weekly bars that re-roll on tap', span: SPAN_2,
    web: `const DAYS = ['M','T','W','T','F','S','S'];
export function ScreenTime() {
  const [bars, setBars] = useState([42, 68, 55, 80, 36, 92, 60]);
  return (
    <button onClick={() => setBars(bars.map(() => 20 + Math.floor(Math.random() * 80)))}
      className="flex items-end gap-2 h-28">
      {bars.map((h, i) => (
        <div key={i} className="flex flex-col items-center gap-1.5">
          <div className="w-3.5 rounded-full bg-current/15 relative overflow-hidden transition-all duration-700"
            style={{ height: h + 'px' }}>
            <div className={"absolute inset-x-0 bottom-0 rounded-full transition-all duration-700 " +
              (h === Math.max(...bars) ? 'bg-[#ff1f2c]' : 'bg-current')}
              style={{ height: '100%', opacity: h === Math.max(...bars) ? 1 : 0.55 }} />
          </div>
          <span className="font-mono text-[9px] opacity-40">{DAYS[i]}</span>
        </div>
      ))}
    </button>
  );
}`,
    android: `@Composable
fun ScreenTime(bars: List<Int> = listOf(42, 68, 55, 80, 36, 92, 60)) {
    var data by remember { mutableStateOf(bars) }
    Row(Modifier.height(112.dp).clickable { data = List(7) { Random.nextInt(20, 100) } },
        horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Bottom) {
        data.forEach { h ->
            val anim by animateIntAsState(h, tween(700))
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Box(Modifier.width(14.dp).height(anim.dp).clip(CircleShape)
                    .background(if (h == data.max()) Accent else fg.copy(0.55f)))
            }
        }
    }
}`,
    ios: `struct ScreenTime: View {
    @State private var bars = [42, 68, 55, 80, 36, 92, 60]
    var body: some View {
        HStack(alignment: .bottom, spacing: 8) {
            ForEach(bars.indices, id: \\.self) { i in
                Capsule()
                    .fill(bars[i] == bars.max() ? .red : .primary.opacity(0.55))
                    .frame(width: 14, height: CGFloat(bars[i]))
                    .animation(.spring(duration: 0.7), value: bars[i])
            }
        }
        .frame(height: 112)
        .onTapGesture { bars = bars.map { _ in .random(in: 20..<100) } }
    }
}`,
  },
  {
    id: 'calendar', title: 'Calendar', desc: 'Month grid with today ringed in red', span: SPAN_2,
    web: `export function CalendarGlyph() {
  const d = new Date();
  const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return (
    <div>
      <div className="font-dot text-sm tracking-widest text-center mb-2">
        {d.toLocaleString('en', { month: 'long' }).toUpperCase()} {d.getFullYear()}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px]">
        {Array.from({ length: first }).map((_, i) => <span key={'e' + i} />)}
        {Array.from({ length: days }).map((_, i) => (
          <span key={i} className={"grid place-items-center size-6 rounded-full " +
            (i + 1 === d.getDate() ? 'bg-[#ff1f2c] text-black font-bold' : 'opacity-55')}>
            {i + 1}
          </span>
        ))}
      </div>
    </div>
  );
}`,
    android: `@Composable
fun CalendarGlyph(now: LocalDate = LocalDate.now()) {
    val first = now.withDayOfMonth(1).dayOfWeek.value % 7
    val days = now.lengthOfMonth()
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(now.month.name + " " + now.year, fontFamily = DotMatrix, fontSize = 13.sp)
        LazyVerticalGrid(GridCells.Fixed(7), Modifier.padding(top = 8.dp).width(190.dp), userScrollEnabled = false) {
            items(first) { Box(Modifier.size(24.dp)) }
            items(days) { i ->
                val today = i + 1 == now.dayOfMonth
                Box(Modifier.size(24.dp).clip(CircleShape)
                    .background(if (today) Accent else Color.Transparent),
                    contentAlignment = Alignment.Center) {
                    Text((i + 1).toString(), fontSize = 10.sp,
                        color = if (today) Color.Black else fg.copy(0.55f))
                }
            }
        }
    }
}`,
    ios: `struct CalendarGlyph: View {
    let now = Date()
    var body: some View {
        let cal = Calendar.current
        let days = cal.range(of: .day, in: .month, for: now)!.count
        let today = cal.component(.day, from: now)
        VStack(spacing: 8) {
            Text(now.formatted(.dateTime.month(.wide).year()).uppercased())
                .font(.custom("DotGothic16", size: 13))
            LazyVGrid(columns: Array(repeating: GridItem(.fixed(24)), count: 7), spacing: 4) {
                ForEach(1...days, id: \\.self) { d in
                    Text("\\(d)").font(.system(size: 10, design: .monospaced))
                        .frame(width: 24, height: 24)
                        .background(d == today ? .red : .clear, in: Circle())
                        .foregroundStyle(d == today ? .black : .primary.opacity(0.55))
                }
            }
        }
    }
}`,
  },
  {
    id: 'timer', title: 'Focus Timer', desc: 'Depleting ring — start / pause / reset', span: SPAN_2,
    web: `export function FocusTimer({ total = 25 * 60 }) {
  const [left, setLeft] = useState(total);
  const [run, setRun] = useState(false);
  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => setLeft((v) => (v > 0 ? v - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [run]);
  const C = 2 * Math.PI * 40;
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="flex items-center gap-4">
      <button onClick={() => setRun(!run)} className="relative grid place-items-center">
        <svg viewBox="0 0 96 96" className="size-28 -rotate-90">
          <circle cx="48" cy="48" r="40" fill="none" strokeWidth="4" stroke="currentColor" opacity=".12" />
          <circle cx="48" cy="48" r="40" fill="none" stroke="#ff1f2c" strokeWidth="4" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - left / total)}
            style={{ transition: 'stroke-dashoffset 1s linear' }} />
        </svg>
        <span className="absolute font-dot text-xl">{mm}:{ss}</span>
      </button>
      <div className="flex flex-col gap-2">
        <button onClick={() => setRun(!run)} className="rounded-full bg-[#ff1f2c] text-black px-4 py-1.5 text-xs font-bold">
          {run ? 'PAUSE' : 'START'}
        </button>
        <button onClick={() => { setRun(false); setLeft(total); }}
          className="rounded-full border border-current/25 px-4 py-1.5 text-xs">RESET</button>
      </div>
    </div>
  );
}`,
    android: `@Composable
fun FocusTimer(total: Int = 1500) {
    var left by remember { mutableIntStateOf(total) }
    var run by remember { mutableStateOf(false) }
    LaunchedEffect(run) { while (run && left > 0) { delay(1000); left-- } }
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
        Box(contentAlignment = Alignment.Center) {
            CircularProgressIndicator(progress = { left / total.toFloat() }, color = Accent,
                trackColor = fg.copy(0.12f), modifier = Modifier.size(112.dp))
            Text("%02d:%02d".format(left / 60, left % 60), fontFamily = DotMatrix, fontSize = 20.sp)
        }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { run = !run }, colors = ButtonDefaults.buttonColors(Accent)) {
                Text(if (run) "PAUSE" else "START", color = Color.Black)
            }
            OutlinedButton(onClick = { run = false; left = total }) { Text("RESET") }
        }
    }
}`,
    ios: `struct FocusTimer: View {
    let total = 1500.0
    @State private var left = 1500.0
    @State private var run = false
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    var body: some View {
        HStack(spacing: 16) {
            ZStack {
                Circle().stroke(.primary.opacity(0.12), lineWidth: 4).frame(width: 96)
                Circle().trim(from: 0, to: left / total)
                    .stroke(.red, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                    .rotationEffect(.degrees(-90)).frame(width: 96)
                    .animation(.linear(duration: 1), value: left)
                Text(String(format: "%02.0f:%02.0f", left / 60, left.truncatingRemainder(dividingBy: 60)))
                    .font(.custom("DotGothic16", size: 20))
            }
            VStack(spacing: 8) {
                Button(run ? "PAUSE" : "START") { run.toggle() }
                    .buttonStyle(.borderedProminent).tint(.red)
                Button("RESET") { run = false; left = total }.buttonStyle(.bordered)
            }
        }
        .onReceive(timer) { _ in if run && left > 0 { left -= 1 } }
    }
}`,
  },
  {
    id: 'voice', title: 'Voice Memo', desc: 'Reactive waveform + recording state', span: SPAN_3,
    web: `export function VoiceMemo() {
  const [rec, setRec] = useState(true);
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!rec) return;
    const id = setInterval(() => setSec((v) => v + 1), 1000);
    return () => clearInterval(id);
  }, [rec]);
  return (
    <div className="w-full px-2">
      <div className="flex items-center gap-3">
        <button onClick={() => setRec(!rec)}
          className={"relative grid place-items-center size-11 rounded-full transition-colors " +
            (rec ? 'bg-[#ff1f2c] text-black' : 'border border-current/25')}>
          {rec && <span className="absolute inset-0 rounded-full border border-[#ff1f2c] animate-ping" />}
          <Mic size={18} />
        </button>
        <div className="flex-1 flex items-center gap-[3px] h-9">
          {Array.from({ length: 26 }).map((_, i) => (
            <span key={i} className={"flex-1 rounded-full " + (rec ? 'bg-[#ff1f2c]' : 'bg-current opacity-25')}
              style={{ height: rec ? '100%' : '18%', transformOrigin: 'center',
                animation: rec ? 'eq ' + (0.7 + (i % 5) * 0.11) + 's ease-in-out ' + (i * 45) + 'ms infinite' : 'none',
                transform: 'scaleY(.3)' }} />
          ))}
        </div>
        <span className="font-mono text-[11px] opacity-60">
          {String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}`,
    android: `@Composable
fun VoiceMemo() {
    var rec by remember { mutableStateOf(true) }
    var sec by remember { mutableIntStateOf(0) }
    LaunchedEffect(rec) { while (rec) { delay(1000); sec++ } }
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(Modifier.size(44.dp).clip(CircleShape)
            .background(if (rec) Accent else Color.Transparent)
            .border(1.dp, fg.copy(if (rec) 0f else 0.25f), CircleShape)
            .clickable { rec = !rec }, contentAlignment = Alignment.Center) {
            Icon(Icons.Filled.Mic, null, tint = if (rec) Color.Black else fg)
        }
        Row(Modifier.weight(1f).height(36.dp), horizontalArrangement = Arrangement.spacedBy(3.dp),
            verticalAlignment = Alignment.CenterVertically) {
            repeat(26) { i ->
                val w by rememberInfiniteTransition().animateFloat(0.18f, 1f,
                    infiniteRepeatable(tween(700 + i % 5 * 110, easing = LinearEasing), RepeatMode.Reverse))
                Box(Modifier.weight(1f).fillMaxHeight(if (rec) w else 0.18f)
                    .clip(CircleShape).background(if (rec) Accent else fg.copy(0.25f)))
            }
        }
        Text("%02d:%02d".format(sec / 60, sec % 60), fontSize = 11.sp, color = fg.copy(0.6f))
    }
}`,
    ios: `struct VoiceMemo: View {
    @State private var rec = true
    @State private var sec = 0
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    var body: some View {
        HStack(spacing: 12) {
            Button { rec.toggle() } label: {
                Image(systemName: "mic.fill").foregroundStyle(rec ? .black : .primary)
                    .frame(width: 44, height: 44)
                    .background(rec ? .red : .clear, in: Circle())
                    .overlay(Circle().stroke(.primary.opacity(rec ? 0 : 0.25)))
            }
            HStack(spacing: 3) {
                ForEach(0..<26) { i in
                    Capsule().fill(rec ? .red : .primary.opacity(0.25))
                        .frame(height: rec ? .random(in: 6...34) : 6)
                        .animation(.easeInOut(duration: 0.4 + Double(i % 5) * 0.1)
                            .repeatForever(autoreverses: true), value: rec)
                }
            }
            Text(String(format: "%02d:%02d", sec / 60, sec % 60))
                .font(.caption.monospaced()).opacity(0.6)
        }
        .onReceive(timer) { _ in if rec { sec += 1 } }
    }
}`,
  },
  {
    id: 'storage', title: 'Storage', desc: 'Three-way usage donut', span: SPAN_3,
    web: `export function StorageDonut({ parts = [38, 27, 12] }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 200); return () => clearTimeout(t); }, []);
  const C = 2 * Math.PI * 38;
  let acc = 0;
  const segs = parts.map((p, i) => {
    const seg = { p, off: acc, color: i === 0 ? '#ff1f2c' : i === 1 ? 'currentColor' : 'currentColor', op: i === 1 ? 0.55 : i === 2 ? 0.2 : 1 };
    acc += p;
    return seg;
  });
  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <svg viewBox="0 0 92 92" className="size-28 -rotate-90">
          {segs.map((s, i) => (
            <circle key={i} cx="46" cy="46" r="38" fill="none" strokeWidth="8" stroke={s.color}
              opacity={s.op} strokeDasharray={(C * s.p / 100 * (on ? 1 : 0)) + ' ' + C}
              strokeDashoffset={-C * s.off / 100}
              style={{ transition: 'stroke-dasharray 1.1s ' + (i * 150) + 'ms cubic-bezier(.22,1,.36,1)' }} />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-items-center font-dot text-xl">77%</div>
      </div>
      <div className="space-y-1.5 font-mono text-[10px]">
        {['APPS', 'MEDIA', 'SYS'].map((l, i) => (
          <div key={l} className="flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ background: i === 0 ? '#ff1f2c' : 'currentColor', opacity: i === 1 ? 0.55 : i === 2 ? 0.2 : 1 }} />
            {l} {parts[i]}%
          </div>
        ))}
      </div>
    </div>
  );
}`,
    android: `@Composable
fun StorageDonut(parts: List<Int> = listOf(38, 27, 12)) {
    var on by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { delay(200); on = true }
    val colors = listOf(Accent, fg.copy(0.55f), fg.copy(0.2f))
    val anim by animateFloatAsState(if (on) 1f else 0f, tween(1100, easing = FastOutSlowInEasing))
    Box(contentAlignment = Alignment.Center) {
        Canvas(Modifier.size(112.dp)) {
            var start = -90f
            parts.forEachIndexed { i, p ->
                drawArc(colors[i], start, 360f * p / 100f * anim, false,
                    style = Stroke(8.dp.toPx(), cap = StrokeCap.Butt))
                start += 360f * p / 100f
            }
        }
        Text("77%", fontFamily = DotMatrix, fontSize = 20.sp)
    }
}`,
    ios: `struct StorageDonut: View {
    let parts = [38, 27, 12]
    @State private var on = false
    var body: some View {
        let colors: [Color] = [.red, .primary.opacity(0.55), .primary.opacity(0.2)]
        ZStack {
            var start = 0.0
            ForEach(parts.indices, id: \\.self) { i in
                Circle()
                    .trim(from: start, to: start + Double(parts[i]) / 100 * (on ? 1 : 0))
                    .stroke(colors[i], lineWidth: 8)
                    .rotationEffect(.degrees(-90))
                    .onAppear { start += Double(parts[i]) / 100 }
            }
            Text("77%").font(.custom("DotGothic16", size: 20))
        }
        .frame(width: 96, height: 96)
        .onAppear { withAnimation(.easeOut(duration: 1.1)) { on = true } }
    }
}`,
  },
  {
    id: 'aqi', title: 'Air Quality', desc: 'Drifting haze dots over the index', span: SPAN_2,
    web: `export function AqiGlyph({ aqi = 42 }) {
  return (
    <div className="relative">
      <div className="absolute -inset-3 overflow-hidden rounded-full">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className="absolute size-1.5 rounded-full bg-current opacity-30"
            style={{ left: (8 + i * 11) + '%', top: (12 + (i % 4) * 22) + '%',
              animation: 'drift ' + (3 + i * 0.7) + 's ease-in-out ' + (i * 0.4) + 's infinite alternate' }} />
        ))}
      </div>
      <div className="relative flex items-center gap-3">
        <CloudFog size={40} strokeWidth={1.4} className="animate-pulse" />
        <div>
          <div className="font-dot text-4xl">{aqi}</div>
          <div className="text-[10px] tracking-[.28em] text-[#00d46a] font-bold">AQI · GOOD</div>
        </div>
      </div>
    </div>
  );
}`,
    android: `@Composable
fun AqiGlyph(aqi: Int = 42) {
    Box(contentAlignment = Alignment.Center) {
        val drift by rememberInfiniteTransition().animateFloat(-4f, 4f,
            infiniteRepeatable(tween(3000), RepeatMode.Reverse))
        repeat(8) { i ->
            Box(Modifier.offset(x = (8 + i * 11).dp, y = ((12 + i % 4 * 22) + drift).dp)
                .size(6.dp).clip(CircleShape).background(fg.copy(0.3f)))
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(Icons.Outlined.Cloud, null, Modifier.size(40.dp))
            Column {
                Text(aqi.toString(), fontFamily = DotMatrix, fontSize = 34.sp)
                Text("AQI · GOOD", fontSize = 10.sp, letterSpacing = 3.sp, color = Color(0xFF00D46A))
            }
        }
    }
}`,
    ios: `struct AqiGlyph: View {
    var aqi = 42
    @State private var drift = false
    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "cloud.fog").font(.title).symbolEffect(.pulse)
            VStack(alignment: .leading) {
                Text("\\(aqi)").font(.custom("DotGothic16", size: 34))
                Text("AQI · GOOD").font(.system(size: 10)).tracking(3)
                    .foregroundStyle(.green)
            }
        }
        .background(
            HStack(spacing: 14) {
                ForEach(0..<8) { _ in
                    Circle().frame(width: 6).opacity(0.3)
                        .offset(y: drift ? -6 : 6)
                        .animation(.easeInOut(duration: 3).repeatForever(autoreverses: true), value: drift)
                }
            }.blur(radius: 1).offset(y: 40)
        )
        .onAppear { drift = true }
    }
}`,
  },
  {
    id: 'focus', title: 'Weekly Focus', desc: 'Dot heat-map of deep-work hours', span: SPAN_WIDE,
    web: `export function FocusDots() {
  const grid = useMemo(() => Array.from({ length: 35 }, () => Math.random()), []);
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 100); return () => clearTimeout(t); }, []);
  return (
    <div>
      <div className="grid grid-cols-7 gap-2">
        {grid.map((v, i) => (
          <span key={i} className="size-3.5 rounded-full transition-all duration-500"
            style={{
              background: v > 0.78 ? '#ff1f2c' : 'currentColor',
              opacity: on ? (v > 0.78 ? 1 : 0.12 + v * 0.5) : 0,
              transform: on ? 'scale(1)' : 'scale(0)',
              transitionDelay: (i * 24) + 'ms',
            }} />
        ))}
      </div>
      <div className="flex items-center gap-2 mt-3 font-mono text-[9px] opacity-50">
        LESS <span className="size-2 rounded-full bg-current opacity-20" />
        <span className="size-2 rounded-full bg-current opacity-50" />
        <span className="size-2 rounded-full bg-[#ff1f2c]" /> MORE
      </div>
    </div>
  );
}`,
    android: `@Composable
fun FocusDots() {
    val grid = remember { List(35) { Random.nextFloat() } }
    var on by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { delay(100); on = true }
    Column {
        LazyVerticalGrid(GridCells.Fixed(7), Modifier.width(150.dp).height(110.dp), userScrollEnabled = false) {
            items(35) { i ->
                val v = grid[i]
                val a by animateFloatAsState(if (on) (if (v > 0.78f) 1f else 0.12f + v * 0.5f) else 0f,
                    tween(500, delayMillis = i * 24))
                Box(Modifier.padding(4.dp).size(14.dp).clip(CircleShape)
                    .background((if (v > 0.78f) Accent else fg).copy(alpha = a)))
            }
        }
        Text("LESS ● ◐ ● MORE", fontSize = 9.sp, color = fg.copy(0.5f), modifier = Modifier.padding(top = 8.dp))
    }
}`,
    ios: `struct FocusDots: View {
    let grid = (0..<35).map { _ in Double.random(in: 0...1) }
    @State private var on = false
    var body: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.fixed(18)), count: 7), spacing: 6) {
            ForEach(grid.indices, id: \\.self) { i in
                let v = grid[i]
                Circle().frame(width: 14)
                    .foregroundStyle(v > 0.78 ? .red : .primary)
                    .opacity(on ? (v > 0.78 ? 1 : 0.12 + v * 0.5) : 0)
                    .scaleEffect(on ? 1 : 0.001)
                    .animation(.spring(duration: 0.5).delay(Double(i) * 0.024), value: on)
            }
        }
        .frame(width: 150)
        .onAppear { on = true }
    }
}`,
  },
];

import { MORE_WIDGETS } from './wcode2';
import { KIT_WIDGETS } from '../kit/registry';
WIDGETS.push(...MORE_WIDGETS);
WIDGETS.push(...KIT_WIDGETS.map(({ id, title, desc, span, web, android, ios }) => ({ id, title, desc, span: span ?? '', web, android, ios })));
export const WIDGET_COUNT = WIDGETS.length;
