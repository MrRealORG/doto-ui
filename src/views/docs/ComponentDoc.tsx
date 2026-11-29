import { useMemo, useState } from 'react';
import { RotateCcw, Code2, ExternalLink } from 'lucide-react';
import { KIT } from '../../kit/registry';
import InstallTabs from '../../components/InstallTabs';
import { H1, H2, P, C, A, Code, Callout, Table, List } from './ui';
import { getItem, filesWritten, helperClosure, GITHUB_URL, GROUP_LABEL, pascal, REGISTRY, ITEMS } from '../../lib/install';
import { linkClick } from '../../lib/router';

export interface PropRow { name: string; type: string; optional: boolean; def?: string }

/** Read the default export's props from its TypeScript source (inline type literal or a local interface/type). */
export function parseProps(src: string): { fn: string | null; props: PropRow[] } {
  const m = src.match(/export\s+default\s+function\s+(\w+)\s*\(/);
  if (!m) return { fn: null, props: [] };
  const fn = m[1];
  // grab the parameter list with paren matching
  let i = (m.index ?? 0) + m[0].length, depth = 1, params = '';
  while (i < src.length && depth > 0) {
    const ch = src[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (depth > 0) params += ch;
    i++;
  }
  params = params.trim();
  if (!params) return { fn, props: [] };
  const colon = (() => { // the ':' that separates the destructuring from its type, at brace depth 0
    let d = 0;
    for (let k = 0; k < params.length; k++) {
      const ch = params[k];
      if (ch === '{' || ch === '[' || ch === '(') d++;
      else if (ch === '}' || ch === ']' || ch === ')') d--;
      else if (ch === ':' && d === 0) return k;
    }
    return -1;
  })();
  if (colon < 0) return { fn, props: [] };
  const pattern = params.slice(0, colon);
  let typeSrc = params.slice(colon + 1).trim();
  if (!typeSrc.startsWith('{')) {
    const name = typeSrc.match(/^\w+/)?.[0];
    const def = name && (src.match(new RegExp(`interface\\s+${name}\\s*\\{([\\s\\S]*?)\\n\\}`)) ?? src.match(new RegExp(`type\\s+${name}\\s*=\\s*\\{([\\s\\S]*?)\\n\\}`)));
    typeSrc = def ? `{${def[1]}}` : '';
  }
  const defaults = new Map<string, string>();
  for (const d of pattern.replace(/^\s*\{|\}\s*$/g, '').split(',')) {
    const [k, ...v] = d.split('=');
    if (v.length) defaults.set(k.trim(), v.join('=').trim());
  }
  const body = typeSrc.replace(/^\s*\{|\}\s*$/g, '');
  const props: PropRow[] = [];
  let d = 0, cur = '';
  const flush = () => {
    const f = cur.trim().replace(/^\/\*[\s\S]*?\*\/\s*|^\/\/.*\n/gm, '');
    cur = '';
    const mm = f.match(/^(\w+)(\?)?\s*:\s*([\s\S]+)$/);
    if (mm) props.push({ name: mm[1], optional: Boolean(mm[2]), type: mm[3].trim().replace(/\s+/g, ' '), def: defaults.get(mm[1]) });
  };
  for (const ch of body) {
    if (ch === '{' || ch === '(' || ch === '<' || ch === '[') d++;
    else if (ch === '}' || ch === ')' || ch === '>' || ch === ']') d--;
    if ((ch === ';' || ch === '\n' || ch === ',') && d === 0) flush(); else cur += ch;
  }
  flush();
  return { fn, props };
}

export default function ComponentDoc({ name }: { name: string }) {
  const item = getItem(name);
  const kit = KIT.find((k) => k.id === name);
  const [nonce, setNonce] = useState(0);
  const [src, setSrc] = useState(false);
  const parsed = useMemo(() => parseProps(kit?.web ?? ''), [kit]);

  if (!item || !kit) {
    return (
      <>
        <H1 kicker="Docs / Components">Not found</H1>
        <P>There is no component called <C>{name}</C>. See the <A href="/docs/components">full list</A>.</P>
      </>
    );
  }

  const Comp = kit.Comp;
  const files = filesWritten(name);
  const helpers = helperClosure(name);
  const fnName = parsed.fn ?? pascal(name);
  const idx = ITEMS.findIndex((x) => x.name === name);
  const prev = ITEMS[idx - 1], next = ITEMS[idx + 1];
  const usage = `import ${fnName} from '@/components/doto/${name}';

export default function Page() {
  return (
    <div className="grid min-h-dvh place-items-center bg-bg text-fg">
      <${fnName} />
    </div>
  );
}`;

  return (
    <>
      <H1 kicker={`Docs / Components / ${GROUP_LABEL[item.group ?? ''] ?? item.group}`} lead={item.description}>{item.title}</H1>
      <div className="-mt-6 mb-8 flex flex-wrap gap-1.5">
        <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10.5px] text-muted">{name}</span>
        <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10.5px] text-muted">{GROUP_LABEL[item.group ?? ''] ?? item.group}</span>
        {item.dependencies.map((d) => <span key={d} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10.5px] text-muted">{d.replace(/@[^@]*$/, '')}</span>)}
      </div>

      {/* live preview */}
      <div className="relative">
        <div key={nonce} className="stage relative grid min-h-[380px] place-items-center overflow-hidden rounded-[28px] px-4 py-10 sm:min-h-[420px]"
          style={{ backgroundImage: 'radial-gradient(circle, color-mix(in srgb, var(--fg) 8%, transparent) 1px, transparent 1.3px)', backgroundSize: '20px 20px' }}>
          <div className="grid w-full max-w-full place-items-center overflow-hidden"><Comp /></div>
        </div>
        <div className="absolute right-3 top-3 flex gap-1.5">
          <button onClick={() => setNonce((n) => n + 1)} aria-label="Replay preview" title="Replay"
            className="press grid size-8 place-items-center rounded-full bg-soft text-muted backdrop-blur hover:bg-fg hover:text-bg">
            <RotateCcw size={13} />
          </button>
        </div>
        <span className="lbl absolute left-4 top-4 text-muted/70">Live preview</span>
      </div>

      <H2>Installation</H2>
      <InstallTabs name={name} className="max-w-xl" />
      <P><b>doto-ui-cli:</b> run <A href="/docs/installation">init</A> once per project first. <b>shadcn:</b> works in any project with a <C>components.json</C>; the Doto theme and helpers come along automatically and the files land in <C>components/doto-ui/</C> (see <A href="/docs/installation#install-with-shadcn">Install with shadcn</A>). Prefer copying by hand? Grab <A href={`${GITHUB_URL}/blob/main/${item.files[0].path}`}>{item.files[0].path}</A> and the helpers below — see <A href="/docs/manual-installation">Manual installation</A>.</P>

      <H2>Files</H2>
      <P>With the default <C>doto.json</C>, <C>add {name}</C> writes:</P>
      <ul className="my-5 overflow-hidden rounded-2xl border border-line">
        {files.map((f) => (
          <li key={f.path} className="flex flex-col gap-1 border-t border-line px-4 py-3 first:border-t-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <code className="min-w-0 break-all font-mono text-[12.5px] text-fg">{f.path}</code>
            <span className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-muted">
              <span className={`rounded-full border px-2 py-0.5 ${f.kind === 'component' ? 'border-accent/50 text-accent' : 'border-line'}`}>{f.kind}</span>
              <a href={`${GITHUB_URL}/blob/main/${f.from}`} target="_blank" rel="noopener noreferrer" className="hover:text-fg">{f.from}</a>
            </span>
          </li>
        ))}
      </ul>
      {helpers.length > 0 && <P>Helpers are shared: if another component already added them, they are left as they are.</P>}

      <H2>Dependencies</H2>
      <List items={[
        item.dependencies.length
          ? <>npm: {item.dependencies.map((d, i) => <span key={d}>{i > 0 && ', '}<C>{d}</C></span>)} — installed automatically by <C>add</C>.</>
          : <>No extra npm packages beyond React and the base set installed by <C>init</C> ({REGISTRY.dependencies.map((d) => d.replace(/@[^@]*$/, '')).join(', ')}).</>,
        helpers.length
          ? <>Helpers: {helpers.map((h, i) => <span key={h.name}>{i > 0 && ', '}<C>{h.name}</C></span>)}.</>
          : <>No helpers — the file is fully self-contained.</>,
        <>Styles: the Doto tokens and utilities from <C>doto.css</C>.</>,
      ]} />

      <H2>Usage</H2>
      <Code title="app/page.tsx · or any component" lang="tsx" code={usage} />
      <P>Not using the <C>@/</C> alias? Import with a relative path, e.g. <C>{`./components/doto/${name}`}</C>. In the Next.js App Router the file already starts with <C>'use client'</C>.</P>

      <H2>Props</H2>
      {parsed.props.length ? (
        <Table head={['Prop', 'Type', 'Default']} rows={parsed.props.map((p) => [
          <C>{p.name}{p.optional ? '?' : ''}</C>, <code className="font-mono text-[12px]">{p.type}</code>, p.def ? <C>{p.def}</C> : <span className="text-muted">—</span>,
        ])} />
      ) : (
        <Callout title="No props">
          <C>{`<${fnName} />`}</C> is self-contained: its labels, values, sizes and colours are constants and state inside the file. After adding it, edit
          {' '}<C>{files[0]?.path}</C> directly — or wrap it and lift the values you need into props.
        </Callout>
      )}

      <H2>Source</H2>
      <button onClick={() => setSrc(!src)}
        className="press flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[12.5px] text-muted hover:border-accent/60 hover:text-fg">
        <Code2 size={14} /> {src ? 'Hide source' : 'Show source'}
      </button>
      {src && <Code title={`${name}.tsx`} lang="tsx" code={kit.web} />}
      <p className="mt-3 text-[12.5px] text-muted">
        <a href={`${GITHUB_URL}/blob/main/${item.files[0].path}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-accent">
          View on GitHub <ExternalLink size={11} />
        </a>
      </p>

      <nav className="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
        {prev ? (
          <a href={`/docs/components/${prev.name}`} onClick={linkClick(`/docs/components/${prev.name}`)} className="group rounded-2xl border border-line p-4 hover:border-accent/50">
            <span className="lbl text-muted">← Previous</span>
            <div className="mt-1.5 text-[14px] font-medium group-hover:text-accent">{prev.title}</div>
          </a>
        ) : <span />}
        {next && (
          <a href={`/docs/components/${next.name}`} onClick={linkClick(`/docs/components/${next.name}`)} className="group rounded-2xl border border-line p-4 text-right hover:border-accent/50">
            <span className="lbl text-muted">Next →</span>
            <div className="mt-1.5 text-[14px] font-medium group-hover:text-accent">{next.title}</div>
          </a>
        )}
      </nav>
    </>
  );
}
