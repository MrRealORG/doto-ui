import path from 'node:path';

const posix = path.posix;
const EXTS = ['', '.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts'];

/** Forward slashes everywhere: config + import specifiers stay portable on Windows. */
export const toPosix = (p: string) => p.replace(/\\/g, '/');

/** Remove the showcase-only parts of a kit file: the `meta` export (with its Compose/SwiftUI ports)
 *  and the type-only import of the showcase registry. */
export function stripShowcase(src: string): string {
  let out = src.replace(/\r\n/g, '\n');
  const cut = out.indexOf('/* @meta');
  if (cut >= 0) out = out.slice(0, cut);
  out = out.replace(/^import\s+(?:type\s+)?\{[^}]*\}\s+from\s+['"]\.\/registry(?:\.tsx?)?['"];?[ \t]*\n/gm, '');
  return out.trimEnd() + '\n';
}

/** Resolve a relative import specifier against the source file, matching it to a known source path. */
export function resolveSpecifier(fromSource: string, spec: string, known: Set<string> | Map<string, unknown>): string | null {
  const base = posix.normalize(posix.join(posix.dirname(toPosix(fromSource)), spec));
  for (const ext of EXTS) if (known.has(base + ext)) return base + ext;
  return null;
}

/** Turn a target file path into an import specifier relative to the importing file (no extension). */
export function relativeSpecifier(fromTarget: string, toTarget: string): string {
  let rel = posix.relative(posix.dirname(toPosix(fromTarget)), toPosix(toTarget)).replace(/\.(tsx?|jsx?)$/, '');
  if (rel.endsWith('/index')) rel = rel.slice(0, -'/index'.length);
  return rel.startsWith('.') ? rel : `./${rel}`;
}

/**
 * Rewrite every relative import in `src` (a file living at `fromSource` in the repo) so it points at
 * where its dependency lands in the user's project. `targets` maps repo source path -> project path.
 * Imports that do not resolve to a registry file are left alone.
 */
export function rewriteImports(src: string, fromSource: string, fromTarget: string, targets: Map<string, string>): string {
  const re = /(\bfrom\s*|\bimport\s*\(\s*|^\s*import\s*)(['"])(\.{1,2}\/[^'"]*)\2/gm;
  return src.replace(re, (whole, lead: string, q: string, spec: string) => {
    const hit = resolveSpecifier(fromSource, spec, targets);
    if (!hit) return whole;
    return `${lead}${q}${relativeSpecifier(fromTarget, targets.get(hit)!)}${q}`;
  });
}

export interface TransformOptions {
  fromSource: string;
  fromTarget: string;
  targets: Map<string, string>;
  /** prepend "use client" (Next.js App Router / RSC projects) */
  useClient?: boolean;
}

export function transformFile(src: string, opts: TransformOptions): string {
  let out = rewriteImports(stripShowcase(src), opts.fromSource, opts.fromTarget, opts.targets);
  if (opts.useClient && /\.(tsx|jsx)$/.test(opts.fromTarget) && !/^\s*['"]use client['"]/.test(out)) {
    out = `'use client';\n\n${out}`;
  }
  return out;
}
