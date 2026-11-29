import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export default function StardustSlider() {
  const [val, setVal] = useState(28);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize stardust particles
  useEffect(() => {
    particlesRef.current = Array.from({ length: 40 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 32,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 2 + 0.8,
      alpha: Math.random() * 0.8 + 0.2
    }));
  }, []);

  // Animate floating dust in canvas
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const render = () => {
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      const activeWidth = (val / 100) * cvs.width;

      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = activeWidth;
        if (p.x > activeWidth) p.x = 0;
        if (p.y < 0) p.y = cvs.height;
        if (p.y > cvs.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = p.alpha * (p.x <= activeWidth ? 1 : 0);
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [val]);

  const updatePos = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
    if (Math.abs(pct - val) >= 2) {
      sfx.tick();
    }
    setVal(pct);
  };

  return (
    <div className="w-[280px] p-5 rounded-[24px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-4">
      {/* Label and Live readout */}
      <div className="flex items-center justify-between text-white/90">
        <span className="text-[13px] font-medium tracking-tight">Select strike:</span>
        <span className="font-dot text-[22px] tracking-wider text-white tabular-nums">
          {val}%
        </span>
      </div>

      {/* Slider Track with Stardust */}
      <div
        ref={trackRef}
        onPointerDown={(e) => {
          setIsDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updatePos(e.clientX);
          sfx.click(900);
        }}
        onPointerMove={(e) => {
          if (isDragging) updatePos(e.clientX);
        }}
        onPointerUp={() => {
          setIsDragging(false);
          sfx.pop();
        }}
        className="relative h-[48px] w-full rounded-full bg-[#18181c] border border-white/10 cursor-pointer overflow-hidden p-1 shadow-inner select-none"
      >
        {/* Subtle notch lines in background */}
        <div className="absolute inset-0 flex items-center justify-around px-8 pointer-events-none opacity-20">
          <span className="w-px h-4 bg-white" />
          <span className="w-px h-4 bg-white" />
          <span className="w-px h-4 bg-white" />
        </div>

        {/* Liquid blue/accent fill */}
        <div
          className="relative h-full rounded-full overflow-hidden transition-all duration-75"
          style={{
            width: `${val}%`,
            background: 'linear-gradient(90deg, #1e3a8a 0%, #3b82f6 60%, #60a5fa 100%)',
            boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)'
          }}
        >
          {/* Stardust canvas layer */}
          <canvas
            ref={canvasRef}
            width={280}
            height={48}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />

          {/* Soft capsule thumb at the tip of liquid fill */}
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 w-[6px] h-6 rounded-full bg-white/90 shadow-[0_0_8px_white]" />
        </div>
      </div>

      {/* Preset Pills */}
      <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[10px]">
        {[15, 28, 50, 75, 100].map((preset) => (
          <button
            key={preset}
            onClick={() => {
              setVal(preset);
              sfx.click(700 + preset * 4);
            }}
            className={`px-2.5 py-1 rounded-full border transition-all ${
              val === preset 
                ? 'bg-blue-600 border-blue-400 text-white font-bold shadow-[0_0_10px_rgba(59,130,246,0.5)]' 
                : 'border-white/10 text-white/40 hover:text-white/80 hover:bg-white/5'
            }`}
          >
            {preset}%
          </button>
        ))}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'stardust-slider',
  title: 'Stardust Slider',
  group: 'controls',
  desc: 'Liquid fill with drifting cosmic dust particles and a tactile capsule thumb that clicks along the track.',
  android: `@Composable
fun StardustSlider() {
    var strike by remember { mutableFloatStateOf(28f) }
    // Stardust canvas overlay on slider track
}`,
  ios: `struct StardustSlider: View {
    @State private var strike: Double = 28
    var body: some View {
        // iOS 26 Liquid gradient with ParticleEmitter
    }
}`
};
