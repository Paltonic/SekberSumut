import type { MetadataRoute } from 'next';

// Manifest PWA: membuat website bisa dipasang sebagai aplikasi (Android, iOS, desktop)
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara',
    short_name: 'Sekber PMVBI',
    description: 'Portal Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara: agenda kegiatan, program, dan dashboard anggota.',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#FFFFFF',
    theme_color: '#1C9A0C',
    lang: 'id',
    categories: ['education', 'lifestyle', 'social'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Agenda Kegiatan', short_name: 'Agenda', url: '/#agenda', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Masuk Dashboard', short_name: 'Masuk', url: '/login', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
