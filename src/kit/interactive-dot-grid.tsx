import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import type { KitMeta } from './registry';

const COLS = 20;
const ROWS = 12;
const SPACING = 14;

interface DotParticle {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  active: boolean;
}

export default function InteractiveDotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pulseCount, setPulseCount] = useState(0);
  const mouseRef = useRef({ x: -999, y: -999, active: false });
  const shockwaves = useRef<{ x: number; y: number; r: number; maxR: number }[]>([]);
  const particles = useRef<DotParticle[]>([]);

  useEffect(() => {
    const pts: DotParticle[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * SPACING + SPACING / 2;
        const y = r * SPACING + SPACING / 2;
        pts.push({
          baseX: x,
          baseY: y,
          x,
          y,
          vx: 0,
          vy: 0,
          radius: 1.4,
          active: false,
        });
      }
    }
    particles.current = pts;
  }, []);

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = COLS * SPACING * dpr;
    cvs.height = ROWS * SPACING * dpr;

    let animId: number;
    let t = 0;

    const render = () => {
      t += 0.03;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cvs.width, cvs.height);

      // Expand shockwaves
      shockwaves.current = shockwaves.current
        .map((sw) => ({ ...sw, r: sw.r + 3.2 }))
        .filter((sw) => sw.r < sw.maxR);

      particles.current.forEach((p) => {
        // Spring back to base
        const ax = (p.baseX - p.x) * 0.12;
        const ay = (p.baseY - p.y) * 0.12;
        p.vx = (p.vx + ax) * 0.78;
        p.vy = (p.vy + ay) * 0.78;

        // Mouse repulsion
        if (mouseRef.current.active) {
          const dx = p.x - mouseRef.current.x;
          const dy = p.y - mouseRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 42 && dist > 0) {
            const force = (1 - dist / 42) * 5;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Shockwaves push
        shockwaves.current.forEach((sw) => {
          const dx = p.x - sw.x;
          const dy = p.y - sw.y;
          const dist = Math.hypot(dx, dy);
          const diff = Math.abs(dist - sw.r);
          if (diff < 15 && dist > 0) {
            const f = (1 - diff / 15) * 3;
            p.vx += (dx / dist) * f;
            p.vy += (dy / dist) * f;
          }
        });

        p.x += p.vx;
        p.y += p.vy;

        // Draw dot
        const distFromMouse = Math.hypot(p.x - mouseRef.current.x, p.y - mouseRef.current.y);
        const isNear = distFromMouse < 40;
        const radius = isNear ? 2.5 : p.radius;

        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = isNear ? 'var(--accent)' : 'rgba(255, 255, 255, 0.4)';
        ctx.shadowColor = isNear ? 'var(--accent)' : 'transparent';
        ctx.shadowBlur = isNear ? 8 : 0;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, []);

  const triggerPulse = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    shockwaves.current.push({ x, y, r: 0, maxR: 120 });
    setPulseCount((c) => c + 1);
    sfx.pop();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        onPointerDown={triggerPulse}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mouseRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            active: true,
          };
        }}
        onPointerLeave={() => {
          mouseRef.current.active = false;
        }}
        className="relative overflow-hidden rounded-[26px] border border-line cursor-crosshair select-none"
        style={{
          width: COLS * SPACING,
          height: ROWS * SPACING,
          background: '#070708',
          boxShadow: '0 20px 45px -20px rgba(0,0,0,0.85)',
        }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block pointer-events-none"
          style={{ width: COLS * SPACING, height: ROWS * SPACING }}
        />
        <div className="pointer-events-none absolute bottom-2 right-3 font-mono text-[8px] text-white/30 uppercase tracking-widest">
          {pulseCount} ripples
        </div>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'interactive-dot-grid',
  title: 'Interactive Dot Grid',
  group: 'motion',
  desc: 'Physics-driven dot pattern matrix with cursor repulsion, acoustic wave clicks, and elastic settling springs.',
  android: `@Composable
fun InteractiveDotGrid() {
    // Dot pattern canvas
}`,
  ios: `struct InteractiveDotGrid: View {
    // Physics dot pattern
}`
};
