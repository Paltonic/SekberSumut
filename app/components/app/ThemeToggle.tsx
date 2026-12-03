'use client';

import React, { useEffect, useState } from 'react';
import { Theme, THEME_KEY, applyTheme, getTheme } from './theme';
import './app-ui.css';

type Props = { className?: string; showLabel?: boolean };

/** Tombol ganti mode terang / gelap */
export default function ThemeToggle({ className = '', showLabel = false }: Props) {
  const [theme, setTheme] = useState<Theme>('light');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTheme(getTheme());
    setReady(true);
    const onChange = (e: Event) => setTheme((e as CustomEvent<Theme>).detail);
    window.addEventListener('sekber-theme', onChange);

    // Ikuti perubahan mode sistem selama pengguna belum memilih sendiri
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystem = () => {
      let saved: string | null = null;
      try { saved = localStorage.getItem(THEME_KEY); } catch { /* abaikan */ }
      if (saved !== 'light' && saved !== 'dark') applyTheme(mq.matches ? 'dark' : 'light', false);
    };
    mq.addEventListener('change', onSystem);
    return () => {
      window.removeEventListener('sekber-theme', onChange);
      mq.removeEventListener('change', onSystem);
    };
  }, []);

  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  const label = theme === 'dark' ? 'Mode terang' : 'Mode gelap';

  return (
    <button
      type="button"
      className={`sk-theme-toggle ${showLabel ? 'with-label' : ''} ${className}`}
      onClick={() => applyTheme(next)}
      aria-label={`Ganti ke ${label.toLowerCase()}`}
      title={`Ganti ke ${label.toLowerCase()}`}
      data-ready={ready}
    >
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
      {showLabel && <span>{label}</span>}
    </button>
  );
}
