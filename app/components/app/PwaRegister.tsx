'use client';

import { useEffect } from 'react';
import { BeforeInstallPromptEvent, notifyPwa, pwaState } from './pwa';

/** Mendaftarkan service worker & menangkap prompt "pasang aplikasi". Dipasang sekali di root layout. */
export default function PwaRegister() {
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();                       // tahan banner bawaan; ditampilkan lewat tombol kita
      pwaState().prompt = e as BeforeInstallPromptEvent;
      notifyPwa();
    };
    const onInstalled = () => {
      const s = pwaState();
      s.prompt = null;
      s.installed = true;
      notifyPwa();
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((err) => {
        console.warn('Service worker gagal didaftarkan', err);
      });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  return null;
}
