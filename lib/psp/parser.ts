import type { Butir, HasilIdentifikasi, Kategori, Kondisi } from "./types";
import { hitung } from "./scoring";

/** Satu sheet sebagai tabel 2D (baris x kolom), nilai mentah dari Excel. */
export type Grid = unknown[][];

const norm = (v: unknown) =>
  v === null || v === undefined ? "" : String(v).replace(/\s+/g, " ").trim().toLowerCase();
const teks = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());
const kosongAtauStrip = (s: string) => (s === "-" ? "" : s);

/** Pisahkan "Indikator" menjadi deskripsi utama + 3 teks kondisi. */
export function pisahIndikator(raw: string): { utama: string; kondisi: Kondisi } {
  const [utama, ...sisa] = raw.split(/Kondisi\s*:/i);
  const kondisi: Kondisi = {};
  if (!sisa.length) return { utama: utama.trim(), kondisi };
  let kunci: keyof Kondisi | null = null;
  for (const baris of sisa.join("Kondisi:").split(/\r?\n/)) {
    const m = baris.match(/^\s*-\s*(Exist\s*,\s*good|Exist\s*,\s*not\s*good|Not\s*exist[^:]*)\s*:\s*(.*)$/i);
    if (m) {
      const label = m[1].toLowerCase().replace(/\s+/g, "");
      kunci = label.startsWith("exist,good") ? "good" : label.startsWith("exist,notgood") ? "notGood" : "notExist";
      kondisi[kunci] = m[2].trim();
    } else if (kunci && baris.trim()) {
      kondisi[kunci] = `${kondisi[kunci]} ${baris.trim()}`.trim();
    }
  }
  return { utama: utama.trim(), kondisi };
}

function cariMeta(grid: Grid, label: RegExp): string {
  const batas = Math.min(grid.length, 6);
  for (let r = 0; r < batas; r++) {
    const row = grid[r] || [];
    for (let c = 0; c < row.length; c++) {
      if (!label.test(norm(row[c]))) continue;
      const isLabel = (v: unknown) => /nama pmv|kab\/kota|tgl\.? identifikasi/.test(norm(v));
      const kanan = row[c + 1];
      if (teks(kanan) && !isLabel(kanan)) return formatNilai(kanan);
      const bawah = grid[r + 1]?.[c];
      if (teks(bawah) && !isLabel(bawah)) return formatNilai(bawah);
    }
  }
  return "";
}

function formatNilai(v: unknown): string {
  if (v instanceof Date) return formatTanggal(v);
  if (typeof v === "number" && v > 30000 && v < 80000) {
    // serial tanggal Excel
    return formatTanggal(new Date(Math.round((v - 25569) * 86400 * 1000)));
  }
  const s = teks(v);
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return formatTanggal(new Date(Date.UTC(+iso[1], +iso[2] - 1, +iso[3])));
  return s;
}

