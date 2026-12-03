import type { Butir, HasilIdentifikasi, Kategori } from "./types";

/** Sama dengan rumus di Formulir Identifikasi PSP:
 *  Exist, good = 2 poin, Exist, not good = 1 poin, Not exist = 0 poin
 *  % Hasil = total poin / (2 x jumlah butir yang diisi)
 *  Merah 0–29,9% · Kuning 30–64,9% · Hijau 65–100%  */
export const AMBANG = { kuning: 0.3, hijau: 0.65 };

export function statusDariPersen(p: number): "Hijau" | "Kuning" | "Merah" {
  if (p >= AMBANG.hijau) return "Hijau";
  if (p >= AMBANG.kuning) return "Kuning";
  return "Merah";
}

export function hitung(butir: Butir[]) {
  const jumlah: Record<Kategori, number> = { Hijau: 0, Kuning: 0, Merah: 0, Kosong: 0 };
  for (const b of butir) jumlah[b.kategori]++;
  const terisi = jumlah.Hijau + jumlah.Kuning + jumlah.Merah;
  const poin = jumlah.Hijau * 2 + jumlah.Kuning;
  const poinMaks = terisi * 2;
  const persen = poinMaks ? poin / poinMaks : 0;
  return {
    jumlah,
    poin,
    poinMaks,
    persen,
    status: poinMaks ? statusDariPersen(persen) : ("Merah" as const),
    lengkap: jumlah.Kosong === 0 && butir.length > 0,
  };
}

export const WARNA: Record<Kategori, { solid: string; soft: string; text: string; label: string }> = {
  Hijau: { solid: "#16a34a", soft: "#dcfce7", text: "#14532d", label: "Sudah Baik" },
  Kuning: { solid: "#eab308", soft: "#fef9c3", text: "#713f12", label: "Perlu Ditingkatkan" },
  Merah: { solid: "#dc2626", soft: "#fee2e2", text: "#7f1d1d", label: "Belum Ada" },
  Kosong: { solid: "#334155", soft: "#e2e8f0", text: "#0f172a", label: "Belum Diisi" },
};

export function persenID(p: number, digit = 2) {
  return (p * 100).toLocaleString("id-ID", { minimumFractionDigits: digit, maximumFractionDigits: digit }) + "%";
}

export type Ringkasan = Pick<HasilIdentifikasi, "jumlah" | "poin" | "poinMaks" | "persen" | "status" | "lengkap">;
