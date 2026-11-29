import { useCallback, useRef, type ReactNode, type CSSProperties } from 'react';

/**
 * Pointer-tracked specular highlight, written straight to CSS custom props
 * inside a single rAF so it never triggers a React re-render.
 */
export function useLens<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const frame = useRef(0);
  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const { clientX, clientY } = e;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${clientX - r.left}px`);
      el.style.setProperty('--my', `${clientY - r.top}px`);
    });
  }, []);
  return { ref, onPointerMove };
}

interface GlassProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  radius?: string;
  lens?: boolean;
  dots?: boolean;
  onClick?: () => void;
}

/** The core iOS 26 Liquid Glass surface. */
export function Glass({ children, className = '', style, radius = '24px', lens = false, dots = false, onClick }: GlassProps) {
  const lensApi = useLens<HTMLDivElement>();
  return (
    <div
      ref={lens ? lensApi.ref : undefined}
      onPointerMove={lens ? lensApi.onPointerMove : undefined}
      onClick={onClick}
      className={`glass ${dots ? 'glass-dot' : ''} ${lens ? 'lens' : ''} ${className}`}
      style={{ borderRadius: radius, ...style }}
    >
      {lens && <span className="lens-hl" />}
      {children}
    </div>
  );
}

/** iOS hairline separator */
export function Hairline({ className = '' }: { className?: string }) {
  return <div className={`h-px w-full ${className}`} style={{ background: 'color-mix(in srgb, var(--fg) 11%, transparent)' }} />;
}

/** Nothing OS mono label */
export function Mono({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <span style={style} className={`font-mono text-[10px] tracking-[.28em] uppercase ${className}`}>{children}</span>;
}

/** iOS-style pressable with spring return */
export function Touch({
  children, onClick, className = '', active = 'scale-[.955]', ariaLabel,
}: { children: ReactNode; onClick?: () => void; className?: string; active?: string; ariaLabel?: string }) {
  return (
    <button aria-label={ariaLabel} onClick={onClick} className={`spring ${className} active:${active} select-none`}>
      {children}
    </button>
  );
}

/** 24h → 12h clock helper */
export const fmtTime = (d: Date, h24 = false) =>
  h24
    ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    : d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