function formatTanggal(d: Date) {
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Parse grid sheet "Formulir Identifikasi PSP" (format lama maupun baru). */
export function parseGrid(grid: Grid, fileName: string): HasilIdentifikasi {
  const peringatan: string[] = [];

  // 1. Baris header: ada "No." dan "Komponen"
  let h = -1;
  for (let r = 0; r < Math.min(grid.length, 30); r++) {
    const row = (grid[r] || []).map(norm);
    if (row.some((v) => v === "no." || v === "no") && row.includes("komponen")) {
      h = r;
      break;
    }
  }
  if (h < 0) throw new Error("Header tabel (No. / Komponen / Item ...) tidak ditemukan. Pastikan ini Formulir Identifikasi PSP.");

  const header = (grid[h] || []).map(norm);
  const sub = (grid[h + 1] || []).map(norm);
  const kol = (re: RegExp) => header.findIndex((v) => re.test(v));
  const C = {
    no: kol(/^no\.?$/),
    komponen: kol(/^komponen/),
    item: kol(/^item/),
    sub: kol(/^sub ?item/),
    indikator: kol(/^indikator|^deskripsi/),
    penjelasan: kol(/penjelasan tambahan/),
    ket: kol(/^keterangan/),
    good: sub.findIndex((v) => /^exist, ?good/.test(v)),
    notGood: sub.findIndex((v) => /^exist, ?not good/.test(v)),
    notExist: sub.findIndex((v) => /^not exist/.test(v)),
  };
  if (C.good < 0 || C.notGood < 0 || C.notExist < 0) {
    throw new Error('Kolom tanda "Exist, good / Exist, not good / Not exist" tidak ditemukan.');
  }

  // 2. Baris data
  const butir: Butir[] = [];
  for (let r = h + 2; r < grid.length; r++) {
    const row = grid[r] || [];
    if (row.some((v) => /total checklist/.test(norm(v)))) break;
    const no = Number(teks(row[C.no]));
    const indikatorRaw = teks(row[C.indikator]);
    if (!Number.isFinite(no) || no <= 0 || !indikatorRaw) continue;

    const ditandai = (i: number) => i >= 0 && teks(row[i]) !== "";
    const tanda = { good: ditandai(C.good), notGood: ditandai(C.notGood), notExist: ditandai(C.notExist) };
    const n = Number(tanda.good) + Number(tanda.notGood) + Number(tanda.notExist);
    // Jika dobel tanda, pakai kondisi terburuk agar tidak menyembunyikan masalah
    const kategori: Kategori = tanda.notExist ? "Merah" : tanda.notGood ? "Kuning" : tanda.good ? "Hijau" : "Kosong";

    const { utama, kondisi } = pisahIndikator(indikatorRaw);
    const kondisiTerpilih =
      kategori === "Hijau" ? kondisi.good : kategori === "Kuning" ? kondisi.notGood : kategori === "Merah" ? kondisi.notExist : "";

    butir.push({
      no,
      komponen: teks(row[C.komponen]),
      item: teks(row[C.item]),
      subItem: teks(row[C.sub]),
      indikator: utama,
      kondisi,
      penjelasan: kosongAtauStrip(teks(row[C.penjelasan])),
      keterangan: C.ket >= 0 ? kosongAtauStrip(teks(row[C.ket])) : "",
      kategori,
      kondisiTerpilih: kondisiTerpilih || "",
      tandaGanda: n > 1,
    });
  }
  if (!butir.length) throw new Error("Tidak ada butir identifikasi yang terbaca.");

  const ganda = butir.filter((b) => b.tandaGanda);
  if (ganda.length) peringatan.push(`${ganda.length} butir ditandai lebih dari satu kolom (No. ${ganda.map((b) => b.no).join(", ")}). Dihitung sebagai kondisi terburuk.`);
  const kosong = butir.filter((b) => b.kategori === "Kosong");
  if (kosong.length) peringatan.push(`${kosong.length} butir belum diisi (No. ${kosong.map((b) => b.no).join(", ")}). Persentase dihitung dari butir yang sudah diisi.`);

  const namaDariFile = fileName.replace(/\.xlsx?$/i, "").replace(/^Formulir[_ -]*Identifikasi[_ -]*/i, "").replace(/[_]+/g, " ").replace(/^-\s*/, "").trim();

  return {
    fileName,
    namaPMV: cariMeta(grid, /^nama pmv/) || namaDariFile || "PMV/C",
    kabKota: cariMeta(grid, /^kab\/kota/),
    tanggal: cariMeta(grid, /^tgl\.? identifikasi/),
    butir,
    ...hitung(butir),
    peringatan,
  };
}

/** Pilih sheet formulir (bukan "CONTOH PENGISIAN"). */
export function pilihSheet(names: string[]): string {
  return (
    names.find((n) => /formulir/i.test(n) && !/contoh/i.test(n)) ||
    names.find((n) => !/contoh/i.test(n)) ||
    names[0]
  );
}
