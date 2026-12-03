import type { Metadata } from "next";
import RecapPSP from "./RecapPSP";

export const metadata: Metadata = {
  title: "Recap PSP · Admin Sekber PMVBI Sumatera Utara",
  robots: { index: false, follow: false },
};

/**
 * Halaman ini HARUS berada di belakang login admin.
 * - Jika folder app/admin sudah dilindungi (lewat app/admin/layout.tsx atau middleware.ts
 *   yang mencocokkan "/admin"), halaman ini otomatis ikut terlindungi.
 * - Jika belum, bungkus <RecapPSP /> dengan komponen pengecek admin yang sudah dipakai
 *   di dashboard, contoh:  <AdminGuard><RecapPSP /></AdminGuard>
 */
export default function Page() {
  return <RecapPSP />;
}
