import { describe, expect, it } from 'vitest';
import { relativeSpecifier, rewriteImports, stripShowcase, toPosix, transformFile } from '../src/transform';
import { resolveItems, suggest, type Registry } from '../src/registry';

const kit = `import { useState } from 'react';
import { ACC } from './tokens';
import { sfx } from '../lib/sfx';
import { Glass } from "../components/Glass";
import type { KitMeta } from './registry';

export default function Demo() { return null; }

/* @meta */
export const meta: KitMeta = { id: 'demo', title: 'Demo', desc: 'x', android: \`a\`, ios: \`b\` };
`;

const targets = new Map([
  ['src/kit/demo.tsx', 'src/components/doto/demo.tsx'],
  ['src/kit/tokens.ts', 'src/components/doto/lib/tokens.ts'],
  ['src/lib/sfx.ts', 'src/components/doto/lib/sfx.ts'],
  ['src/components/Glass.tsx', 'src/components/doto/lib/glass.tsx'],
]);

describe('stripShowcase', () => {
  it('drops the meta export and the registry type import', () => {
    const out = stripShowcase(kit);
    expect(out).not.toContain('@meta');
    expect(out).not.toContain('KitMeta');
    expect(out).not.toContain("'./registry'");
    expect(out).toContain('export default function Demo');
    expect(out.endsWith('\n')).toBe(true);
  });
  it('normalises CRLF', () => {
    expect(stripShowcase('a\r\nb\r\n')).toBe('a\nb\n');
  });
});

describe('rewriteImports', () => {
  it('re-points every local import at its installed location', () => {
    const out = rewriteImports(stripShowcase(kit), 'src/kit/demo.tsx', 'src/components/doto/demo.tsx', targets);
    expect(out).toContain("from './lib/tokens'");
    expect(out).toContain("from './lib/sfx'");
    expect(out).toContain('from "./lib/glass"');
    expect(out).toContain("from 'react'");
  });
  it('handles helpers living outside the components dir', () => {
    const t = new Map(targets);
    t.set('src/kit/tokens.ts', 'src/lib/doto/tokens.ts');
    const out = rewriteImports(kit, 'src/kit/demo.tsx', 'src/ui/demo.tsx', t);
    expect(out).toContain("from '../lib/doto/tokens'");
  });
  it('leaves unknown relative imports untouched', () => {
    const out = rewriteImports("import x from './nope';\n", 'src/kit/a.tsx', 'x/a.tsx', targets);
    expect(out).toBe("import x from './nope';\n");
  });
  it('rewrites side-effect and dynamic imports', () => {
    const out = rewriteImports("import './tokens';\nconst m = import('./tokens');\n", 'src/kit/demo.tsx', 'src/components/doto/demo.tsx', targets);
    expect(out).toBe("import './lib/tokens';\nconst m = import('./lib/tokens');\n");
  });
  it('works with Windows-style paths', () => {
    expect(toPosix('src\\components\\doto')).toBe('src/components/doto');
    expect(relativeSpecifier('src\\components\\doto\\demo.tsx', 'src\\components\\doto\\lib\\tokens.ts')).toBe('./lib/tokens');
  });
});

describe('transformFile', () => {
  it("adds 'use client' for RSC projects, only to tsx", () => {
    const tsx = transformFile(kit, { fromSource: 'src/kit/demo.tsx', fromTarget: 'components/doto/demo.tsx', targets, useClient: true });
    expect(tsx.startsWith("'use client';")).toBe(true);
    const ts = transformFile('export const a = 1;\n', { fromSource: 'src/kit/tokens.ts', fromTarget: 'x/tokens.ts', targets, useClient: true });
    expect(ts.startsWith("'use client'")).toBe(false);
  });
});

describe('dependency graph', () => {
  const reg: Registry = {
    name: 't', version: '0', css: { path: 'c.css' }, dependencies: [],
    items: [
      { name: 'a', type: 'component', title: 'A', description: '', group: 'g', files: [], dependencies: [], helpers: ['tokens', 'dots'] },
      { name: 'b', type: 'component', title: 'B', description: '', group: 'g', files: [], dependencies: [], helpers: ['tokens'] },
      { name: 'dots', type: 'helper', title: '', description: '', group: '', files: [], dependencies: [], helpers: ['tokens'] },
      { name: 'tokens', type: 'helper', title: '', description: '', group: '', files: [], dependencies: [], helpers: [] },
    ],
  };
  it('copies shared helpers once, helpers before their users', () => {
    const { items, unknown } = resolveItems(reg, ['a', 'b', 'a']);
    expect(unknown).toEqual([]);
    expect(items.map((i) => i.name)).toEqual(['tokens', 'dots', 'a', 'b']);
  });
  it('reports unknown names and suggests close ones', () => {
    expect(resolveItems(reg, ['zzz']).unknown).toEqual(['zzz']);
    expect(suggest({ ...reg, items: [...reg.items, { ...reg.items[0], name: 'flip-clock' }] }, 'flipclock')).toContain('flip-clock');
  });
});
