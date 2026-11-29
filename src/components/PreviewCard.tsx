import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Code2 } from 'lucide-react';

/** Mounts children only once the stage approaches the viewport. */
function useNear<T extends HTMLElement>(margin = '300px') {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !ref.current) return;
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [near, margin]);
  return { ref, near };
}

export default function PreviewCard({
  label, desc, onCode, children, className = '', contentClass = '', index,
}: {
  label: string;
  desc?: string;
  onCode: () => void;
  children: ReactNode;
  className?: string;
  contentClass?: string;
  index?: string;
}) {
  const { ref, near } = useNear<HTMLDivElement>();
  return (
    <figure className={`group flex flex-col ${className}`}>
      <div ref={ref} className={`stage relative grid flex-1 place-items-center overflow-hidden rounded-[28px] px-5 py-8 ${contentClass}`}>
        {near ? <div className="blur-in grid w-full place-items-center">{children}</div> : <span className="size-1.5 rounded-full bg-fg/20" />}
        <button
          onClick={onCode}
          className="spring absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1.5 font-mono text-[10px] text-muted hover:bg-fg hover:text-bg active:scale-95 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
          aria-label={`View code for ${label}`}
        >
          <Code2 size={12} /> Code
        </button>
      </div>
      <figcaption className="mt-3 flex min-h-[56px] items-start justify-between gap-4 px-1.5">
        <div className="min-w-0">
          <div className="text-[14px] font-medium tracking-[-0.01em]">{label}</div>
          {desc && <div className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted">{desc}</div>}
        </div>
        {index && <span className="shrink-0 pt-1 font-mono text-[10px] text-muted">{index}</span>}
      </figcaption>
    </figure>
  );
}
