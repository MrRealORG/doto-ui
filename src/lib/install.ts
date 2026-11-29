import registry from '../../registry.json';

export interface RegFile { path: string; target: string; type: 'component' | 'helper' }
export interface RegItem {
  name: string; type: 'component' | 'helper'; title: string; description: string; group?: string;
  files: RegFile[]; dependencies: string[]; helpers: string[];
}

export const REGISTRY = registry as unknown as {
  name: string; version: string; css: { path: string; fontImport?: string | null }; dependencies: string[]; items: RegItem[];
};
export const CLI = 'doto-ui-cli';
export const CLI_VERSION = '0.1.1';
export const NPM_URL = 'https://www.npmjs.com/package/doto-ui-cli';
export const GITHUB_URL = 'https://github.com/MrRealORG/doto-ui';
export const DOCS_URL = 'https://doto-ui.ahmadraza.cv/docs';

export const ITEMS = REGISTRY.items.filter((i) => i.type === 'component').sort((a, b) => a.title.localeCompare(b.title));
export const HELPERS = REGISTRY.items.filter((i) => i.type === 'helper');
const BY_NAME = new Map(REGISTRY.items.map((i) => [i.name, i]));
export const isInstallable = (name: string) => BY_NAME.get(name)?.type === 'component';
export const getItem = (name: string) => BY_NAME.get(name);
export const installCmd = (...names: string[]) => `npx ${CLI} add ${names.join(' ')}`;
export const INIT_CMD = `npx ${CLI} init`;

/* shadcn CLI: the same components served as a shadcn registry at /r/{name}.json (built by `npm run registry:shadcn`) */
export const SHADCN_REGISTRY = 'https://doto-ui.ahmadraza.cv/r';
export const SHADCN_NAMESPACE = '@doto-ui';
export const shadcnUrl = (name: string) => `${SHADCN_REGISTRY}/${name}.json`;
export const shadcnCmd = (...names: string[]) => `npx shadcn@latest add ${names.map(shadcnUrl).join(' ')}`;
export const shadcnNsCmd = (...names: string[]) => `npx shadcn@latest add ${names.map((n) => `${SHADCN_NAMESPACE}/${n}`).join(' ')}`;
export const SHADCN_REGISTRY_ADD = `npx shadcn@latest registry add ${SHADCN_NAMESPACE}=${SHADCN_REGISTRY}/{name}.json`;

/** Helpers a component needs, transitively, in install order. */
export function helperClosure(name: string): RegItem[] {
  const out: RegItem[] = [];
  const seen = new Set<string>();
  const visit = (n: string) => {
    const it = BY_NAME.get(n);
    if (!it) return;
    for (const h of it.helpers) visit(h);
    if (it.type === 'helper' && !seen.has(n)) { seen.add(n); out.push(it); }
  };
  visit(name);
  return out;
}

/** Files `add <name>` writes, with the default doto.json directories. */
export function filesWritten(name: string, dir = 'src/components/doto') {
  const it = BY_NAME.get(name);
  if (!it) return [];
  return [
    ...it.files.map((f) => ({ path: `${dir}/${f.target}`, kind: 'component' as const, from: f.path })),
    ...helperClosure(name).flatMap((h) => h.files.map((f) => ({ path: `${dir}/lib/${f.target}`, kind: 'helper' as const, from: f.path }))),
  ];
}

export const pascal = (name: string) => name.split('-').map((s) => s[0].toUpperCase() + s.slice(1)).join('');

export const GROUP_LABEL: Record<string, string> = {
  controls: 'Controls', inputs: 'Inputs', cards: 'Cards', nav: 'Navigation', feedback: 'Feedback',
  lists: 'Lists', motion: 'Motion & Text', depth: '3D & Depth', widget: 'Widgets',
};
