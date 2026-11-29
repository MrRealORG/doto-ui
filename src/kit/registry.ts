import type { ComponentType } from 'react';

export interface KitMeta {
  id: string;
  title: string;
  desc: string;
  group: 'controls' | 'inputs' | 'cards' | 'nav' | 'feedback' | 'lists' | 'motion' | 'depth' | 'widget';
  span?: string;
  android: string;
  ios: string;
}
interface KitModule { default: ComponentType; meta: KitMeta }

/* every file in src/kit is a self-registering component: the module gives us the live demo,
   the ?raw import gives us its exact source for the "Web" code tab */
const mods = import.meta.glob<KitModule>('./*.tsx', { eager: true });
const raws = import.meta.glob<string>('./*.tsx', { eager: true, query: '?raw', import: 'default' });

const clean = (src: string) => {
  const cut = src.indexOf('/* @meta');
  return (cut >= 0 ? src.slice(0, cut) : src).replace("import type { KitMeta } from './registry';\n", '').trimEnd() + '\n';
};

export const KIT = Object.keys(mods)
  .filter((path) => Boolean(mods[path]?.meta && mods[path]?.default))
  .sort()
  .map((path) => ({
    ...mods[path].meta,
    Comp: mods[path].default,
    web: clean(raws[path] ?? ''),
  }));
export const KIT_COMPONENTS = KIT.filter((k) => k.group !== 'widget');
export const KIT_WIDGETS = KIT.filter((k) => k.group === 'widget');
