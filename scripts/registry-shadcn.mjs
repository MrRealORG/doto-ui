#!/usr/bin/env node
/* Builds a shadcn-compatible registry into public/r/ (served at https://doto-ui.ahmadraza.cv/r/{name}.json).
 *
 *   public/r/registry.json   catalog (shadcn registry.json schema, files without `content`)
 *   public/r/{name}.json     one registry-item.json per component / helper, `content` inlined
 *   public/r/doto-theme.json tokens, fonts, utility classes and keyframes (every component depends on it)
 *
 * Reuses the doto-ui-cli registry graph (scripts/registry.mjs) so both install paths ship the same files.
 * Differences from the doto-ui-cli output, to coexist with shadcn/ui in the same project:
 *   - every Doto CSS variable is namespaced (--accent -> --doto-accent, text-muted -> text-doto-muted),
 *     because shadcn already owns --accent / --muted / --background;
 *   - light/dark values go to cssVars.light (:root) / cssVars.dark (.dark), matching shadcn dark mode;
 *   - components and helpers install side by side in <components>/doto-ui/, so relative imports keep working.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import postcss from 'postcss';
import { buildRegistry, buildCss } from './registry.mjs';

export const BASE_URL = 'https://doto-ui.ahmadraza.cv/r';
const THEME = 'doto-theme';
const DIR = 'doto-ui';
// Self-hosted fonts (no Google Fonts @import, which must precede every other rule and breaks after other imports)
const FONT_PACKAGES = [
  { pkg: '@fontsource-variable/doto', css: '@fontsource-variable/doto/full.css' }, // wght + ROND axes
  { pkg: '@fontsource-variable/inter', css: '@fontsource-variable/inter' },
  { pkg: '@fontsource-variable/jetbrains-mono', css: '@fontsource-variable/jetbrains-mono' },
];
const VARS = ['bg', 'panel', 'stage', 'surface', 'fg', 'muted', 'soft', 'line', 'hair', 'hi', 'drop', 'accent'];
const THEME_COLORS = ['bg', 'panel', 'fg', 'muted', 'line', 'accent', 'soft', 'surface'];
const VAR_RE = new RegExp(`(?<![\\w-])--(${VARS.join('|')})(?![\\w-])`, 'g');
const CLASS_RE = new RegExp(
  `(?<![\\w-])((?:[a-z-]+:)*)(text|bg|border|fill|stroke|ring|from|to|via|shadow|outline|decoration|divide|caret|placeholder)-(${THEME_COLORS.join('|')})(?![\\w-])`, 'g');

/** --accent -> --doto-accent everywhere (css + tsx) */
export const namespaceVars = (s) => s.replace(VAR_RE, '--doto-$1');
/** text-muted -> text-doto-muted, border-line/60 -> border-doto-line/60, hover:bg-fg -> hover:bg-doto-fg */
export const namespaceClasses = (s) => s.replace(CLASS_RE, '$1$2-doto-$3');

/** Same transform as doto-ui-cli: drop the showcase `meta` export and the type-only registry import. */
export function stripShowcase(src) {
  let out = src.replace(/\r\n/g, '\n');
  const cut = out.indexOf('/* @meta');
  if (cut >= 0) out = out.slice(0, cut);
  out = out.replace(/^import\s+(?:type\s+)?\{[^}]*\}\s+from\s+['"]\.\/registry(?:\.tsx?)?['"];?[ \t]*\n/gm, '');
  return out.trimEnd() + '\n';
}

/** Re-point relative imports at the flat <components>/doto-ui/ folder. `flat` maps repo path -> target basename. */
function rewriteImports(src, fromRel, flat) {
  return src.replace(/(\bfrom\s*|\bimport\s*\(\s*|^\s*import\s*)(['"])(\.{1,2}\/[^'"]*)\2/gm, (whole, lead, q, spec) => {
    const base = path.posix.normalize(path.posix.join(path.posix.dirname(fromRel), spec));
    for (const ext of ['', '.tsx', '.ts', '/index.tsx', '/index.ts']) {
      const hit = flat.get(base + ext);
      if (hit) return `${lead}${q}./${hit.replace(/\.(tsx?|jsx?)$/, '')}${q}`;
    }
    return whole;
  });
}

/* ───────── css -> shadcn `css` / `cssVars` objects ───────── */
function declsOf(node) {
  const o = {};
  node.each((c) => { if (c.type === 'decl') o[c.prop] = c.value + (c.important ? ' !important' : ''); });
  return o;
}
function ruleToObj(node) {
  const o = {};
  node.each((c) => {
    if (c.type === 'decl') o[c.prop] = c.value + (c.important ? ' !important' : '');
    else if (c.type === 'rule') o[c.selector] = { ...(o[c.selector] || {}), ...ruleToObj(c) };
    else if (c.type === 'atrule') o[`@${c.name} ${c.params}`] = ruleToObj(c);
  });
  return o;
}

export function buildTheme(indexCss) {
  const { css } = buildCss(indexCss);
  const root = postcss.parse(namespaceClasses(namespaceVars(css)).replace(/var\(--font-mono\)/g, 'var(--font-doto-mono)'));
  const cssVars = { theme: {}, light: {}, dark: {} };
  const cssOut = {};
  const keyframes = {};
  const strip = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/^--/, ''), v]));
  root.each((n) => {
    if (n.type === 'atrule' && n.name === 'theme') {
      for (const [k, v] of Object.entries(strip(declsOf(n)))) {
        if (k.startsWith('font-')) continue; // font stacks are set below (self-hosted @fontsource packages)
        cssVars.theme[k.replace(/^color-(?!doto-)/, 'color-doto-')] = v;
      }
    } else if (n.type === 'rule' && n.selector === ':root') Object.assign(cssVars.dark, strip(declsOf(n)));
    else if (n.type === 'rule' && n.selector === '[data-theme="light"]') Object.assign(cssVars.light, strip(declsOf(n)));
    else if (n.type === 'atrule' && n.name === 'layer') {
      const layer = {};
      n.each((c) => {
        if (c.type === 'rule') layer[c.selector] = { ...(layer[c.selector] || {}), ...ruleToObj(c) };
        else if (c.type === 'atrule' && c.name === 'keyframes') keyframes[`@keyframes ${c.params}`] = ruleToObj(c);
        else if (c.type === 'atrule') layer[`@${c.name} ${c.params}`] = ruleToObj(c);
      });
      cssOut[`@layer ${n.params}`] = layer;
    } else if (n.type === 'atrule' && n.name === 'keyframes') keyframes[`@keyframes ${n.params}`] = ruleToObj(n);
    else if (n.type === 'atrule') cssOut[`@${n.name} ${n.params}`] = ruleToObj(n);
  });
  // light values that are not overridden fall back to the dark ones
  for (const k of Object.keys(cssVars.dark)) if (!(k in cssVars.light)) cssVars.light[k] = cssVars.dark[k];
  const fontFamilies = {
    'font-dot': '"Doto Variable", "Doto", ui-monospace, monospace',
    'font-ui': '"Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif',
    // .lbl uses this; the project's own font-mono utility is left alone
    'font-doto-mono': '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
  };
  Object.assign(cssVars.theme, fontFamilies);
  // Plain variables go in @layer base (not cssVars.light/dark) so the CLI does not map them to --color-* theme keys.
  // Keyframes go in @layer components: keyframes inside @theme are tree-shaken by Tailwind v4, and several
  // components reference them from inline styles.
  const dashed = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [`--${k}`, v]));
  const layerComponents = { ...(cssOut['@layer components'] || {}), ...keyframes };
  delete cssOut['@layer components'];
  return {
    cssVars: { theme: cssVars.theme },
    css: {
      ...Object.fromEntries(FONT_PACKAGES.map((f) => [`@import "${f.css}"`, {}])),
      '@layer base': { ':root': dashed(cssVars.light), '.dark': dashed(cssVars.dark) },
      '@layer components': layerComponents,
      ...cssOut,
    },
  };
}

