import { useEffect, useRef } from 'react';

/**
 * Global React Bits-style dot field. Pointer coordinates are written directly
 * to CSS variables in rAF, so moving the spotlight never re-renders React.
 */
export default function SiteBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let x = window.innerWidth * 0.5;
    let y = window.innerHeight * 0.25;

    const paint = () => {
      frame = 0;
      ref.current?.style.setProperty('--site-x', `${x}px`);
      ref.current?.style.setProperty('--site-y', `${y}px`);
    };
    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return <div ref={ref} className="site-dot-background" aria-hidden />;
}