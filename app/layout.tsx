import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import PwaRegister from './components/app/PwaRegister';
import { themeInitScript } from './components/app/theme';
import './index.css'; // Pastikan file index.css Anda ada di folder app/

// Font resmi brand (Brand Guideline Sekber): Poppins
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara',
  description: 'Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara',
  applicationName: 'Sekber PMVBI',
  icons: {
    icon: '/sekber_logo.png',
    apple: '/icons/apple-touch-icon.png',
  },
  // Untuk iPhone/iPad saat dipasang ke Layar Utama
  appleWebApp: {
    capable: true,
    title: 'Sekber PMVBI',
    statusBarStyle: 'default',
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#1C9A0C',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // data-theme diisi oleh script di <head> sebelum halaman tampil
    <html lang="id" className={poppins.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
