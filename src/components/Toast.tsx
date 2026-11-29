import { useStore } from '../store';
import { Check } from 'lucide-react';

export default function Toast() {
  const { toasts } = useStore();
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] flex flex-col items-center gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pop-in flex items-center gap-2.5 rounded-full border border-line bg-panel/95 backdrop-blur px-4 py-2.5 shadow-2xl"
        >
          <span className="grid place-items-center size-5 rounded-full bg-accent text-[#070707]">
            <Check size={12} strokeWidth={3} />
          </span>
          <span className="font-dot text-sm tracking-wide">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
