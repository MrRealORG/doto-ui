import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

const COLS = 26;
const ROWS = 32;

export default function AiImageGen() {
  const [phase, setPhase] = useState<'generating' | 'revealed'>('generating');
  const [progress, setProgress] = useState(0);
  const prompt = 'Pixel art, someone on a rooftop ledge under a crimson moon...';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  // Reset & regenerate
  const regenerate = () => {
    sfx.shutter();
    setPhase('generating');
    setProgress(0);
  };

  useEffect(() => {
    if (phase !== 'generating') return;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setPhase('revealed');
          sfx.pop();
          return 100;
        }
        if (p % 15 === 0) sfx.tick();
        return p + 2;
      });
    }, 60);
    return () => clearInterval(interval);
  }, [phase]);

  // Dot matrix canvas animation (mouse reactive lens & wave)
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const render = () => {
      t += 0.04;
      ctx.clearRect(0, 0, cvs.width, cvs.height);

      const cellW = cvs.width / COLS;
      const cellH = cvs.height / ROWS;

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const x = c * cellW + cellW / 2;
          const y = r * cellH + cellH / 2;

          // Distance from mouse
          let mouseDist = 999;
          if (mouseRef.current.active) {
            mouseDist = Math.hypot(x - mouseRef.current.x, y - mouseRef.current.y);
          }

          // Wave effect during generation
          const wave = Math.sin(t + c * 0.2 + r * 0.2);
          const isGenerating = phase === 'generating';
          const fillRatio = progress / 100;
          const rowThreshold = ROWS * (1 - fillRatio);

          let radius = 1.3;
          let alpha = 0.16;
          let color = '#ffffff';

          if (isGenerating) {
            if (r >= rowThreshold) {
              radius = 1.8 + wave * 0.6;
              alpha = 0.5 + wave * 0.3;
              color = r % 2 === 0 ? 'var(--accent)' : '#ffffff';
            }
          } else {
            // Revealed final image silhouette pattern
            const isSilhouette = (r > 10 && r < 24 && c > 8 && c < 18) || (r > 20 && r < 28 && c > 6 && c < 20);
            if (isSilhouette) {
              radius = 2.4;
              alpha = 0.85;
              color = '#ff1f2c';
            } else {
              alpha = 0.25;
            }
          }

          // Mouse lens swell
          if (mouseDist < 50) {
            const swell = (1 - mouseDist / 50) * 2;
            radius += swell;
            alpha = Math.min(1, alpha + 0.5);
            color = 'var(--accent)';
          }

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.globalAlpha = alpha;
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [phase, progress]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div 
        onClick={regenerate}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mouseRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            active: true
          };
        }}
        onPointerLeave={() => { mouseRef.current.active = false; }}
        className="relative w-[240px] h-[300px] rounded-[24px] bg-[#0c0c0e] border border-white/10 p-3 shadow-2xl overflow-hidden cursor-pointer group"
      >
        {/* Glow ambient */}
        <div 
          className="absolute inset-0 bg-radial from-red-600/10 via-transparent to-transparent pointer-events-none transition-opacity duration-700"
          style={{ opacity: phase === 'revealed' ? 0.6 : 0.2 }}
        />

        {/* Canvas for matrix generation */}
        <canvas 
          ref={canvasRef} 
          width={240} 
          height={300} 
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Status banner on bottom of card */}
        <div className="absolute bottom-3 inset-x-3 backdrop-blur-md bg-black/60 border border-white/10 rounded-[16px] p-2.5 flex items-center gap-2.5">
          <div className="relative size-5 shrink-0">
            {phase === 'generating' ? (
              <span className="absolute inset-0 size-5 rounded-full border-2 border-red-500 border-t-transparent animate-spin" />
            ) : (
              <span className="size-2 rounded-full bg-red-500 m-auto block mt-1.5 shadow-[0_0_8px_#ff1f2c]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-white/90 truncate flex items-center justify-between">
              <span>{phase === 'generating' ? 'Generating pixels...' : 'Matrix complete'}</span>
              <span className="font-mono text-[9px] text-red-400">{progress}%</span>
            </div>
            <p className="text-[9px] text-white/50 truncate font-mono mt-0.5">{prompt}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={regenerate}
          className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-mono tracking-wider transition-all"
        >
          {phase === 'generating' ? 'Re-roll Prompt' : 'Generate Again'}
        </button>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'ai-image-gen',
  title: 'AI Image Generation',
  group: 'motion',
  desc: 'Interactive dot matrix canvas that calculates neural pixel weights and reveals visuals on tap or cursor proximity.',
  android: `@Composable
fun AiImageGen() {
    var progress by remember { mutableFloatStateOf(0f) }
    Box(Modifier.size(240.dp, 300.dp).clip(RoundedCornerShape(24.dp)).background(Color(0xFF0C0C0E))) {
        Canvas(Modifier.fillMaxSize()) {
            // Draw interactive dot matrix
        }
    }
}`,
  ios: `struct AiImageGen: View {
    @State private var progress: Double = 0
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 24).fill(Color(white: 0.05))
            // Dot matrix grid
        }
        .frame(width: 240, height: 300)
    }
}`
};
