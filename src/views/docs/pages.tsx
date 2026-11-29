import type { ReactNode } from 'react';
import { H1, H2, H3, P, C, A, Code, Callout, Table, Steps, List } from './ui';
import CopyCommand from '../../components/CopyCommand';
import { CLI_VERSION, GITHUB_URL, NPM_URL, ITEMS, HELPERS, REGISTRY, INIT_CMD, SHADCN_REGISTRY, SHADCN_REGISTRY_ADD, shadcnCmd, shadcnNsCmd } from '../../lib/install';

export interface DocPage {
  slug: string;            // path after /docs ('' = introduction)
  title: string;
  section: 'Getting started' | 'Guides' | 'Project';
  description: string;
  keywords: string;
  render: () => ReactNode;
}

const N = ITEMS.length;
const H = HELPERS.map((h) => h.name).join(', ');
const BASE_DEPS = REGISTRY.dependencies.join(', ');

/* ─────────────────────────── Introduction ─────────────────────────── */
function Introduction() {
  return (
    <>
      <H1 kicker="Docs / Introduction" lead={<>Doto UI is an open-source collection of dot-matrix React components for Tailwind CSS v4 — monochrome surfaces, one red accent, LED-style type and spring motion. You add components with a CLI and own every line of the code.</>}>
        Introduction
      </H1>
      <CopyCommand cmd={INIT_CMD} className="max-w-md" />

      <H2>What it is</H2>
      <P>
        Doto UI is not a package you import from <C>node_modules</C>. It is a registry of {N} self-contained <C>.tsx</C> components.
        The <A href="/docs/cli">doto-ui-cli</A> copies the ones you pick into your project, together with the few small helpers
        they share ({H}), and rewrites the imports so everything resolves. After that the files are yours: read them, change them, delete what you don't need.
      </P>
      <List items={[
        <><b className="font-semibold text-fg">Dot-matrix everywhere</b> — a 5×7 dot font, dot canvases, LED marquees, glyph progress bars and the Doto typeface.</>,
        <><b className="font-semibold text-fg">One accent</b> — black and white surfaces plus a single <C>--accent</C> colour you can swap in one line.</>,
        <><b className="font-semibold text-fg">Motion with feel</b> — springs, flips, magnify docks, liquid switches, swipe decks.</>,
        <><b className="font-semibold text-fg">No runtime</b> — no provider, no theme context, no CSS-in-JS. React + Tailwind + a token stylesheet.</>,
        <><b className="font-semibold text-fg">Dark and light</b> — set <C>data-theme="light"</C> on <C>&lt;html&gt;</C> and every token flips.</>,
      ]} />

      <H2>Why copy instead of install?</H2>
      <P>
        Visual components tend to need small changes: a label, a colour, a size, a different easing. Hiding them behind a versioned package
        turns every tweak into a fork or a prop request. Copying the source keeps the components honest — each one is a single readable file —
        and your bundle only contains what you actually use.
      </P>

      <H2>What's in the box</H2>
      <Table head={['Piece', 'Where', 'Installable with the CLI']} rows={[
        [`${N} kit components`, <C>src/kit/*.tsx</C>, 'Yes — see Components'],
        [`${HELPERS.length} shared helpers`, <>{H}</>, 'Yes — added automatically when a component needs them'],
        ['Showcase widgets, extra controls, animated icons', <C>src/components, src/lib</C>, 'No — open the code drawer on the site and copy'],
      ]} />

      <H2>Inspiration and trademarks</H2>
      <Callout title="Independent project">
        Doto UI is inspired by the visual language of Nothing OS: dot-matrix type, glyph lighting and a single red accent. It is an independent,
        open-source project and is <b>not affiliated with, endorsed by, or sponsored by Nothing Technology Limited</b>. "Nothing" and "Nothing OS"
        are trademarks of their respective owner. The name "Doto" comes from the open-source <A href="https://fonts.google.com/specimen/Doto">Doto typeface</A> the library uses.
      </Callout>

      <H2>Next steps</H2>
      <List items={[
        <><A href="/docs/installation">Install</A> Doto UI in a Vite or Next.js project.</>,
        <>Browse the <A href="/docs/components">component pages</A> — each has a live preview and its install command.</>,
        <>Make it yours with <A href="/docs/theming">theming</A>.</>,
      ]} />
    </>
  );
}

/* ─────────────────────────── Installation ─────────────────────────── */
function Installation() {
  return (
    <>
      <H1 kicker="Docs / Installation" lead="Set up Doto UI in an existing React project in under a minute.">Installation</H1>

      <H2>Requirements</H2>
      <Table head={['Requirement', 'Version', 'Notes']} rows={[
        ['React', '18 or 19', 'Components are plain function components with hooks.'],
        ['Tailwind CSS', 'v4', 'Doto tokens use the CSS-first @theme block. v3 is not supported.'],
        ['Bundler / framework', 'Vite or Next.js', 'Any React setup with Tailwind v4 works; Vite and Next.js are detected automatically.'],
        ['Node.js', '18+', 'Needed to run the CLI (it uses the built-in fetch).'],
        ['TypeScript', 'recommended', 'Files are .tsx. In a JS project, rename them or let your bundler strip the types.'],
      ]} />
      <Callout>
        No Tailwind yet? Follow the official Tailwind v4 install guide for <A href="https://tailwindcss.com/docs/installation/using-vite">Vite</A> or <A href="https://tailwindcss.com/docs/installation/framework-guides/nextjs">Next.js</A> first,
        so your global stylesheet contains <C>@import "tailwindcss";</C>.
      </Callout>

      <H2>Install</H2>
      <Steps>{[
        <>
          <P>Run <C>init</C> from your project root. It asks where components should go and which stylesheet to wire into (accept the defaults with <C>--yes</C>).</P>
          <Code code={INIT_CMD} lang="bash" />
        </>,
        <>
          <P>Add the components you want. Names come from <C>npx doto-ui-cli list</C> or the <A href="/docs/components">component pages</A>.</P>
          <Code code={`npx doto-ui-cli add flip-clock dock\n# or everything:\nnpx doto-ui-cli add --all`} lang="bash" />
        </>,
        <>
          <P>Import and render. Every file default-exports its component.</P>
          <Code title="src/App.tsx" code={`import FlipClock from './components/doto/flip-clock';\n\nexport default function App() {\n  return (\n    <main className="grid min-h-screen place-items-center bg-bg text-fg">\n      <FlipClock />\n    </main>\n  );\n}`} lang="tsx" />
        </>,
      ]}</Steps>

      <H2>What init writes</H2>
      <Table head={['File', 'What it is']} rows={[
        [<C>doto.css</C>, <>Written next to your global stylesheet. Holds the Tailwind <C>@theme</C> mapping (<C>bg-bg</C>, <C>text-fg</C>, <C>text-accent</C>, <C>font-dot</C>…), the dark and light CSS variables, and the utility classes and keyframes the components use. Imported right after <C>@import "tailwindcss";</C>. With <C>--css-mode inline</C> the same block is appended to your stylesheet between <C>/* doto-ui:start */</C> and <C>/* doto-ui:end */</C> markers instead.</>],
        ['Font import', <>A Google Fonts <C>@import url(…)</C> for Doto, Inter and JetBrains Mono, placed at the very top of your global stylesheet (CSS requires <C>@import</C> before other rules). Skipped if it is already there.</>],
        [<C>doto.json</C>, <>Project config read by <C>add</C>: framework, whether to add <C>'use client'</C>, the components directory, the helpers directory and the CSS paths.</>],
        ['Dependencies', <>{BASE_DEPS} — installed with the package manager your lockfile points to (npm, pnpm, yarn or bun). Skip with <C>--skip-install</C>.</>],
        [<C>src/components/doto/</C>, <>The components directory is created (or <C>components/doto</C> when the project has no <C>src</C> folder). Change it with <C>--dir</C>.</>],
      ]} />
      <Code title="doto.json" lang="json" code={`{
  "framework": "vite",
  "rsc": false,
  "tsx": true,
  "componentsDir": "src/components/doto",
  "helpersDir": "src/components/doto/lib",
  "css": { "global": "src/index.css", "file": "src/doto.css", "mode": "file" }
}`} />
      <Code title="src/index.css — after init" lang="css" code={`@import url('https://fonts.googleapis.com/css2?family=Doto:ROND,wght@0..100,100..900&family=Inter:wght@400..700&family=JetBrains+Mono:wght@400;500;600&display=swap');
@import "tailwindcss";
@import "./doto.css";

/* …your styles… */`} />

      <H2>What add writes</H2>
      <P>
        Each component lands in <C>componentsDir</C> as <C>&lt;name&gt;.tsx</C>. Helpers it imports land once in <C>helpersDir</C> (<C>…/doto/lib</C>), and the component's
        relative imports are rewritten to point at them. The showcase-only <C>meta</C> export (title, Compose and SwiftUI snippets) is stripped. Existing files are never
        overwritten silently: identical files are skipped, changed ones prompt (or need <C>--overwrite</C>).
      </P>
      <Code lang="text" code={`src/components/doto/
├─ flip-clock.tsx
├─ dock.tsx
└─ lib/
   └─ tokens.ts`} />
      <P>Prefer not to use the CLI? See <A href="/docs/manual-installation">Manual installation</A>.</P>

      <H2>Install with shadcn</H2>
      <P>
        Already using <A href="https://ui.shadcn.com">shadcn/ui</A>? Every Doto UI component is also published as a shadcn registry item at <C>{SHADCN_REGISTRY}/&lt;name&gt;.json</C>,
        so the official <C>shadcn</C> CLI can install it into any project that has a <C>components.json</C> (run <C>npx shadcn@latest init</C> first if it does not).
        No <C>doto-ui-cli init</C> needed.
      </P>
      <Steps>{[
        <>
          <P>Add a component by URL:</P>
          <Code code={`${shadcnCmd('flip-clock')}\n${shadcnCmd('dock')}`} lang="bash" />
        </>,
        <>
          <P>Or register the <C>@doto-ui</C> namespace once and use short names. Either run the command, or add the <C>registries</C> entry to <C>components.json</C> yourself:</P>
          <Code code={`${SHADCN_REGISTRY_ADD}\n${shadcnNsCmd('dock')}\nnpx shadcn@latest list @doto-ui`} lang="bash" />
          <Code title="components.json" lang="json" code={`{
  "registries": {
    "@doto-ui": "${SHADCN_REGISTRY}/{name}.json"
  }
}`} />
        </>,
        <>
          <P>Import and render:</P>
          <Code title="src/App.tsx" code={`import FlipClock from '@/components/doto-ui/flip-clock';\n\nexport default function App() {\n  return <FlipClock />;\n}`} lang="tsx" />
        </>,
      ]}</Steps>
      <H3>What the shadcn install writes</H3>
      <Table head={['Item', 'What it is']} rows={[
        [<C>components/doto-ui/&lt;name&gt;.tsx</C>, <>The component, plus any helper it imports (<C>tokens.ts</C>, <C>sfx.ts</C>, <C>glass.tsx</C>…) in the same folder, under your <C>components</C> alias.</>],
        [<C>doto-theme</C>, <>Installed once as a registry dependency. Adds the <C>--doto-*</C> variables to <C>:root</C> (light) and <C>.dark</C> (dark), the <C>--color-doto-*</C> and <C>--font-dot</C> theme keys, the utility classes (<C>glass</C>, <C>lbl</C>, <C>spring</C>, <C>dotted</C>…) and keyframes to your global CSS.</>],
        ['Fonts', <>Self-hosted <C>@fontsource-variable/doto</C>, <C>inter</C> and <C>jetbrains-mono</C>, imported at the top of your global CSS.</>],
        ['Dependencies', <><C>lucide-react</C> for the components that use icons.</>],
      ]} />
      <Callout title="Namespaced tokens">
        shadcn/ui already defines <C>--accent</C>, <C>--muted</C> and <C>--background</C>, so the shadcn build of Doto UI prefixes its own variables and colour utilities:
        <C>var(--doto-accent)</C>, <C>text-doto-muted</C>, <C>bg-doto-fg</C>. Your existing shadcn components are not touched. Doto follows shadcn's dark mode: add the <C>dark</C> class to an ancestor for the dark palette.
      </Callout>
    </>
  );
}

/* ─────────────────────────── CLI reference ─────────────────────────── */
function Cli() {
  return (
    <>
      <H1 kicker="Docs / CLI" lead={<>The <C>doto-ui-cli</C> package (v{CLI_VERSION}) runs with npx — nothing to install globally. It reads <C>registry.json</C> from the GitHub repo and copies source files into your project.</>}>CLI reference</H1>
      <div className="flex flex-wrap gap-2">
        <a href={NPM_URL} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted hover:border-accent/60 hover:text-fg">npm · doto-ui-cli@{CLI_VERSION}</a>
        <a href={`${GITHUB_URL}/tree/main/packages/cli`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted hover:border-accent/60 hover:text-fg">source · packages/cli</a>
      </div>

      <H2>Commands</H2>
      <H3><C>init</C></H3>
      <P>Detects the framework (Next.js, Vite or plain React) and Tailwind version, wires the tokens and fonts into your stylesheet, installs the base dependencies and writes <C>doto.json</C>. Warns (and asks before continuing) when React or Tailwind v4 is missing. Re-running it on a configured project re-initialises after a confirmation.</P>
      <Code lang="bash" code={`npx doto-ui-cli init
npx doto-ui-cli init --yes                         # defaults, no prompts
npx doto-ui-cli init --dir src/ui/doto             # custom components folder
npx doto-ui-cli init --css app/globals.css --css-mode inline`} />

      <H3><C>add &lt;name…&gt;</C></H3>
      <P>Copies one or more components and every helper they depend on (transitively), rewrites imports, adds <C>'use client'</C> for Next.js App Router projects and installs any extra npm packages a component needs. Unknown names get "did you mean" suggestions and nothing is written. With no names in an interactive terminal it opens a multi-select.</P>
      <Code lang="bash" code={`npx doto-ui-cli add flip-clock
npx doto-ui-cli add dock morph-menu status-bar
npx doto-ui-cli add --all
npx doto-ui-cli add liquid-switch --overwrite      # refresh a file you already have`} />

      <H3><C>list</C> <span className="text-muted">(alias <C>ls</C>)</span></H3>
      <P>Prints every component grouped by category with a one-line description.</P>
      <Code lang="bash" code="npx doto-ui-cli list" />

      <H2>Flags</H2>
      <Table head={['Flag', 'Applies to', 'What it does']} rows={[
        [<C>-y, --yes</C>, 'all', 'Accept defaults and never prompt. Also implied when stdin/stdout is not a TTY (CI).'],
        [<C>-o, --overwrite</C>, 'init, add', 'Replace files that already exist and differ (component files, doto.css, the inline token block).'],
        [<C>-c, --cwd &lt;dir&gt;</C>, 'all', 'Run against another project folder instead of the current directory.'],
        [<C>-a, --all</C>, 'add', 'Add every component in the registry.'],
        [<C>--dir &lt;path&gt;</C>, 'init', 'Components directory. Default src/components/doto (or components/doto without src/). Helpers go to <dir>/lib.'],
        [<C>--css &lt;path&gt;</C>, 'init', 'The global stylesheet to wire tokens into (the one with @import "tailwindcss").'],
        [<C>--css-mode &lt;file|inline&gt;</C>, 'init', 'file (default): a separate doto.css imported after Tailwind. inline: append the tokens to your stylesheet between markers.'],
        [<C>--ref &lt;git-ref&gt;</C>, 'add, list, init', 'Registry branch, tag or commit to read from. Default main. Pin it for reproducible installs.'],
        [<C>--registry &lt;path|url&gt;</C>, 'add, list, init', 'Use a local registry.json (or the folder holding it) or a custom URL — handy for testing your own components.'],
        [<C>--skip-install</C>, 'init, add', 'Do not run the package manager; the CLI prints the command to run yourself.'],
        [<C>-h, --help</C>, '—', 'Usage.'],
        [<C>-v, --version</C>, '—', 'Print the CLI version.'],
      ]} />
      <Callout>
        <C>ref</C> and <C>registry</C> can also be saved in <C>doto.json</C> so every <C>add</C> uses them. Flags win over the file.
      </Callout>

      <H2>Examples</H2>
      <Code lang="bash" code={`# CI / scripted setup
npx doto-ui-cli init --yes --skip-install && npx doto-ui-cli add --all --yes

# pin the registry to a commit
npx doto-ui-cli add flip-clock --ref <commit-sha>

# try components from a local clone of the repo
npx doto-ui-cli add my-widget --registry ../doto-ui

# a project in a sub-folder of a monorepo
npx doto-ui-cli add dock --cwd apps/web`} />

      <H2>Windows</H2>
      <List items={[
        <>Works in PowerShell, Command Prompt and Git Bash. Paths in <C>doto.json</C> and rewritten imports always use forward slashes, so a config made on Windows works on macOS/Linux and vice versa.</>,
        <>If PowerShell refuses to run <C>npx</C> because of the script execution policy, call <C>npx.cmd doto-ui-cli init</C> or run the command from Command Prompt.</>,
        <>Pass Windows paths with forward slashes or quotes: <C>--cwd "C:/code/my app"</C>.</>,
        <>Files keep your line endings: an existing stylesheet with CRLF line endings is edited with CRLF.</>,
      ]} />

      <H2>Troubleshooting</H2>
      <Table head={['Message', 'Fix']} rows={[
        ['No package.json in …', <>Run the CLI from your project root or pass <C>--cwd</C>.</>],
        ['No doto.json in …', <>Run <C>npx doto-ui-cli init</C> before <C>add</C>.</>],
        ['Tailwind v3 detected', <>Doto UI needs Tailwind v4. Upgrade with <C>npx @tailwindcss/upgrade</C>, then re-run init.</>],
        ['Unknown component "…"', <>Check the name with <C>npx doto-ui-cli list</C> — names are kebab-case file names, e.g. <C>flip-clock</C>.</>],
        ['… exists — skipped', <>You edited the file locally. Use <C>--overwrite</C> to replace it with the registry version.</>],
        ['Install failed', <>The CLI prints the exact install command — run it yourself, or re-run with <C>--skip-install</C>.</>],
        ['HTTP / fetch errors', <>The registry is read from raw.githubusercontent.com. Check your proxy/firewall, or clone the repo and use <C>--registry ./doto-ui</C>.</>],
        ['Styles look unstyled', <>Make sure <C>@import "./doto.css";</C> comes after <C>@import "tailwindcss";</C>, and that the font <C>@import url(…)</C> is the first line of the file.</>],
        ['Hooks error in Next.js', <>Your project was set up before <C>app/</C> existed, so <C>rsc</C> is false. Set <C>"rsc": true</C> in doto.json and re-add with <C>--overwrite</C>, or add <C>'use client'</C> yourself.</>],
      ]} />
    </>
  );
}

/* ─────────────────────────── Theming ─────────────────────────── */
function Theming() {
  return (
    <>
      <H1 kicker="Docs / Theming" lead="Everything is driven by a handful of CSS variables. Change them anywhere — :root, a wrapper element, or at runtime.">Theming</H1>

      <H2>CSS variables</H2>
      <Table head={['Variable', 'Dark', 'Light', 'Tailwind class']} rows={[
        [<C>--bg</C>, '#000000', '#f1f1ef', 'bg-bg'],
        [<C>--panel</C>, '#0b0b0b', '#fafaf9', 'bg-panel'],
        [<C>--surface</C>, '#161616', '#ffffff', 'var(--surface)'],
        [<C>--fg</C>, '#f4f4f2', '#111111', 'text-fg'],
        [<C>--muted</C>, '#86868b', '#76767a', 'text-muted'],
        [<C>--line</C>, 'white 8%', 'black 8%', 'border-line'],
        [<C>--soft</C>, 'white 5%', 'black 4%', 'bg-soft'],
        [<C>--accent</C>, '#ff1f2c', '#ff1f2c', 'text-accent, bg-accent'],
      ]} />
      <P>The <C>@theme</C> block in <C>doto.css</C> maps these to Tailwind colours and fonts, so <C>bg-bg</C>, <C>text-fg</C>, <C>border-line</C>, <C>font-dot</C> and <C>font-mono</C> work in your own markup too.</P>

      <H2>Dark and light</H2>
      <P>Dark is the default. Light mode is an attribute on any ancestor — usually <C>&lt;html&gt;</C>:</P>
      <Code lang="html" code={`<html data-theme="light">`} />
      <Code title="theme toggle" lang="tsx" code={`export function ThemeToggle() {
  const flip = () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  };
  return <button onClick={flip}>Toggle theme</button>;
}`} />
      <Callout>Some widgets are deliberately dark "device" faces (for example the activity rings) and stay dark in light mode, like a phone screen on a white desk.</Callout>

      <H2>Changing the accent colour</H2>
      <P>One variable recolours every LED, glow, active state and highlight:</P>
      <Code title="your global CSS" lang="css" code={`:root {
  --accent: #3e8bff;   /* any colour */
}`} />
      <Code title="at runtime" lang="ts" code={`document.documentElement.style.setProperty('--accent', '#00d46a');`} />
      <P>Scope it to part of the page by setting the variable on a wrapper: <C>{`<section style={{ '--accent': '#ffb800' } as React.CSSProperties}>`}</C>.</P>

      <H2>The dot font</H2>
      <P>
        Headings use <A href="https://fonts.google.com/specimen/Doto">Doto</A>, a variable dot-matrix typeface, through the <C>font-dot</C> class
        (weight 800, fully rounded dots via <C>font-variation-settings: "ROND" 100</C>). Body text uses Inter and code uses JetBrains Mono.
      </P>
      <Code lang="tsx" code={`<h1 className="font-dot text-5xl">GLYPH 01</h1>
<span className="lbl text-muted">Status</span>   {/* mono, uppercase, wide tracking */}`} />
      <P>
        Components that draw dot-matrix text on a canvas (LED marquee, particle type, dot lens) use the <C>dotfont</C> helper — a built-in 5×7 bitmap
        font covering A–Z, 0–9 and basic punctuation — so they never wait for a web font. To self-host fonts instead of Google Fonts, remove the
        <C>@import url(…)</C> line and declare <C>@font-face</C> rules for the same family names.
      </P>

      <H2>Sounds</H2>
      <P>Many components play short synthesised UI sounds through the <C>sfx</C> helper (Web Audio, no audio files). Turn them off globally:</P>
      <Code lang="ts" code={`import { sfx } from './components/doto/lib/sfx';\n\nsfx.setEnabled(false);`} />
    </>
  );
}

/* ─────────────────────────── Next.js ─────────────────────────── */
function NextJs() {
  return (
    <>
      <H1 kicker="Docs / Next.js" lead="Doto UI works with the Next.js App Router. The CLI handles the client boundary for you.">Usage with Next.js</H1>
      <H2>Set up</H2>
      <Steps>{[
        <><P>Create the app with Tailwind (Next.js 15+ sets up Tailwind v4 by default):</P><Code lang="bash" code="npx create-next-app@latest my-app --tailwind --app" /></>,
        <><P>Run init. It finds <C>app/globals.css</C> (or <C>src/app/globals.css</C>), detects the App Router and stores <C>"rsc": true</C> in doto.json.</P><Code lang="bash" code={`cd my-app\nnpx doto-ui-cli init`} /></>,
        <><P>Add components. Each file gets <C>'use client'</C> at the top, because they use state, effects and browser APIs.</P><Code lang="bash" code="npx doto-ui-cli add flip-clock dock" /></>,
      ]}</Steps>

      <H2>Using a component in a Server Component</H2>
      <P>Pages and layouts stay Server Components. Import the client component and render it — Next.js draws the boundary at the file with <C>'use client'</C>.</P>
      <Code title="app/page.tsx" lang="tsx" code={`import FlipClock from '@/components/doto/flip-clock';

export default function Page() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg text-fg">
      <FlipClock />
    </main>
  );
}`} />
      <Callout>
        The <C>@/</C> alias assumes the default <C>tsconfig</C> paths from create-next-app. Without it, use a relative import.
        Without a <C>src</C> folder the components live in <C>components/doto</C>.
      </Callout>

      <H2>Dark / light with the App Router</H2>
      <Code title="app/layout.tsx" lang="tsx" code={`export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}`} />
      <P>Toggle the attribute from a small client component (see <A href="/docs/theming">Theming</A>). <C>suppressHydrationWarning</C> avoids a warning if a script changes the theme before hydration.</P>

      <H2>Pages Router</H2>
      <P>No <C>'use client'</C> is needed. Import the components in any page; import your global CSS in <C>pages/_app.tsx</C> as usual.</P>
      <Callout tone="warn" title="Canvas components">Components that measure the window or draw on a canvas only run in the browser. They render fine inside Server Components because they are client components, but don't call their helpers from server code.</Callout>
    </>
  );
}

/* ─────────────────────────── Manual install ─────────────────────────── */
function Manual() {
  return (
    <>
      <H1 kicker="Docs / Manual installation" lead="Every component is a single file. You can copy it by hand — the CLI only automates these steps.">Manual installation</H1>
      <Steps>{[
        <><P>Install the base dependencies:</P><Code lang="bash" code="npm install clsx tailwind-merge lucide-react" /></>,
        <><P>Copy the tokens. Download <A href={`${GITHUB_URL}/blob/main/registry/doto.css`}>registry/doto.css</A> next to your global stylesheet and import it after Tailwind. Add the font import at the very top:</P>
          <Code lang="css" code={`@import url('https://fonts.googleapis.com/css2?family=Doto:ROND,wght@0..100,100..900&family=Inter:wght@400..700&family=JetBrains+Mono:wght@400;500;600&display=swap');
@import "tailwindcss";
@import "./doto.css";`} /></>,
        <><P>Copy the component from <A href={`${GITHUB_URL}/tree/main/src/kit`}>src/kit</A> (each component page links its exact source file).</P></>,
        <><P>Copy the helpers it imports. The table below lists where each one lives; put them in a <C>lib</C> folder next to the component and fix the import paths.</P></>,
        <><P>Delete the showcase-only bits at the bottom of the file: the <C>/* @meta */</C> block with <C>export const meta</C>, and the <C>import type {'{ KitMeta }'} from './registry'</C> line. In Next.js App Router, add <C>'use client'</C> as the first line.</P></>,
      ]}</Steps>

      <H2>Helpers</H2>
      <Table head={['Helper', 'Source file', 'What it does']} rows={HELPERS.map((h) => [
        <C>{h.name}</C>,
        <A href={`${GITHUB_URL}/blob/main/${h.files[0].path}`}>{h.files[0].path}</A>,
        ({ tokens: 'Shared colours (accent, ink, lines) and the spring easing.', dotfont: '5×7 bitmap dot font for canvas text.', dots: 'DotIcon — small dot-matrix pictograms (heart, bolt, …).', sfx: 'Synthesised Web Audio UI sounds (toggle with sfx.setEnabled).', glass: 'The liquid-glass surface wrapper and hairline helpers.' } as Record<string, string>)[h.name] ?? h.description,
      ])} />
      <Callout>The CLI is the safer route: it resolves helpers transitively and rewrites the imports for you. Manual copying is handy for one-off experiments or projects that can't run npx.</Callout>
    </>
  );
}

/* ─────────────────────────── Contributing ─────────────────────────── */
function Contributing() {
  return (
    <>
      <H1 kicker="Docs / Contributing" lead={<>Ideas, bug reports and new components are welcome. The full guidelines live in <A href={`${GITHUB_URL}/blob/main/CONTRIBUTING.md`}>CONTRIBUTING.md</A>.</>}>Contributing</H1>
      <H2>Run the site locally</H2>
      <Code lang="bash" code={`git clone https://github.com/MrRealORG/doto-ui.git
cd doto-ui
npm ci
npm run dev        # http://localhost:5173`} />

      <H2>Add a component</H2>
      <Steps>{[
        <><P>Create <C>src/kit/&lt;name&gt;.tsx</C>. The file name is the component's CLI name, so use kebab-case.</P></>,
        <><P>Default-export the component and add a <C>meta</C> export after a <C>/* @meta */</C> marker. The showcase and the docs pick it up automatically.</P>
          <Code title="src/kit/signal-bars.tsx" lang="tsx" code={`import { useState } from 'react';
import { ACC } from './tokens';
import type { KitMeta } from './registry';

export default function SignalBars() {
  const [level, setLevel] = useState(3);
  return (
    <button onClick={() => setLevel((l) => (l + 1) % 5)} className="flex items-end gap-1">
      {[1, 2, 3, 4].map((b) => (
        <span key={b} className="w-2 rounded-full"
          style={{ height: b * 8, background: b <= level ? ACC : 'var(--line)' }} />
      ))}
    </button>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'signal-bars',
  title: 'Signal Bars',
  group: 'widget',
  desc: 'Four-step signal meter; tap to cycle.',
  android: \`// Compose port (optional)\`,
  ios: \`// SwiftUI port (optional)\`,
};`} /></>,
        <><P>Import helpers with relative paths only (<C>./tokens</C>, <C>../lib/sfx</C>). Components must not import other components — the registry build fails if they do.</P></>,
        <><P>Regenerate the registry and check the build:</P><Code lang="bash" code={`npm run registry      # rebuilds registry.json + registry/doto.css
npx tsc --noEmit -p .
npm run build`} /></>,
        <><P>Commit <C>registry.json</C> together with the component and open a pull request with a screenshot or short clip. Once merged to <C>main</C>, <C>npx doto-ui-cli add &lt;name&gt;</C> works for everyone.</P></>,
      ]}</Steps>

      <H2>Ground rules</H2>
      <List items={[
        'Stay in the design language: monochrome, one accent via var(--accent), dot-matrix details, spring motion.',
        'One component, one file, no heavy dependencies. lucide-react is fine for icons.',
        'Original work only — no code, artwork or fonts you can’t share under MIT.',
        'Keyboard support, aria labels and prefers-reduced-motion for heavy motion.',
      ]} />

      <H2>Working on the CLI</H2>
      <Code lang="bash" code={`npm run cli:build     # bundles packages/cli with tsup
npm run cli:test      # vitest
node packages/cli/dist/index.js add flip-clock --registry . --cwd ../some-test-app`} />
    </>
  );
}

/* ─────────────────────────── FAQ ─────────────────────────── */
const FAQ: [string, ReactNode][] = [
  ['Is Doto UI an npm package I import?', <>No. Only the CLI is on npm. Components are copied into your project as source, so there is no <C>doto-ui</C> runtime dependency to keep updated.</>],
  ['Is it affiliated with Nothing?', <>No. Doto UI is an independent project inspired by the Nothing OS look. It is not affiliated with, endorsed by, or sponsored by Nothing Technology Limited.</>],
  ['Does it work with Tailwind v3?', <>No. The tokens use Tailwind v4's CSS-first <C>@theme</C>. Upgrade with <C>npx @tailwindcss/upgrade</C>.</>],
  ['Do components take props?', <>Most are self-contained: their labels, values and sizes are constants at the top of the file. Edit the file after adding it — that is the point of owning the code. Each component page lists the props when a component has them.</>],
  ['Can I use it without TypeScript?', <>Yes, but the files are <C>.tsx</C>. Vite and Next.js compile TypeScript out of the box even in JS projects; otherwise rename the file and remove the type annotations.</>],
  ['How do I update a component?', <>Run <C>npx doto-ui-cli add &lt;name&gt; --overwrite</C>. That replaces your copy, so commit or diff your local changes first.</>],
  ['Why isn’t every component on the site installable?', <>The CLI ships the {N} kit components in <C>src/kit</C>. Some showcase widgets, controls and the animated icons are site demos; open their code drawer and copy the source.</>],
  ['Where do the Android and iOS snippets come from?', <>Kit files carry optional Jetpack Compose and SwiftUI reference ports in their <C>meta</C>. They are shown in the site's code drawer and stripped by the CLI.</>],
  ['Can I turn off the sounds?', <>Yes — <C>sfx.setEnabled(false)</C>. See <A href="/docs/theming#sounds">Theming → Sounds</A>.</>],
  ['License?', <>MIT © 2026 Ahmad Raza. Use it in personal and commercial projects.</>],
];
function Faq() {
  return (
    <>
      <H1 kicker="Docs / FAQ">FAQ</H1>
      <div className="border-t border-line">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group border-b border-line py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
              {q}
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line font-mono text-[13px] text-muted transition-transform group-open:rotate-45 group-open:border-accent group-open:text-accent">+</span>
            </summary>
            <div className="pb-5 text-[14px] leading-relaxed text-fg/75">{a}</div>
          </details>
        ))}
      </div>
    </>
  );
}

/* ─────────────────────────── Changelog ─────────────────────────── */
function Changelog() {
  const Entry = ({ v, date, tag, items }: { v: string; date: string; tag: string; items: ReactNode[] }) => (
    <div className="grid gap-2 border-t border-line py-8 sm:grid-cols-[180px_1fr] sm:gap-8">
      <div>
        <div className="font-dot text-[26px] leading-none">{v}</div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-muted">{tag}</span>
          <span className="font-mono text-[10.5px] text-muted">{date}</span>
        </div>
      </div>
      <List items={items} />
    </div>
  );
  return (
    <>
      <H1 kicker="Docs / Changelog" lead="Site and CLI releases.">Changelog</H1>
      <Entry v="shadcn" date="2026-11-29" tag="registry" items={[
        <>Every component is now installable with the official shadcn CLI: <C>{shadcnCmd('flip-clock')}</C>, or <C>{shadcnNsCmd('dock')}</C> with the <C>@doto-ui</C> namespace. See <A href="/docs/installation#install-with-shadcn">Install with shadcn</A>.</>,
        'Component pages and code drawers get a doto-ui-cli | shadcn switch on the install bar.',
      ]} />
      <Entry v="Docs" date="2026-11-29" tag="site" items={[
        'Documentation at /docs: installation, CLI reference, theming, Next.js, manual install, contributing, FAQ.',
        `A page for each of the ${N} components with live preview, install command, files, dependencies and usage.`,
        'Install call-to-action in the hero and nav, a Get started strip, and an install snippet in every code drawer.',
      ]} />
      <Entry v={`CLI ${CLI_VERSION}`} date="2026-11-29" tag="doto-ui-cli" items={[
        <>First public release on npm as <A href={NPM_URL}>doto-ui-cli</A>.</>,
        <><C>init</C>, <C>add</C> (with <C>--all</C>) and <C>list</C>; flags <C>--yes</C>, <C>--overwrite</C>, <C>--cwd</C>, <C>--dir</C>, <C>--css</C>, <C>--css-mode</C>, <C>--ref</C>, <C>--registry</C>, <C>--skip-install</C>.</>,
        'Transitive helper resolution, import rewriting, automatic "use client" for the Next.js App Router, package-manager detection (npm, pnpm, yarn, bun).',
      ]} />
      <Entry v="v1.0.0" date="2026-11-29" tag="site" items={[
        'Doto UI launches: open-source dot-matrix React component library, MIT licensed.',
        `${N} self-registering kit components, live widgets and an animated icon set, with React source plus Compose and SwiftUI reference ports.`,
        'Dark and light themes, swappable accent colour, synthesised UI sounds.',
      ]} />
    </>
  );
}

export const PAGES: DocPage[] = [
  { slug: '', title: 'Introduction', section: 'Getting started', description: 'What Doto UI is: dot-matrix React components for Tailwind CSS v4 that you copy into your project with a CLI.', keywords: 'about what why overview nothing os inspired affiliated', render: Introduction },
  { slug: 'installation', title: 'Installation', section: 'Getting started', description: 'Install Doto UI with npx doto-ui-cli init or the shadcn CLI: requirements, steps and the files each writes.', keywords: 'install setup requirements react tailwind vite next init doto.json doto.css fonts deps shadcn registry namespace components.json', render: Installation },
  { slug: 'cli', title: 'CLI reference', section: 'Getting started', description: 'Every doto-ui-cli command and flag with examples, Windows notes and troubleshooting.', keywords: 'cli npx commands flags init add list overwrite cwd ref registry skip-install css-mode windows troubleshooting errors', render: Cli },
  { slug: 'theming', title: 'Theming', section: 'Guides', description: 'Theme Doto UI with CSS variables: dark and light mode, accent colour and the Doto dot font.', keywords: 'theme css variables dark light accent color colour font doto sound sfx', render: Theming },
  { slug: 'nextjs', title: 'Next.js', section: 'Guides', description: "Use Doto UI with the Next.js App Router: 'use client', imports and theming.", keywords: 'next nextjs app router use client server components rsc pages', render: NextJs },
  { slug: 'manual-installation', title: 'Manual installation', section: 'Guides', description: 'Install Doto UI components without the CLI: copy the file, the helpers and the tokens.', keywords: 'manual copy paste without cli helpers tokens', render: Manual },
  { slug: 'contributing', title: 'Contributing', section: 'Project', description: 'Contribute to Doto UI: run the site locally, add a component and regenerate the registry.', keywords: 'contribute pull request new component registry npm run registry', render: Contributing },
  { slug: 'faq', title: 'FAQ', section: 'Project', description: 'Frequently asked questions about Doto UI.', keywords: 'faq questions license update props typescript', render: Faq },
  { slug: 'changelog', title: 'Changelog', section: 'Project', description: 'Doto UI site and CLI release notes.', keywords: 'changelog releases versions', render: Changelog },
];
