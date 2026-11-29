import { useMemo, useState, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StoreProvider, useStore } from './store';
import type { Store } from './store';
import Nav from './components/Nav';
import Toast from './components/Toast';
import ControlBar from './components/ControlBar';
import CodeDrawer from './components/CodeDrawer';
import type { DrawerView } from './components/CodeDrawer';
import Overview from './views/Overview';
import IconView from './views/IconView';
import WidgetView from './views/WidgetView';
import ComponentView from './views/ComponentView';
import About from './views/About';
import { ALL, ANIMS, motionFor } from './lib/icons';
import { WIDGETS } from './lib/wcode';
import { WIDGET_NODES } from './components/Widgets';
import { COMPONENTS } from './lib/ccode';
import { KIT_NODES } from './components/Kits';
import { Copy, FileCode2 } from 'lucide-react';
import SiteBackground from './components/SiteBackground';
import { isInstallable } from './lib/install';
import { usePath, setMeta, HOME_META } from './lib/router';
import Docs from './views/docs/Docs';
import { useEffect } from 'react';

const DUR: Record<string, number> = {
  draw: 2.6, trace: 3.4, breathe: 3.2, heartbeat: 1.5, swing: 2.1, flicker: 2.6,
  flip: 2.6, spin: 2.2, steps: 2, pulse: 1.9, bounce: 1.7, nudge: 1.9,
};

