import { useEffect, useState } from 'react';

/* Tiny history router: the site is one page, /docs/* paths are rendered client-side.
   The Cloudflare worker serves index.html for every extensionless path, so deep links work. */
const EVT = 'doto:navigate';

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  if (to === window.location.pathname + window.location.hash) return;
  if (opts.replace) window.history.replaceState(null, '', to);
  else window.history.pushState(null, '', to);
  window.dispatchEvent(new Event(EVT));
  if (!to.includes('#')) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname.replace(/\/+$/, '') || '/');
  useEffect(() => {
    const on = () => setPath(window.location.pathname.replace(/\/+$/, '') || '/');
    window.addEventListener('popstate', on);
    window.addEventListener(EVT, on);
    return () => { window.removeEventListener('popstate', on); window.removeEventListener(EVT, on); };
  }, []);
  return path;
}

/** onClick for <a href> that keeps navigation inside the SPA (modifier-clicks still open new tabs). */
export function linkClick(to: string, after?: () => void) {
  return (e: React.MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
    after?.();
  };
}

/** Per-route <title>, description, canonical and Open Graph tags. */
export function setMeta(title: string, description: string, path: string) {
  const url = `https://doto-ui.ahmadraza.cv${path === '/' ? '/' : path}`;
  document.title = title;
  const set = (sel: string, attr: string, val: string) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, val); };
  set('meta[name="description"]', 'content', description);
  set('link[rel="canonical"]', 'href', url);
  set('meta[property="og:title"]', 'content', title);
  set('meta[property="og:description"]', 'content', description);
  set('meta[property="og:url"]', 'content', url);
  set('meta[name="twitter:title"]', 'content', title);
  set('meta[name="twitter:description"]', 'content', description);
}

export const HOME_META = {
  title: 'Doto UI — Dot-matrix React components, widgets & icons',
  description: 'Doto UI is an open-source, dot-matrix React component library inspired by Nothing OS: animated glyph icons, live widgets and interactive components built with React 19 and Tailwind CSS 4. MIT licensed.',
};
