export type Kategori = "Hijau" | "Kuning" | "Merah" | "Kosong";

export interface Kondisi {
  good?: string;
  notGood?: string;
  notExist?: string;
}

export interface Butir {
  no: number;
  komponen: string;
  item: string;
  subItem: string;
  indikator: string; // deskripsi utama (tanpa bagian "Kondisi:")
  kondisi: Kondisi;
  penjelasan: string; // Penjelasan Tambahan
  keterangan: string; // Keterangan (Penjelasan Singkat) dari pengisi
  kategori: Kategori;
  kondisiTerpilih: string; // teks kondisi sesuai tanda yang dipilih
  tandaGanda: boolean; // lebih dari satu kolom ditandai
}

export interface HasilIdentifikasi {
  fileName: string;
  namaPMV: string;
  kabKota: string;
  tanggal: string;
  butir: Butir[];
  jumlah: Record<Kategori, number>;
  poin: number;
  poinMaks: number;
  persen: number; // 0..1
  status: "Hijau" | "Kuning" | "Merah";
  lengkap: boolean;
  peringatan: string[];
}
