import { useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

const SENSORS = [
  { name: 'Core Temp', val: '42°C', normal: true },
  { name: 'Memory', val: '64%', normal: true },
  { name: 'Neural NPU', val: '1.2 TOPS', normal: true },
  { name: 'RF Signal', val: '-74 dBm', normal: true },
];

export default function SensorHud() {
  const [sensors, setSensors] = useState(SENSORS);
  const [isScanning, setIsScanning] = useState(false);

  const runDiagnostics = () => {
    setIsScanning(true);
    sfx.shutter();

    setTimeout(() => {
      setSensors([
        { name: 'Core Temp', val: `${38 + Math.floor(Math.random() * 8)}°C`, normal: true },
        { name: 'Memory', val: `${55 + Math.floor(Math.random() * 20)}%`, normal: true },
        { name: 'Neural NPU', val: `${(1 + Math.random() * 0.5).toFixed(1)} TOPS`, normal: true },
        { name: 'RF Signal', val: `-${68 + Math.floor(Math.random() * 15)} dBm`, normal: true },
      ]);
      setIsScanning(false);
      sfx.pop();
    }, 1200);
  };

  useEffect(() => {
    const id = setInterval(() => {
      if (Math.random() > 0.5) sfx.tick();
    }, 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-[270px] p-4 rounded-[26px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DotIcon name="bolt" className="size-4 text-emerald-400" />
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/50">Telemetry HUD</span>
        </div>
        <button
          onClick={runDiagnostics}
          className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-mono text-[8px] uppercase tracking-wider transition-all"
        >
          {isScanning ? 'Probing...' : 'Diagnose'}
        </button>
      </div>

      {/* Grid of Telemetry Sensors */}
      <div className="grid grid-cols-2 gap-2">
        {sensors.map((s, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[8.5px] text-white/40 uppercase">{s.name}</span>
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#00d46a]" />
            </div>
            <div className="font-dot text-[18px] text-white tracking-wider mt-1.5 tabular-nums">
              {isScanning ? '...' : s.val}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'sensor-hud',
  title: 'Hardware Sensor HUD',
  group: 'widget',
  desc: 'Realtime telemetry diagnostic monitor reading core temperatures, NPU TOPS and wireless transceiver levels.',
  android: `@Composable
fun SensorHud() {
    // Hardware sensor telemetry
}`,
  ios: `struct SensorHud: View {
    // Sensor diagnostic widget
}`
};
