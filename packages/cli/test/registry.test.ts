import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCss, buildRegistry, parseImports, parseMeta, splitCss } from '../../../scripts/registry.mjs';

const ROOT = path.resolve(__dirname, '../../..');

describe('parseMeta / parseImports', () => {
  it('reads id, title, desc and group from the meta block', () => {
    const src = "x\n/* @meta */\nexport const meta = {\n  id: 'goo', title: 'Goo Switch', group: 'controls',\n  desc: 'It\\'s gooey',\n  android: `desc: 'nope'`,\n};";
    expect(parseMeta(src)).toEqual({ id: 'goo', title: 'Goo Switch', description: "It's gooey", group: 'controls' });
    expect(parseMeta('export default 1')).toBeNull();
  });
  it('lists static import specifiers', () => {
    const specs = parseImports("import a from 'react';\nimport type { B } from './registry';\nimport {\n  C,\n} from \"../lib/sfx\";\nexport { d } from './dots';\n");
    expect(specs.map((s: { spec: string }) => s.spec)).toEqual(['react', './registry', '../lib/sfx', './dots']);
  });
});

describe('css extraction', () => {
  it('splits top-level statements and keeps strings intact', () => {
    expect(splitCss('a { content: "}"; }\n@import "x";\nb{}')).toEqual(['a { content: "}"; }', '@import "x";', 'b{}']);
  });
  it('keeps tokens/utilities and drops page chrome', () => {
    const { css, fontImport } = buildCss(`@import url('https://fonts.googleapis.com/css2?family=Doto');\n@import "tailwindcss";\n@theme { --color-fg: var(--fg); }\n:root { --fg: #fff; }\nbody { margin: 0 }\n/* dots */\n.site-dot-background { x: y }\n@layer components {\n.font-dot { a: b }\n.stage { c: d }\n.tok-k { e: f }\n}\n@keyframes k { to { opacity: 0 } }`);
    expect(fontImport).toContain('family=Doto');
    expect(css).toContain('@theme');
    expect(css).toContain(':root');
    expect(css).toContain('.font-dot');
    expect(css).toContain('@keyframes k');
    for (const gone of ['body', 'site-dot-background', '.stage', '.tok-k', '@import', '/* dots */']) expect(css).not.toContain(gone);
  });
});

describe('buildRegistry', () => {
  it('builds a dependency graph from a fixture repo', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'doto-reg-'));
    const w = (rel: string, s: string) => { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), s); };
    w('package.json', JSON.stringify({ version: '9.9.9', dependencies: { 'lucide-react': '^1.0.0', clsx: '2.1.1' } }));
    w('src/index.css', '@import "tailwindcss";\n:root { --fg: #fff; }');
    w('src/kit/registry.ts', 'export interface KitMeta {}');
    w('src/kit/tokens.ts', "export const ACC = 'var(--accent)';");
    w('src/kit/dots.tsx', "import { ACC } from './tokens';\nexport const D = ACC;");
    w('src/lib/sfx.ts', 'export const sfx = {};');
    w('src/kit/alpha.tsx', "import { Heart } from 'lucide-react';\nimport { D } from './dots';\nimport { sfx } from '../lib/sfx';\nimport type { KitMeta } from './registry';\nexport default function A() {}\n/* @meta */\nexport const meta: KitMeta = { id: 'alpha', title: 'Alpha', group: 'cards', desc: 'First.' };");
    w('src/kit/beta.tsx', "import { ACC } from './tokens';\nexport default function B() {}\n/* @meta */\nexport const meta = { id: 'beta', title: 'Beta', group: 'nav', desc: 'Second.' };");
    const reg = buildRegistry(dir);
    expect(reg.version).toBe('9.9.9');
    const by = Object.fromEntries(reg.items.map((i: any) => [i.name, i]));
    expect(Object.keys(by).sort()).toEqual(['alpha', 'beta', 'dots', 'sfx', 'tokens']);
    expect(by.alpha).toMatchObject({ type: 'component', title: 'Alpha', description: 'First.', group: 'cards', helpers: ['dots', 'sfx'], dependencies: ['lucide-react@^1.0.0'] });
    expect(by.dots).toMatchObject({ type: 'helper', helpers: ['tokens'] });
    expect(by.sfx.files[0]).toEqual({ path: 'src/lib/sfx.ts', target: 'sfx.ts', type: 'helper' });
    expect(reg.dependencies).toContain('clsx@2.1.1');
  });

  it('matches the real kit and the committed registry.json', () => {
    const reg = buildRegistry(ROOT);
    const comps = reg.items.filter((i: any) => i.type === 'component');
    const kitFiles = fs.readdirSync(path.join(ROOT, 'src/kit')).filter((f) => f.endsWith('.tsx') && f !== 'dots.tsx');
    expect(comps.length).toBe(kitFiles.length);
    for (const it of reg.items) for (const f of it.files) expect(fs.existsSync(path.join(ROOT, f.path))).toBe(true);
    const names = new Set(reg.items.map((i: any) => i.name));
    for (const it of reg.items) for (const h of it.helpers) expect(names.has(h)).toBe(true);
    expect(reg.items.find((i: any) => i.name === 'flip-clock').helpers).toContain('tokens');
    const committed = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry.json'), 'utf8'));
    expect(committed).toEqual(reg); // run `npm run registry` if this fails
  });
});
