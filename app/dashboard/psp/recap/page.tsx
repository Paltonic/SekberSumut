'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '../../layout';
import { bisaAksesRecapPSP } from '../../../data/pengurus';
import RecapPSP from './RecapPSP';

/**
 * Recap PSP: hanya untuk Admin Sekber dan Ketua Bidang PSDM.
 * Login sudah dicek oleh app/dashboard/layout.tsx; di sini dicek hak aksesnya.
 */
export default function RecapPspPage() {
  const { username } = useUser();
  const router = useRouter();
  const boleh = bisaAksesRecapPSP(username);

  useEffect(() => {
    // username masih kosong saat layout memuat data login → tunggu dulu
    if (username && !boleh) {
      const t = setTimeout(() => router.replace('/dashboard'), 2500);
      return () => clearTimeout(t);
    }
  }, [username, boleh, router]);

  if (!username) return null;

  if (!boleh) {
    return (
      <div style={{ maxWidth: 520, margin: '48px auto', textAlign: 'center', padding: 24, color: 'var(--sk-text)' }}>
        <div style={{ fontSize: 40 }}>🔒</div>
        <h2 style={{ margin: '8px 0' }}>Akses terbatas</h2>
        <p style={{ color: 'var(--sk-muted)' }}>
          Recap PSP hanya dapat dibuka oleh Admin Sekber dan Ketua Bidang PSDM.
          Anda akan diarahkan kembali ke Dashboard.
        </p>
        <p style={{ marginTop: 16 }}>
          <Link href="/dashboard">Kembali ke Dashboard</Link>
        </p>
      </div>
    );
  }

  return <RecapPSP />;
}
