import { useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { Glass, Mono } from '../components/Glass';
import { ACC, FAINT, SPRING } from './tokens';
import type { KitMeta } from './registry';

const MIN = 16, MAX = 30, SWEEP = 270;
const colorAt = (v: number) => `hsl(${210 - ((v - MIN) / (MAX - MIN)) * 205} 76% 57%)`;
function point(angle: number, r: number) { const a = angle * Math.PI / 180; return [50 + Math.sin(a) * r, 50 - Math.cos(a) * r] as const; }
function path(a0: number, a1: number, r = 42) {
  const [x0,y0]=point(a0,r), [x1,y1]=point(a1,r);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1} ${y1}`;
}

export default function ThermalDial() {
  const [temp, setTemp] = useState(21.5);
  const [unit, setUnit] = useState<'C'|'F'>('C');
  const [drag, setDrag] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const p = (temp - MIN) / (MAX - MIN), end = -135 + p * SWEEP;
  const [mx,my] = point(end,42);
  const ambient = 19.5;
  const status = temp > ambient + 4 ? 'HEATING' : temp < ambient + 1 ? 'COOLING' : 'HOLDING';
  const display = unit === 'C' ? temp.toFixed(1) : (temp*9/5+32).toFixed(1);

  const update = (clientX: number, clientY: number) => {
    const r=box.current?.getBoundingClientRect(); if(!r) return;
    const a=((Math.atan2(clientY-r.top-r.height/2,clientX-r.left-r.width/2)*180/Math.PI)+450)%360;
    const arc=((a+135)%360), deg=arc>SWEEP?(arc>SWEEP+45?0:SWEEP):arc;
    setTemp(Math.round((MIN+deg/SWEEP*(MAX-MIN))*2)/2);
  };
  const step=(d:number)=>{setTemp(v=>Math.max(MIN,Math.min(MAX,+(v+d).toFixed(1))));sfx.tick();};

  return (
    <Glass radius="28px" lens className="w-[274px] p-4">
      <div className="flex items-start justify-between">
        <div><Mono className="opacity-45">Thermal</Mono></div>
        <button onClick={()=>{setUnit(unit==='C'?'F':'C');sfx.click();}} className="rounded-full px-2.5 py-1 font-mono text-[9px]" style={{background:FAINT}}>{unit} <span className="opacity-35">↔</span> {unit==='C'?'F':'C'}</button>
      </div>

      <div ref={box} role="slider" tabIndex={0} aria-label="Target temperature" aria-valuenow={temp} aria-valuemin={MIN} aria-valuemax={MAX}
        className="relative mx-auto mt-1 size-[184px] cursor-grab touch-none outline-none active:cursor-grabbing"
        onPointerDown={e=>{setDrag(true);e.currentTarget.setPointerCapture(e.pointerId);update(e.clientX,e.clientY);sfx.tap();}}
        onPointerMove={e=>drag&&update(e.clientX,e.clientY)} onPointerUp={()=>setDrag(false)} onPointerCancel={()=>setDrag(false)}
        onKeyDown={e=>{if(e.key==='ArrowUp'||e.key==='ArrowRight')step(.5);if(e.key==='ArrowDown'||e.key==='ArrowLeft')step(-.5);}}>
        <svg viewBox="0 0 100 100" className="size-full overflow-visible">
          <path d={path(-135,135)} fill="none" stroke="color-mix(in srgb, var(--fg) 11%, transparent)" strokeWidth="2.1" strokeLinecap="round" />
          {p>0&&<path d={path(-135,end)} fill="none" stroke={ACC} strokeWidth="2.1" strokeLinecap="round" style={{filter:`drop-shadow(0 0 3px ${ACC}88)`}}/>}
          {Array.from({length:37},(_,i)=>{
            const f=i/36,a=-135+f*SWEEP,major=i%9===0,on=f<=p;
            const [x1,y1]=point(a,major?34:37),[x2,y2]=point(a,42);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on?colorAt(MIN+f*(MAX-MIN)):'color-mix(in srgb, var(--fg) 18%, transparent)'} strokeWidth={major?1.7:1.05} strokeLinecap="round"/>;
          })}
          <circle cx={mx} cy={my} r={drag?3.8:3.2} fill="var(--surface)" stroke={ACC} strokeWidth="1.7" style={{transition:`r .2s ${SPRING}`}}/>
          <circle cx={mx} cy={my} r="1.2" fill={ACC}/>
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-2">
          <span className="font-dot text-[38px] leading-none tabular-nums">{display}°</span>
          <span className="mt-1.5 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[.22em] text-muted"><span className="size-1.5 rounded-full" style={{background:colorAt(temp)}}/>{status}</span>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-2xl px-3 py-2.5" style={{background:FAINT}}>
        <div><Mono className="opacity-40 !text-[7px]">AMBIENT</Mono><div className="mt-1 font-mono text-[11px] tabular-nums">{unit==='C'?ambient.toFixed(1):(ambient*9/5+32).toFixed(1)}°</div></div>
        <div className="flex items-center gap-2">
          <button onClick={()=>step(-.5)} aria-label="Lower" className="grid size-8 place-items-center rounded-full" style={{background:'color-mix(in srgb, var(--fg) 9%, transparent)'}}>−</button>
          <button onClick={()=>step(.5)} aria-label="Raise" className="grid size-8 place-items-center rounded-full text-[#0a0a0a]" style={{background:ACC}}>+</button>
        </div>
        <div className="text-right"><Mono className="opacity-40 !text-[7px]">TARGET</Mono><div className="mt-1 font-mono text-[11px] tabular-nums">{display}°</div></div>
      </div>
      <div className="mt-2.5 flex justify-center gap-1">
        {[18,20,22,24].map(v=><button key={v} onClick={()=>{setTemp(v);sfx.pop();}} className="rounded-full px-3 py-1.5 font-mono text-[9px]" style={{background:temp===v?'var(--fg)':'transparent',color:temp===v?'var(--bg)':'var(--muted)',transition:`all .35s ${SPRING}`}}>{v}°</button>)}
      </div>
    </Glass>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'thermal', title: 'Thermal Dial', group: 'controls',
  desc: '270° thermostat with readable tick arc, ambient comparison, °C/°F conversion and tactile presets.',
  android: `@Composable
fun ThermalDial() {
    var temp by remember { mutableFloatStateOf(21.5f) }
    var fahrenheit by remember { mutableStateOf(false) }
    // 37 radial ticks, every ninth tick longer; arc hue runs 210° → 5°
    val fraction = (temp - 16f) / 14f
    Box(Modifier.size(184.dp).pointerInput(Unit) {
        detectDragGestures { c, _ ->
            val angle = (Math.toDegrees(atan2(c.position.y - size.height/2, c.position.x - size.width/2).toDouble()) + 450) % 360
            val sweep = ((angle + 135) % 360).let { if(it > 315) 0.0 else it.coerceAtMost(270.0) }
            temp = (16f + sweep.toFloat()/270f*14f).let { (it*2).roundToInt()/2f }
        }
    }) {
        Canvas(Modifier.fillMaxSize()) { /* radial lines at start=-135°, sweep=270° */ }
        Column(Modifier.align(Alignment.Center), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(if(fahrenheit) "%.1f°".format(temp*9/5+32) else "%.1f°".format(temp), fontFamily=DotMatrix, fontSize=38.sp)
            Text("HEATING", fontSize=8.sp, letterSpacing=2.sp, color=fg.copy(.5f))
        }
    }
}`,
  ios: `struct ThermalDial: View {
    @State private var temp = 21.5
    @State private var fahrenheit = false
    var body: some View {
        VStack(spacing: 2) {
            ZStack {
                Circle().trim(from: 0, to: 0.75).stroke(.primary.opacity(.11), style: .init(lineWidth: 2.1, lineCap: .round)).rotationEffect(.degrees(135))
                Circle().trim(from: 0, to: (temp-16)/14*0.75).stroke(.red, style: .init(lineWidth: 2.1, lineCap: .round)).rotationEffect(.degrees(135))
                // 37 temperature-colored tick marks + movable setpoint dot
                VStack(spacing: 5) {
                    Text(String(format: "%.1f°", fahrenheit ? temp*9/5+32 : temp)).font(.custom("Doto", size: 38))
                    Text("HEATING / HOLDING / COOLING").font(.system(size: 8, design: .monospaced)).tracking(2)
                }
            }.frame(width:184,height:184)
            HStack { Text("AMBIENT 19.5°"); Spacer(); Button(fahrenheit ? "°F" : "°C") { fahrenheit.toggle() } }.font(.caption2.monospaced())
        }
        .gesture(DragGesture(minimumDistance:0).onChanged { v in /* map polar angle to 16...30 */ })
        .sensoryFeedback(.selection, trigger: temp)
    }
}`,
};
