export const ACC = 'var(--accent)';
export const INK = '#0a0a0a';
export const GREEN = '#00d46a';
export const FAINT = 'color-mix(in srgb, var(--fg) 8%, transparent)';
export const LINE = 'color-mix(in srgb, var(--fg) 14%, transparent)';
export const SPRING = 'cubic-bezier(.34,1.4,.5,1)';
export const tint = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;
