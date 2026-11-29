import { readFileSync } from 'node:fs';
import { defineConfig } from 'tsup';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node18',
  platform: 'node',
  clean: true,
  minify: false,
  splitting: false,
  // zero runtime dependencies: prompts + colours are bundled in
  noExternal: [/.*/],
  banner: { js: '#!/usr/bin/env node' },
  define: { __DOTOUI_VERSION__: JSON.stringify(pkg.version) },
});
