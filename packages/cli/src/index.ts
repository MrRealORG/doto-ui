import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import pc from 'picocolors';
import * as p from '@clack/prompts';
import { loadRegistry, resolveItems, suggest, type RegistrySource, type RegistryItem } from './registry.js';
import { transformFile, toPosix } from './transform.js';
import {
  CONFIG_FILE, detectProject, defaultComponentsDir, readConfig, writeConfig, detectPM, missingDeps, installDeps, installCss,
  type DotoConfig,
} from './project.js';

declare const __DOTOUI_VERSION__: string;
const VERSION = typeof __DOTOUI_VERSION__ === 'string' ? __DOTOUI_VERSION__ : '0.0.0-dev';

/* ───────── output ───────── */
const log = {
  info: (m: string) => console.log(`${pc.dim('·')} ${m}`),
  ok: (m: string) => console.log(`${pc.green('✔')} ${m}`),
  warn: (m: string) => console.log(`${pc.yellow('!')} ${m}`),
  err: (m: string) => console.error(`${pc.red('✖')} ${m}`),
  step: (m: string) => console.log(`${pc.red('●')} ${pc.bold(m)}`),
};
const brand = () => console.log(`\n${pc.red('●')}${pc.bold(' doto')}${pc.dim('ui')} ${pc.dim('v' + VERSION)}\n`);

class Cancelled extends Error {}
const interactive = (yes: boolean) => !yes && Boolean(process.stdin.isTTY && process.stdout.isTTY);
async function ask<T>(v: Promise<T>): Promise<Exclude<T, symbol>> {
  const r = await v;
  if (p.isCancel(r)) throw new Cancelled();
  return r as Exclude<T, symbol>;
}

const HELP = `${pc.bold('Usage')}
  npx doto-ui-cli ${pc.cyan('init')}                 set up Doto UI in a React + Tailwind v4 project
  npx doto-ui-cli ${pc.cyan('add')} <name...>        copy components (and their helpers) into your project
  npx doto-ui-cli ${pc.cyan('add')} --all            copy every component
  npx doto-ui-cli ${pc.cyan('list')}                 show all components

${pc.bold('Options')}
  -y, --yes               accept defaults, no prompts
  -o, --overwrite         overwrite existing files
  -c, --cwd <dir>         project directory (default: current)
  -a, --all               (add) every component
      --dir <path>        (init) components directory (default src/components/doto)
      --css <path>        (init) global stylesheet to wire tokens into
      --css-mode <m>      (init) "file" = separate doto.css (default) | "inline"
      --ref <git-ref>     registry tag / branch / commit (default: main)
      --registry <p|url>  use a local or custom registry.json (for testing)
      --skip-install      don't install npm dependencies
  -h, --help · -v, --version

${pc.dim('Docs & demo: https://doto-ui.ahmadraza.cv')}`;

async function main(argv: string[]) {
  const { values: o, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      yes: { type: 'boolean', short: 'y' },
      overwrite: { type: 'boolean', short: 'o' },
      cwd: { type: 'string', short: 'c' },
      all: { type: 'boolean', short: 'a' },
      dir: { type: 'string' },
      css: { type: 'string' },
      'css-mode': { type: 'string' },
      ref: { type: 'string' },
      registry: { type: 'string' },
      'skip-install': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  });
  if (o.version) return console.log(VERSION);
  const [cmd, ...names] = positionals;
  if (o.help || !cmd) { brand(); console.log(HELP); return; }

  const cwd = path.resolve(o.cwd ?? process.cwd());
  if (!fs.existsSync(cwd)) throw new Error(`--cwd does not exist: ${cwd}`);
  const yes = Boolean(o.yes);
  const cfg = readConfig(cwd);
  const regLocation = o.registry ?? cfg?.registry;
  const ref = o.ref ?? cfg?.ref ?? 'main';
  const getRegistry = async () => {
    const src = await loadRegistry(regLocation, ref, cwd);
    return src;
  };

  switch (cmd) {
    case 'list':
    case 'ls':
      return list(await getRegistry());
    case 'init':
      brand();
      return init(cwd, { yes, overwrite: Boolean(o.overwrite), dir: o.dir, css: o.css, cssMode: o['css-mode'], skipInstall: Boolean(o['skip-install']) }, getRegistry);
    case 'add':
      brand();
      return add(cwd, names, { yes, overwrite: Boolean(o.overwrite), all: Boolean(o.all), skipInstall: Boolean(o['skip-install']) }, getRegistry);
    default:
      throw new Error(`Unknown command "${cmd}". Run ${pc.cyan('npx doto-ui-cli --help')}.`);
  }
}