/* ---------- icon inspector preview ---------- */
function IconPreview({ name }: { name: string }) {
  const s = useStore();
  const def = ALL.find((d) => d.label === name)!;
  const [a, setA] = useState(() => motionFor(def.anim, 'auto'));
  const Icon = def.comp;

  const svgString = () =>
    renderToStaticMarkup(
      createElement(Icon, { size: s.size * 2, strokeWidth: s.stroke, color: s.accent })
    );

  return (
    <div className="flex flex-col items-center gap-6">
      <span
        className={`glyph a-${a} text-accent`}
        style={{ ['--dur' as string]: `${(DUR[a] ?? 2.4) / s.speed}s` }}
      >
        <Icon size={96} strokeWidth={Math.max(1, s.stroke - 0.2)} />
      </span>
      <div className="flex flex-wrap justify-center gap-1.5 max-w-sm">
        {ANIMS.filter((x) => x.id !== 'auto').map((x) => (
          <button
            key={x.id}
            onClick={() => setA(x.id)}
            className={`press rounded-full border px-2.5 py-1 font-mono text-[9px] tracking-wider transition-colors ${
              a === x.id ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-fg'
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => s.copy(svgString(), 'Raw SVG copied')}
          className="press flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[11px] text-muted hover:text-fg hover:border-accent/60"
        >
          <Copy size={13} /> Copy SVG
        </button>
        <button
          onClick={() =>
            s.copy(
              `import { ${def.name} } from 'lucide-react'`,
              'Import line copied'
            )
          }
          className="press flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[11px] text-muted hover:text-fg hover:border-accent/60"
        >
          <FileCode2 size={13} /> Copy import
        </button>
      </div>
    </div>
  );
}

/* ---------- drawer data resolution ---------- */
function resolveDrawer(s: Store): DrawerView | null {
  if (!s.drawer) return null;

  if (s.drawer.kind === 'icon') {
    const def = ALL.find((d) => d.label === (s.drawer as { id: string }).id);
    if (!def) return null;
    const a = motionFor(def.anim, s.anim);
    const dur = ((DUR[a] ?? 2.4) / s.speed).toFixed(1);
    return {
      title: def.name,
      subtitle: `GLYPH / ${def.catLabel.toUpperCase()}`,
      tags: [`anim: ${a}`, 'lucide', `${s.size}px`, `stroke ${s.stroke}`],
      preview: <IconPreview name={def.label} />,
      codes: {
        web: `import { ${def.name} } from 'lucide-react';

export function ${def.name}Glyph() {
  return (
    <span className="glyph a-${a}" style={{ '--dur': '${dur}s' }}>
      <${def.name} size={${s.size}} strokeWidth={${s.stroke}} />
    </span>
  );
}

/* ---- doto-ui.css : animation "${a}" ---- */
.glyph { display: inline-flex; }
.glyph svg { transform-origin: 50% 50%; }
.a-${a} svg ${a === 'draw' || a === 'trace' ? ':where(path,circle,line,polyline,rect)' : ''} {
${a === 'draw' ? `  stroke-dasharray: 96; stroke-dashoffset: 96;
  animation: k-draw var(--dur, 2.6s) cubic-bezier(.65,.02,.23,1) infinite;
}
@keyframes k-draw {
  0% { stroke-dashoffset: 96; stroke-opacity: 0; }
  8% { stroke-opacity: 1; }
  52%, 78% { stroke-dashoffset: 0; }
  100% { stroke-dashoffset: -96; stroke-opacity: 0; }
}` : a === 'spin' ? `  animation: k-spin var(--dur, 2.2s) linear infinite;
}
@keyframes k-spin { to { transform: rotate(360deg); }` : a === 'pulse' ? `  animation: k-pulse var(--dur, 1.9s) ease-in-out infinite;
}
@keyframes k-pulse { 50% { transform: scale(1.22); }` : a === 'shake' ? `  animation: k-shake var(--dur, 1.6s) ease-in-out infinite;
}
@keyframes k-shake {
  12% { transform: rotate(-14deg); } 24% { transform: rotate(12deg); }
  36% { transform: rotate(-9deg); } 60%, 100% { transform: rotate(0); }
}` : `  animation: k-${a} var(--dur, ${dur}s) ease-in-out infinite;
}`}`,
        android: `@Composable
fun ${def.name}Glyph(size: Dp = ${s.size}.dp) {
    // 1. export the SVG above into res/drawable/ic_${def.label.replace(/-/g, '_')}.xml
    // 2. drive the same "${a}" motion with an InfiniteTransition
    val transition = rememberInfiniteTransition(label = "${a}")
    ${a === 'spin' || a === 'steps' ? `val angle by transition.animateFloat(0f, 360f,
        infiniteRepeatable(tween(${Math.round((DUR[a] ?? 2.2) * 1000)}, easing = LinearEasing)), label = "r")
    Icon(
        painter = painterResource(R.drawable.ic_${def.label.replace(/-/g, '_')}),
        contentDescription = "${def.label}",
        tint = NotingTheme.accent,
        modifier = Modifier.size(size).rotate(angle)
    )` : `val scale by transition.animateFloat(1f, ${a === 'heartbeat' ? '1.28f' : '1.15f'},
        infiniteRepeatable(tween(${Math.round((DUR[a] ?? 2) * 500)}, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "s")
    Icon(
        painter = painterResource(R.drawable.ic_${def.label.replace(/-/g, '_')}),
        contentDescription = "${def.label}",
        tint = NotingTheme.accent,
        modifier = Modifier.size(size).scale(scale)
    )`}
}`,
        ios: `import SwiftUI

struct ${def.name}Glyph: View {
    // add ic_${def.label.replace(/-/g, '_')} (SVG) to your asset catalog
    @State private var on = false
    private let motion = "${a}"

    var body: some View {
        Image("ic_${def.label.replace(/-/g, '_')}")
            .renderingMode(.template)
            .resizable()
            .frame(width: ${s.size}, height: ${s.size})
            .foregroundStyle(Color.accent)
            ${a === 'spin' || a === 'steps' ? `.rotationEffect(.degrees(on ? 360 : 0))
            .animation(.linear(duration: ${dur}).repeatForever(autoreverses: false), value: on)` : `.scaleEffect(on ? ${a === 'heartbeat' ? '1.28' : '1.15'} : 1)
            .animation(.easeInOut(duration: ${(DUR[a] ?? 2) / 2}).repeatForever(autoreverses: true), value: on)`}
            .onAppear { on = true }
    }
}`,
      },
    };
  }

  if (s.drawer.kind === 'widget') {
    const w = WIDGETS.find((x) => x.id === (s.drawer as { id: string }).id);
    if (!w) return null;
    const Node = WIDGET_NODES[w.id];
    return {
      title: w.title,
      subtitle: 'WIDGET / GLYPH OS',
      tags: ['live', 'bento', 'web · android · ios'],
      preview: <Node />,
      codes: { web: w.web, android: w.android, ios: w.ios },
      install: isInstallable(w.id) ? w.id : undefined,
    };
  }

  const c = COMPONENTS.find((x) => x.id === (s.drawer as { id: string }).id);
  if (!c) return null;
  const Node = KIT_NODES[c.id];
  return {
    title: c.title,
    subtitle: 'COMPONENT / UI KIT',
    tags: ['interactive', 'web · android · ios'],
    preview: (
      <div className="grid place-items-center min-h-[220px]">
        <Node />
      </div>
    ),
    codes: { web: c.web, android: c.android, ios: c.ios },
    install: isInstallable(c.id) ? c.id : undefined,
  };
}

/* ---------- shell ---------- */
function Shell() {
  const s = useStore();
  const drawerData = useMemo(() => resolveDrawer(s), [s]);
  const path = usePath();
  const inDocs = path.startsWith('/docs');
  useEffect(() => { if (!inDocs) setMeta(HOME_META.title, HOME_META.description, '/'); }, [inDocs]);
  return (
    <div className="relative isolate min-h-screen">
      <SiteBackground />
      <div className="relative z-[1] min-h-screen">
        <Nav />
        {!inDocs && s.tab === 'icons' && <ControlBar />}
        {inDocs ? (
          <main key="docs" className="pt-[62px] pop-in">
            <Docs path={path} />
          </main>
        ) : s.tab === 'overview' ? (
          <div key="overview" className="pop-in">
            <Overview />
          </div>
        ) : (
          <main key={s.tab} className="pt-[62px] pop-in">
            {s.tab === 'icons' && <IconView />}
            {s.tab === 'widgets' && <WidgetView />}
            {s.tab === 'components' && <ComponentView />}
            {s.tab === 'about' && <About />}
          </main>
        )}
        <Toast />
        <CodeDrawer data={drawerData} onClose={s.closeDrawer} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
