import { Poppins } from 'next/font/google';
import './index.css'; // Pastikan file index.css Anda ada di folder app/

// Font resmi brand (Brand Guideline Sekber): Poppins
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata = {
  title: 'Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara',
  description: 'Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara',
  icons: {
    icon: '/sekber_logo.png',
  },
};

export const viewport = {
  themeColor: '#1C9A0C',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={poppins.variable}>
      <body>{children}</body>
    </html>
  );
}
