import { useMemo } from 'react';

const KW = new Set(
  ('import from export default function const let var return if else for while class interface type new public private ' +
    'val fun when object package struct some self true false null undefined void override init body state this super ' +
    'extends implements in is as async await component extends data companion remember mutableStateOf by view didLoad').split(' ')
);

const RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(@[A-Za-z][\w.]*|\b[A-Z][\w]*\b)|(\b(?:\d+\.?\d*)(?:px|dp|sp|em|rem|ms|s)?\b)|([A-Za-z_$][\w$]*)/g;

export default function CodeBlock({ code, className = '' }: { code: string; className?: string }) {
  const nodes = useMemo(() => {
    const out: { text: string; cls?: string }[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    RE.lastIndex = 0;
    while ((m = RE.exec(code))) {
      if (m.index > last) out.push({ text: code.slice(last, m.index) });
      const [, c, s, t, n, w] = m;
      if (c) out.push({ text: c, cls: 'tok-c' });
      else if (s) out.push({ text: s, cls: 'tok-s' });
      else if (t) out.push({ text: t, cls: 'tok-t' });
      else if (n) out.push({ text: n, cls: 'tok-n' });
      else if (w && KW.has(w)) out.push({ text: w, cls: 'tok-k' });
      else out.push({ text: m[0] });
      last = m.index + m[0].length;
    }
    if (last < code.length) out.push({ text: code.slice(last) });
    return out;
  }, [code]);

  return (
    <pre
      className={`font-mono text-[12.5px] leading-[1.75] whitespace-pre overflow-x-auto rounded-2xl border border-line bg-panel p-5 ${className}`}
    >
      <code>
        {nodes.map((n, i) =>
          n.cls ? (
            <span key={i} className={n.cls}>
              {n.text}
            </span>
          ) : (
            <span key={i}>{n.text}</span>
          )
        )}
      </code>
    </pre>
  );
}
