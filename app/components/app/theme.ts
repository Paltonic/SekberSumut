// ============================================================
// Mode terang / gelap — disimpan di localStorage, default ikut sistem
// ============================================================
export type Theme = 'light' | 'dark';
export const THEME_KEY = 'sekber-theme';
export const THEME_COLORS: Record<Theme, string> = { light: '#1C9A0C', dark: '#2B2B2B' };

/** Script kecil yang dijalankan di <head> sebelum halaman tampil (mencegah kedip putih). */
export const themeInitScript = `(function(){try{var k='${THEME_KEY}';var t=localStorage.getItem(k);if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}')}catch(e){}})();`;

export function getTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function applyTheme(t: Theme, persist = true) {
  const root = document.documentElement;
  root.classList.add('sk-theme-anim');
  root.setAttribute('data-theme', t);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', THEME_COLORS[t]));
  if (persist) {
    try { localStorage.setItem(THEME_KEY, t); } catch { /* abaikan */ }
  }
  window.dispatchEvent(new CustomEvent('sekber-theme', { detail: t }));
  window.setTimeout(() => root.classList.remove('sk-theme-anim'), 300);
}