/* ───────── list ───────── */
function list(src: RegistrySource) {
  const comps = src.registry.items.filter((i) => i.type === 'component');
  const width = Math.max(40, process.stdout.columns || 100);
  const pad = Math.max(...comps.map((c) => c.name.length)) + 2;
  const groups = new Map<string, RegistryItem[]>();
  for (const c of comps) groups.set(c.group, [...(groups.get(c.group) ?? []), c]);
  console.log(`\n${pc.red('●')} ${pc.bold('Doto UI')} ${pc.dim(`— ${comps.length} components · ${src.label}`)}`);
  for (const [g, items] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    console.log(`\n${pc.dim(g.toUpperCase())}`);
    for (const c of items) {
      const room = width - pad - 4;
      const d = c.description.length > room ? c.description.slice(0, Math.max(0, room - 1)) + '…' : c.description;
      console.log(`  ${pc.cyan(c.name.padEnd(pad))}${pc.dim(d)}`);
    }
  }
  console.log(`\n${pc.dim('Add one with')} ${pc.cyan('npx doto-ui-cli add <name>')}\n`);
}

/* ───────── init ───────── */
async function init(cwd: string, o: { yes: boolean; overwrite: boolean; dir?: string; css?: string; cssMode?: string; skipInstall: boolean },
  getRegistry: () => Promise<RegistrySource>) {
  const info = detectProject(cwd);
  if (!info.pkg) throw new Error(`No package.json in ${cwd}. Run inside your React project, or pass --cwd.`);
  const tty = interactive(o.yes);
  log.info(`Project: ${pc.bold(info.framework === 'next' ? 'Next.js' : info.framework === 'vite' ? 'Vite' : 'React')}`
    + `${info.tailwindMajor ? ` · Tailwind v${info.tailwindMajor}` : ''}`);
  if (!info.hasReact) log.warn('react was not found in package.json — Doto UI components are React components.');
  if (info.tailwindMajor == null) log.warn('Tailwind CSS was not found. Doto UI needs Tailwind CSS v4: https://tailwindcss.com/docs/installation');
  else if (info.tailwindMajor < 4) log.warn(`Tailwind v${info.tailwindMajor} detected. Doto UI targets Tailwind v4 (CSS-first @theme); upgrade with npx @tailwindcss/upgrade.`);
  if ((!info.hasReact || (info.tailwindMajor ?? 0) < 4) && tty && !(await ask(p.confirm({ message: 'Continue anyway?', initialValue: false })))) throw new Cancelled();

  const existing = readConfig(cwd);
  if (existing && !o.overwrite && tty && !(await ask(p.confirm({ message: `${CONFIG_FILE} already exists. Re-initialise?`, initialValue: true })))) throw new Cancelled();

  let componentsDir = toPosix(o.dir ?? existing?.componentsDir ?? defaultComponentsDir(info)).replace(/\/+$/, '');
  if (tty && !o.dir) componentsDir = toPosix(await ask(p.text({ message: 'Where should components go?', initialValue: componentsDir, placeholder: componentsDir }))).replace(/\/+$/, '') || componentsDir;

  let globalCss: string | null = o.css ? toPosix(o.css) : existing?.css.global ?? info.cssCandidates[0] ?? null;
  if (tty && !o.css && info.cssCandidates.length > 1) {
    globalCss = await ask(p.select({ message: 'Global stylesheet (the one with @import "tailwindcss")', initialValue: globalCss!,
      options: info.cssCandidates.map((c) => ({ value: c, label: c })) }));
  } else if (tty && !o.css && !globalCss) {
    const v = await ask(p.text({ message: 'Path to your global stylesheet (blank to write a standalone doto.css)', placeholder: 'src/index.css' }));
    globalCss = v ? toPosix(v) : null;
  }
  let cssMode = (o.cssMode ?? existing?.css.mode ?? 'file') as 'file' | 'inline';
  if (cssMode !== 'file' && cssMode !== 'inline') throw new Error(`--css-mode must be "file" or "inline"`);
  if (tty && !o.cssMode && globalCss) {
    cssMode = await ask(p.select({ message: 'How should the Doto tokens be added?', initialValue: cssMode, options: [
      { value: 'file', label: `Separate doto.css`, hint: `imported from ${globalCss}` },
      { value: 'inline', label: `Inline in ${globalCss}` },
    ] }));
  }

  log.step('Fetching registry');
  const src = await getRegistry();
  log.ok(`${src.registry.items.filter((i) => i.type === 'component').length} components available ${pc.dim(`(${src.label})`)}`);
  const css = await src.read(src.registry.css.path);
  const res = installCss(cwd, globalCss, css, src.registry.css.fontImport, cssMode, componentsDir, o.overwrite || Boolean(existing));
  res.notes.forEach((n) => log.warn(n));
  log.ok(res.file && res.global ? `Tokens → ${pc.bold(res.file)} ${pc.dim(`(imported in ${res.global})`)}` : `Tokens → ${pc.bold(res.global ?? res.file ?? '')}`);

  const config: DotoConfig = {
    framework: info.framework,
    rsc: info.appRouter,
    tsx: true,
    componentsDir,
    helpersDir: `${componentsDir}/lib`,
    css: { global: res.global, file: res.file, mode: cssMode },
    ...(existing?.registry ? { registry: existing.registry } : {}),
    ...(existing?.ref ? { ref: existing.ref } : {}),
  };
  fs.mkdirSync(path.join(cwd, componentsDir), { recursive: true });
  writeConfig(cwd, config);
  log.ok(`Wrote ${pc.bold(CONFIG_FILE)}`);

  await deps(cwd, src.registry.dependencies, o.skipInstall);
  console.log(`\n${pc.green('Ready.')} Next: ${pc.cyan('npx doto-ui-cli add flip-clock dock')}  ${pc.dim('·')}  ${pc.cyan('npx doto-ui-cli list')}`);
  console.log(pc.dim('Light theme: set data-theme="light" on <html>. Accent: override --accent.') + '\n');
}

