// ============================================================
// Status pemasangan aplikasi (PWA) yang dibagi ke semua komponen
// ============================================================
export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

type PwaState = { prompt: BeforeInstallPromptEvent | null; installed: boolean };

declare global {
  interface Window { __sekberPwa?: PwaState }
}

export function pwaState(): PwaState {
  if (typeof window === 'undefined') return { prompt: null, installed: false };
  if (!window.__sekberPwa) window.__sekberPwa = { prompt: null, installed: false };
  return window.__sekberPwa;
}

export function notifyPwa() {
  window.dispatchEvent(new Event('sekber-pwa'));
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true;
}

export function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && 'ontouchend' in document);
}