/* ───────── items ───────── */
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const url = (name) => `${BASE_URL}/${name}.json`;

export function buildShadcnRegistry(root) {
  const reg = buildRegistry(root);
  const indexCss = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
  const flat = new Map();
  for (const it of reg.items) for (const f of it.files) flat.set(f.path, f.target);
  const theme = buildTheme(indexCss);
  const author = 'Ahmad Raza (MrReal) <https://ahmadraza.cv>';

  const themeItem = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: THEME,
    type: 'registry:theme',
    title: 'Doto Theme',
    description: 'Doto UI tokens (namespaced --doto-* variables for light and .dark), self-hosted Doto / Inter / JetBrains Mono fonts, utility classes and keyframes. Required by every Doto UI component.',
    author,
    dependencies: FONT_PACKAGES.map((f) => f.pkg),
    cssVars: theme.cssVars,
    css: theme.css,
  };

  const items = reg.items.map((it) => {
    const isComp = it.type === 'component';
    const files = it.files.map((f) => {
      let content = stripShowcase(fs.readFileSync(path.join(root, f.path), 'utf8'));
      content = rewriteImports(content, f.path, flat);
      content = namespaceClasses(namespaceVars(content));
      if (/\.tsx$/.test(f.target) && !/^\s*['"]use client['"]/.test(content)) content = `"use client";\n\n${content}`;
      return { path: `registry/doto-ui/${f.target}`, content, type: isComp ? 'registry:component' : 'registry:lib', target: `@components/${DIR}/${f.target}` };
    });
    const deps = it.dependencies.map((d) => d.replace(/^(@?[^@]+)@.*$/, '$1'));
    const item = {
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name: it.name,
      type: isComp ? 'registry:component' : 'registry:lib',
      title: isComp ? it.title : `Doto ${cap(it.name)} helper`,
      description: isComp ? it.description : `Shared Doto UI helper (${path.posix.basename(it.files[0].path)}) used by several components.`,
      author,
      ...(deps.length ? { dependencies: deps } : {}),
      registryDependencies: [url(THEME), ...it.helpers.map(url)],
      files,
      ...(isComp ? { categories: [it.group], docs: `Installed to components/${DIR}/${it.name}.tsx. Docs and live demo: https://doto-ui.ahmadraza.cv/docs/components/${it.name}` } : {}),
    };
    return item;
  });

  const all = [themeItem, ...items];
  const catalog = {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'doto-ui',
    homepage: 'https://doto-ui.ahmadraza.cv',
    items: all.map(({ $schema, files, cssVars, css, ...rest }) => ({
      ...rest,
      ...(files ? { files: files.map(({ content, ...f }) => f) } : {}),
    })),
  };
  return { catalog, items: all };
}

export function writeShadcnRegistry(root, outDir = path.join(root, 'public/r')) {
  const { catalog, items } = buildShadcnRegistry(root);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  for (const it of items) fs.writeFileSync(path.join(outDir, `${it.name}.json`), JSON.stringify(it, null, 2) + '\n');
  fs.writeFileSync(path.join(outDir, 'registry.json'), JSON.stringify(catalog, null, 2) + '\n');
  return { catalog, items };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { items } = writeShadcnRegistry(root);
  const c = items.filter((i) => i.type === 'registry:component').length;
  console.log(`shadcn registry: ${c} components, ${items.length - c - 1} helpers, 1 theme → public/r/*.json`);
}
