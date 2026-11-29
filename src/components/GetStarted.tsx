import CodeBlock from './CodeBlock';
import CopyCommand from './CopyCommand';
import { ArrowUpRight } from 'lucide-react';
import { INIT_CMD, installCmd } from '../lib/install';
import { linkClick } from '../lib/router';

const STEPS = [
  {
    n: '01', title: 'Init', cmd: INIT_CMD,
    copy: 'Detects Vite or Next.js, wires the Doto tokens and fonts into your Tailwind v4 stylesheet and writes doto.json.',
  },
  {
    n: '02', title: 'Add', cmd: installCmd('flip-clock', 'dock'),
    copy: 'Copies each component plus the shared helpers it imports into src/components/doto. You own the code.',
  },
  {
    n: '03', title: 'Use', cmd: null,
    copy: 'Every file default-exports its component. Import it and drop it in — no provider, no runtime.',
  },
];

const USE = `import FlipClock
  from './components/doto/flip-clock';

export default function App() {
  return <FlipClock />;
}`;

export default function GetStarted() {
  return (
    <section id="get-started" className="mx-auto mt-16 max-w-[1280px] px-5 sm:mt-20 sm:px-8">
      <div className="mb-2 flex items-center justify-between">
        <span className="lbl text-muted">Get started</span>
        <a href="/docs/installation" onClick={linkClick('/docs/installation')} className="lbl flex items-center gap-1 text-muted hover:text-accent">
          Full guide <ArrowUpRight size={11} />
        </a>
      </div>
      <div className="grid gap-px overflow-hidden rounded-[28px] border border-line bg-line md:grid-cols-3">
        {STEPS.map((s) => (
          <div key={s.n} className="flex min-w-0 flex-col gap-4 bg-bg p-6 sm:p-7">
            <div className="flex items-baseline justify-between">
              <span className="font-dot text-3xl sm:text-4xl">{s.title}</span>
              <span className="lbl text-accent">{s.n}</span>
            </div>
            <p className="text-[13.5px] leading-relaxed text-muted">{s.copy}</p>
            <div className="mt-auto">
              {s.cmd ? <CopyCommand cmd={s.cmd} size="sm" /> : <CodeBlock code={USE} className="!rounded-2xl !p-4 !text-[11.5px]" />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
