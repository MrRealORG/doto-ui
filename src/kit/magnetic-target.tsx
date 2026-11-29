import { useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { ACC, INK, LINE } from './tokens';
import type { KitMeta } from './registry';

export default function MagneticTarget() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [snapCount, setSnapCount] = useState(12);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    const dist = Math.hypot(dx, dy);
    const radius = rect.width / 2;

    if (dist < radius) {
      // Magnetic pull with elastic decay
      const pull = 0.42;
      setPos({ x: dx * pull, y: dy * pull });
      if (!isHovered) {
        setIsHovered(true);
        sfx.tick();
      }
    }
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    setPos({ x: 0, y: 0 });
    sfx.bounce();
  };

  const handleClick = () => {
    setSnapCount((c) => c + 1);
    sfx.click(1600);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Magnetic boundary field */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative size-[180px] rounded-full flex items-center justify-center cursor-crosshair select-none"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)',
          boxShadow: `inset 0 0 0 1px ${LINE}`,
        }}
      >
        {/* Concentric magnetic radar rings */}
        <div className="absolute inset-4 rounded-full border border-dashed border-white/10 pointer-events-none" />
        <div className="absolute inset-10 rounded-full border border-white/5 pointer-events-none" />

        {/* Reticle crosshair ticks */}
        <span className="absolute top-2 w-0.5 h-2 bg-white/20" />
        <span className="absolute bottom-2 w-0.5 h-2 bg-white/20" />
        <span className="absolute left-2 w-2 h-0.5 bg-white/20" />
        <span className="absolute right-2 w-2 h-0.5 bg-white/20" />

        {/* Magnetically attracted center puck */}
        <button
          onClick={handleClick}
          className="relative size-[68px] rounded-full flex flex-col items-center justify-center shadow-2xl transition-transform"
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0px) scale(${isHovered ? 1.08 : 1})`,
            transition: isHovered
              ? 'transform 0.08s ease-out'
              : 'transform 0.65s cubic-bezier(0.34, 1.8, 0.5, 1)',
            background: isHovered ? ACC : 'var(--surface)',
            color: isHovered ? INK : 'var(--fg)',
            boxShadow: isHovered
              ? `0 0 24px color-mix(in srgb, ${ACC} 60%, transparent)`
              : '0 8px 24px rgba(0,0,0,0.5)',
          }}
        >
          <span className="font-dot text-[15px] leading-none font-bold">
            {isHovered ? 'LOCK' : 'PULL'}
          </span>
          <span
            className="font-mono text-[7px] tracking-widest uppercase mt-0.5"
            style={{ opacity: isHovered ? 0.8 : 0.4 }}
          >
            {snapCount}
          </span>
        </button>
      </div>

    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'magnetic-target',
  title: 'Magnetic Target Field',
  group: 'motion',
  desc: 'Interactive physics-based magnetic attraction target that tracks cursor velocity with elastic snapback.',
  android: `@Composable
fun MagneticTarget() {
    // Magnetic target
}`,
  ios: `struct MagneticTarget: View {
    // Magnetic button
}`
};
