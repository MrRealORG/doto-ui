import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { toPosix } from './transform.js';

export const CONFIG_FILE = 'doto.json';

export interface DotoConfig {
  framework: 'vite' | 'next' | 'react';
  rsc: boolean;
  tsx: true;
  /** where components are written (project-relative, forward slashes) */
  componentsDir: string;
  /** where shared helpers (tokens, sfx, dotfont…) are written */
  helpersDir: string;
  css: { global: string | null; file: string | null; mode: 'file' | 'inline' };
  /** optional pinned registry location / git ref */
  registry?: string;
  ref?: string;
}

export interface ProjectInfo {
  root: string;
  pkg: Record<string, any> | null;
  framework: DotoConfig['framework'];
  hasReact: boolean;
  tailwindMajor: number | null;
  hasSrc: boolean;
  appRouter: boolean;
  cssCandidates: string[];
}

const readJson = (p: string) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const allDeps = (pkg: any): Record<string, string> => ({ ...(pkg?.devDependencies ?? {}), ...(pkg?.dependencies ?? {}) });

function majorOf(spec: string | undefined): number | null {
  if (!spec) return null;
  const m = spec.match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

export function detectProject(root: string): ProjectInfo {
  const pkg = readJson(path.join(root, 'package.json'));
  const deps = allDeps(pkg);
  const installedTw = readJson(path.join(root, 'node_modules', 'tailwindcss', 'package.json'))?.version as string | undefined;
  let tailwindMajor = majorOf(installedTw) ?? majorOf(deps.tailwindcss);
  if (tailwindMajor == null && (deps['@tailwindcss/vite'] || deps['@tailwindcss/postcss'])) tailwindMajor = 4;
  const framework: DotoConfig['framework'] = deps.next ? 'next' : deps.vite ? 'vite' : 'react';
  const hasSrc = fs.existsSync(path.join(root, 'src'));
  const appRouter = framework === 'next' && (fs.existsSync(path.join(root, 'app')) || fs.existsSync(path.join(root, 'src', 'app')));
  const guesses = ['src/index.css', 'src/styles.css', 'src/style.css', 'src/main.css', 'src/App.css', 'src/app/globals.css',
    'app/globals.css', 'src/styles/globals.css', 'styles/globals.css', 'app/global.css', 'src/global.css', 'src/globals.css'];
  const existing = guesses.filter((g) => fs.existsSync(path.join(root, g)));
  // files that import tailwind come first
  const twFirst = existing.sort((a, b) => Number(importsTailwind(root, b)) - Number(importsTailwind(root, a)));
  return { root, pkg, framework, hasReact: Boolean(deps.react), tailwindMajor, hasSrc, appRouter, cssCandidates: twFirst };
}

function importsTailwind(root: string, rel: string) {
  try { return /@import\s+['"]tailwindcss['"]/.test(fs.readFileSync(path.join(root, rel), 'utf8')); } catch { return false; }
}

export function defaultComponentsDir(info: ProjectInfo) {
  return info.hasSrc ? 'src/components/doto' : 'components/doto';
}

export function readConfig(root: string): DotoConfig | null {
  return readJson(path.join(root, CONFIG_FILE));
}

export function writeConfig(root: string, config: DotoConfig) {
  fs.writeFileSync(path.join(root, CONFIG_FILE), JSON.stringify(config, null, 2) + '\n');
}

/* ───────── package manager ───────── */
export type PM = 'npm' | 'pnpm' | 'yarn' | 'bun';

export function detectPM(root: string): PM {
  let dir = path.resolve(root);
  for (;;) {
    if (fs.existsSync(path.join(dir, 'pnpm-lock.yaml'))) return 'pnpm';
    if (fs.existsSync(path.join(dir, 'yarn.lock'))) return 'yarn';
    if (fs.existsSync(path.join(dir, 'bun.lockb')) || fs.existsSync(path.join(dir, 'bun.lock'))) return 'bun';
    if (fs.existsSync(path.join(dir, 'package-lock.json'))) return 'npm';
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  const ua = process.env.npm_config_user_agent ?? '';
  if (ua.startsWith('pnpm')) return 'pnpm';
  if (ua.startsWith('yarn')) return 'yarn';
  if (ua.startsWith('bun')) return 'bun';
  return 'npm';
}

/** Dependencies (as `name@range` specs) not yet listed in package.json. */
export function missingDeps(root: string, specs: string[]): string[] {
  const have = allDeps(readJson(path.join(root, 'package.json')));
  const nameOf = (s: string) => (s.startsWith('@') ? '@' + s.slice(1).split('@')[0] : s.split('@')[0]);
  return [...new Set(specs)].filter((s) => !have[nameOf(s)]);
}

export function installDeps(root: string, pm: PM, specs: string[]): { ok: boolean; command: string } {
  const args = pm === 'npm' ? ['install', ...specs] : ['add', ...specs];
  const command = `${pm} ${args.join(' ')}`;
  if (!specs.length) return { ok: true, command };
  const win = process.platform === 'win32';
  const r = spawnSync(pm, win ? args.map((a) => `"${a}"`) : args, { cwd: root, stdio: 'inherit', shell: win });
  return { ok: r.status === 0, command };
}

/* ───────── CSS ───────── */
const FONT_MARK = 'fonts.googleapis.com/css2?family=Doto';

/**
 * Wire Doto's tokens into the global stylesheet.
 *  - mode "file": write `doto.css` beside the global css and `@import "./doto.css"` right after tailwind
 *  - mode "inline": append the tokens block to the global css (between markers, so re-running replaces it)
 * The Google Fonts `@import url(...)` must precede every other rule, so it goes to the very top.
 */
export function installCss(root: string, globalRel: string | null, css: string, fontImport: string | null | undefined, mode: 'file' | 'inline', fallbackDir: string, overwrite: boolean) {
  const notes: string[] = [];
  if (!globalRel) {
    const file = path.join(root, fallbackDir, 'doto.css');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, (fontImport ? fontImport + '\n' : '') + css);
    notes.push(`No global CSS found. Wrote ${toPosix(path.relative(root, file))}; import it after "tailwindcss" in your stylesheet.`);
    return { global: null, file: toPosix(path.relative(root, file)), notes };
  }
  const gAbs = path.join(root, globalRel);
  let g = fs.existsSync(gAbs) ? fs.readFileSync(gAbs, 'utf8') : '@import "tailwindcss";\n';
  const eol = g.includes('\r\n') ? '\r\n' : '\n';
  if (!/@import\s+['"]tailwindcss['"]/.test(g)) {
    g = `@import "tailwindcss";${eol}` + g;
    notes.push(`Added @import "tailwindcss" to ${globalRel}.`);
  }
  if (fontImport && !g.includes(FONT_MARK)) g = fontImport + eol + g;
  let fileRel: string | null = null;
  const START = '/* doto-ui:start */', END = '/* doto-ui:end */';
  if (mode === 'file') {
    const fAbs = path.join(path.dirname(gAbs), 'doto.css');
    fileRel = toPosix(path.relative(root, fAbs));
    if (!fs.existsSync(fAbs) || overwrite) fs.writeFileSync(fAbs, css);
    else notes.push(`${fileRel} already exists — kept it (use --overwrite to refresh).`);
    if (!/@import\s+['"]\.\/doto\.css['"]/.test(g)) {
      g = g.replace(/(@import\s+['"]tailwindcss['"][^;\n]*;?)/, `$1${eol}@import "./doto.css";`);
    }
  } else {
    const block = `${START}${eol}${css.trim().replace(/\n/g, eol)}${eol}${END}${eol}`;
    if (g.includes(START) && g.includes(END)) {
      if (overwrite) g = g.slice(0, g.indexOf(START)) + block + g.slice(g.indexOf(END) + END.length).replace(/^\r?\n/, '');
      else notes.push(`Doto tokens already in ${globalRel} — kept them (use --overwrite to refresh).`);
    } else g = g.trimEnd() + eol + eol + block;
  }
  fs.writeFileSync(gAbs, g);
  return { global: toPosix(globalRel), file: fileRel, notes };
}