async function deps(cwd: string, specs: string[], skip: boolean) {
  const need = missingDeps(cwd, specs);
  if (!need.length) return;
  const pm = detectPM(cwd);
  if (skip) { log.warn(`Skipped install. Run: ${pc.cyan(`${pm} ${pm === 'npm' ? 'install' : 'add'} ${need.join(' ')}`)}`); return; }
  log.step(`Installing ${need.map((s) => s.replace(/(.)@.*$/, '$1')).join(', ')} with ${pm}`);
  const r = installDeps(cwd, pm, need);
  if (r.ok) log.ok('Dependencies installed');
  else log.warn(`Install failed. Run it yourself: ${pc.cyan(r.command)}`);
}

/* ───────── add ───────── */
async function add(cwd: string, names: string[], o: { yes: boolean; overwrite: boolean; all: boolean; skipInstall: boolean },
  getRegistry: () => Promise<RegistrySource>) {
  const config = readConfig(cwd);
  if (!config) throw new Error(`No ${CONFIG_FILE} in ${cwd}. Run ${pc.cyan('npx doto-ui-cli init')} first.`);
  const tty = interactive(o.yes);
  const src = await getRegistry();
  const reg = src.registry;
  const components = reg.items.filter((i) => i.type === 'component');

  let wanted = o.all ? components.map((c) => c.name) : names.map((n) => n.toLowerCase().replace(/\.tsx$/, ''));
  if (!wanted.length) {
    if (!tty) throw new Error(`Name at least one component, e.g. ${pc.cyan('npx doto-ui-cli add flip-clock')} (or --all). See ${pc.cyan('npx doto-ui-cli list')}.`);
    wanted = await ask(p.multiselect({ message: 'Which components?', required: true,
      options: components.map((c) => ({ value: c.name, label: c.name, hint: c.title })) }));
  }
  const { items, unknown } = resolveItems(reg, wanted);
  if (unknown.length) {
    for (const u of unknown) {
      const s = suggest(reg, u);
      log.err(`Unknown component "${u}"${s.length ? ` — did you mean ${s.map((x) => pc.cyan(x)).join(', ')}?` : ''}`);
    }
    throw new Error(`Nothing added. See ${pc.cyan('npx doto-ui-cli list')}.`);
  }

  // every registry file -> where it lives in this project, so imports can be re-pointed
  const dirFor = (t: 'component' | 'helper') => (t === 'helper' ? config.helpersDir : config.componentsDir);
  const targets = new Map<string, string>();
  for (const it of reg.items) for (const f of it.files) targets.set(toPosix(f.path), toPosix(path.posix.join(dirFor(f.type), f.target)));

  log.step(`Fetching ${items.length} file${items.length === 1 ? '' : 's'} ${pc.dim(`from ${src.label}`)}`);
  const files = items.flatMap((it) => it.files.map((f) => ({ it, f })));
  const contents = await pool(files, 8, async ({ f }) => src.read(f.path));

  const written: string[] = [], unchanged: string[] = [], skipped: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const { it, f } = files[i];
    const target = targets.get(toPosix(f.path))!;
    const out = transformFile(contents[i], { fromSource: toPosix(f.path), fromTarget: target, targets, useClient: config.rsc });
    const abs = path.join(cwd, ...target.split('/'));
    if (fs.existsSync(abs)) {
      const cur = fs.readFileSync(abs, 'utf8');
      if (cur.replace(/\r\n/g, '\n') === out) { unchanged.push(target); continue; }
      let replace = o.overwrite;
      if (!replace && tty && it.type === 'component') replace = await ask(p.confirm({ message: `${target} exists and differs. Overwrite?`, initialValue: false }));
      if (!replace) { skipped.push(target); continue; }
    }
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, out);
    written.push(target);
  }
  for (const t of written) log.ok(t);
  for (const t of unchanged) log.info(pc.dim(`${t} (up to date)`));
  for (const t of skipped) log.warn(`${t} exists — skipped ${pc.dim('(use --overwrite)')}`);

  await deps(cwd, items.flatMap((i) => i.dependencies), o.skipInstall);

  const fresh = new Set(written);
  const added = items.filter((i) => i.type === 'component' && i.files.some((f) => fresh.has(targets.get(toPosix(f.path))!)));
  if (!written.length) console.log(`\n${pc.green('Nothing to do.')} Everything is already up to date.\n`);
  if (added.length) {
    const first = added[0];
    const comp = first.name.split('-').map((s) => s[0].toUpperCase() + s.slice(1)).join('');
    console.log(`\n${pc.green('Done.')} ${added.length} component${added.length === 1 ? '' : 's'} added to ${pc.bold(config.componentsDir)}. Each file default-exports its component:`);
    console.log(pc.dim(`  import ${comp} from './${config.componentsDir.replace(/^src\//, '')}/${first.name}';  // path relative to your file`) + '\n');
  }
}

async function pool<T, R>(list: T[], n: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(list.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => {
    while (next < list.length) { const i = next++; out[i] = await fn(list[i]); }
  }));
  return out;
}

main(process.argv.slice(2)).catch((e) => {
  if (e instanceof Cancelled) { p.cancel('Cancelled.'); process.exit(1); }
  log.err(e instanceof Error ? e.message : String(e));
  process.exit(1);
});
