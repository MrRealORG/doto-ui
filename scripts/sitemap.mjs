#!/usr/bin/env node
/* Writes public/sitemap.xml: home, every docs page and one page per registry component. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://doto-ui.ahmadraza.cv';
const reg = JSON.parse(fs.readFileSync(path.join(root, 'registry.json'), 'utf8'));
const pages = ['', 'installation', 'cli', 'theming', 'nextjs', 'manual-installation', 'components', 'contributing', 'faq', 'changelog'];
const urls = [
  { loc: `${BASE}/`, freq: 'weekly', pri: '1.0' },
  ...pages.map((p) => ({ loc: `${BASE}/docs${p ? '/' + p : ''}`, freq: 'weekly', pri: p === '' ? '0.9' : '0.8' })),
  ...reg.items.filter((i) => i.type === 'component').map((i) => ({ loc: `${BASE}/docs/components/${i.name}`, freq: 'monthly', pri: '0.6' })),
];
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(root, 'public/sitemap.xml'), xml);
console.log(`sitemap.xml: ${urls.length} urls`);
