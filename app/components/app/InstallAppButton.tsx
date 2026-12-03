'use client';

import React, { useEffect, useState } from 'react';
import { isIOS, isStandalone, pwaState } from './pwa';
import './app-ui.css';

type Props = { className?: string; variant?: 'button' | 'icon' };

/**
 * Tombol "Pasang Aplikasi".
 * - Android / Chrome / Edge desktop: memunculkan dialog pasang bawaan browser.
 * - iPhone / iPad: menampilkan panduan "Bagikan → Tambah ke Layar Utama".
 * - Sudah terpasang / dibuka sebagai aplikasi: tombol disembunyikan.
 */
export default function InstallAppButton({ className = '', variant = 'button' }: Props) {
  const [canPrompt, setCanPrompt] = useState(false);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const sync = () => {
      const s = pwaState();
      const standalone = isStandalone();
      setCanPrompt(!!s.prompt);
      setIos(isIOS());
      setHidden(standalone || s.installed || (!s.prompt && !isIOS()));
    };
    sync();
    window.addEventListener('sekber-pwa', sync);
    return () => window.removeEventListener('sekber-pwa', sync);
  }, []);

  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowGuide(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuide]);

  if (hidden) return null;

  const handleClick = async () => {
    const s = pwaState();
    if (s.prompt) {
      await s.prompt.prompt();
      const { outcome } = await s.prompt.userChoice;
      s.prompt = null;
      if (outcome === 'accepted') s.installed = true;
      window.dispatchEvent(new Event('sekber-pwa'));
      return;
    }
    if (ios) setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        className={`sk-install-btn ${variant === 'icon' ? 'icon-only' : ''} ${className}`}
        onClick={handleClick}
        aria-label="Pasang aplikasi Sekber PMVBI"
        title="Pasang aplikasi"
        data-can-prompt={canPrompt}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="6" y="2" width="12" height="20" rx="2.5" />
          <path d="M12 7v7M9 11l3 3 3-3" />
        </svg>
        {variant === 'button' && <span>Pasang Aplikasi</span>}
      </button>

      {showGuide && (
        <div className="sk-modal-backdrop" onMouseDown={() => setShowGuide(false)}>
          <div className="sk-modal" role="dialog" aria-modal="true" aria-label="Cara memasang aplikasi" onMouseDown={(e) => e.stopPropagation()}>
            <button type="button" className="sk-modal-close" onClick={() => setShowGuide(false)} aria-label="Tutup">✕</button>
            <img src="/icons/icon-192.png" alt="" className="sk-modal-icon" />
            <h3>Pasang di iPhone / iPad</h3>
            <p>Buka website ini di <b>Safari</b>, lalu:</p>
            <ol>
              <li>
                Ketuk tombol <b>Bagikan</b>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="sk-inline-ic">
                  <path d="M12 3v12M8 7l4-4 4 4" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                </svg>
                di bawah layar.
              </li>
              <li>Pilih <b>Tambah ke Layar Utama</b> (Add to Home Screen).</li>
              <li>Ketuk <b>Tambah</b>. Ikon Sekber PMVBI akan muncul seperti aplikasi.</li>
            </ol>
            <button type="button" className="sk-modal-ok" onClick={() => setShowGuide(false)}>Mengerti</button>
          </div>
        </div>
      )}
    </>
  );
}
