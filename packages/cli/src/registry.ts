import fs from 'node:fs/promises';
import path from 'node:path';
import { toPosix } from './transform.js';

export const REPO = 'MrRealORG/doto-ui';
export const rawBase = (ref: string) => `https://raw.githubusercontent.com/${REPO}/${ref}/`;

export interface RegistryFile { path: string; target: string; type: 'component' | 'helper' }
export interface RegistryItem {
  name: string;
  type: 'component' | 'helper';
  title: string;
  description: string;
  group: string;
  files: RegistryFile[];
  dependencies: string[];
  helpers: string[];
}
export interface Registry {
  name: string;
  version: string;
  homepage?: string;
  css: { path: string; fontImport?: string | null };
  dependencies: string[];
  items: RegistryItem[];
}

export interface RegistrySource {
  label: string;
  registry: Registry;
  read(rel: string): Promise<string>;
}

const isUrl = (s: string) => /^https?:\/\//i.test(s);

async function fetchText(url: string, tries = 3): Promise<string> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'dotokit-cli' } });
      if (res.status === 404) throw Object.assign(new Error(`404 Not Found: ${url}`), { fatal: true });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.text();
    } catch (e) {
      last = e;
      if ((e as { fatal?: boolean }).fatal) break;
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw last instanceof Error ? last : new Error(String(last));
}

/**
 * `location` may be: undefined (GitHub raw at `ref`), an http(s) URL to registry.json or to the folder
 * holding it, or a local path to registry.json / the repo folder.
 */
export async function loadRegistry(location: string | undefined, ref = 'main', cwd = process.cwd()): Promise<RegistrySource> {
  if (!location || isUrl(location)) {
    const jsonUrl = !location ? `${rawBase(ref)}registry.json` : location.endsWith('.json') ? location : location.replace(/\/?$/, '/registry.json');
    const base = jsonUrl.slice(0, jsonUrl.lastIndexOf('/') + 1);
    const registry = parse(await fetchText(jsonUrl), jsonUrl);
    return { label: location ? jsonUrl : `github:${REPO}#${ref}`, registry, read: (rel) => fetchText(base + toPosix(rel)) };
  }
  const abs = path.resolve(cwd, location);
  const stat = await fs.stat(abs).catch(() => null);
  if (!stat) throw new Error(`Registry not found: ${abs}`);
  const jsonPath = stat.isDirectory() ? path.join(abs, 'registry.json') : abs;
  const root = path.dirname(jsonPath);
  const registry = parse(await fs.readFile(jsonPath, 'utf8'), jsonPath);
  return { label: jsonPath, registry, read: (rel) => fs.readFile(path.join(root, ...toPosix(rel).split('/')), 'utf8') };
}

function parse(text: string, where: string): Registry {
  let reg: Registry;
  try { reg = JSON.parse(text); } catch { throw new Error(`Invalid registry JSON at ${where}`); }
  if (!reg || !Array.isArray(reg.items)) throw new Error(`Malformed registry at ${where} (no items)`);
  return reg;
}

/** Components + the transitive closure of their helpers, each item once, helpers first. */
export function resolveItems(registry: Registry, names: string[]): { items: RegistryItem[]; unknown: string[] } {
  const byName = new Map(registry.items.map((i) => [i.name, i]));
  const unknown: string[] = [];
  const seen = new Set<string>();
  const ordered: RegistryItem[] = [];
  const visit = (name: string, stack: string[]) => {
    const item = byName.get(name);
    if (!item) { unknown.push(name); return; }
    if (seen.has(name) || stack.includes(name)) return;
    for (const h of item.helpers) visit(h, [...stack, name]);
    seen.add(name);
    ordered.push(item);
  };
  for (const n of names) visit(n, []);
  return { items: ordered, unknown: [...new Set(unknown)] };
}

/** Closest registry names for a typo, for "did you mean". */
export function suggest(registry: Registry, name: string, max = 3): string[] {
  const d = (a: string, b: string) => {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  };
  return registry.items
    .filter((i) => i.type === 'component')
    .map((i) => ({ n: i.name, s: i.name.includes(name) || name.includes(i.name) ? 0 : d(name, i.name) }))
    .filter((x) => x.s <= Math.max(3, Math.floor(name.length / 2)))
    .sort((a, b) => a.s - b.s)
    .slice(0, max)
    .map((x) => x.n);
}
