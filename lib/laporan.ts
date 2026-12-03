// ============================================================
// LAPORAN KEGIATAN SEKSI — format teks (WA / .txt) dan PDF
// Tanpa library tambahan: PDF dibuat langsung di browser.
// ============================================================
import { MONTHS_ID, MONTHS_SHORT_ID, formatRange, fromKey } from './events';

/** Nomor WhatsApp tujuan laporan (format internasional, tanpa + dan spasi). 0822-4268-1195 */
export const WA_TUJUAN_LAPORAN = '6282242681195';

export type KegiatanRow = {
  id: string;
  tanggal: string;   // YYYY-MM-DD (mulai)
  tanggalSelesai?: string; // YYYY-MM-DD, diisi jika kegiatan lebih dari 1 hari
  kegiatan: string;
  tempat: string;
};

export type LaporanData = {
  bulan: number;     // 0-11
  tahun: number;
  seksi: string;     // cth: "Kesekretariatan"
  rows: KegiatanRow[];
  tidakAdaKegiatan?: boolean;
};

const ORG_LINE_1 = 'SEKBER PMVBI (PEMUDA BUDDHAYANA)';
const ORG_LINE_2 = 'PROVINSI SUMATERA UTARA';

/** "1 Nov 2026" */
export function formatTanggalLaporan(key: string): string {
  const d = fromKey(key);
  return `${d.getDate()} ${MONTHS_SHORT_ID[d.getMonth()]} ${d.getFullYear()}`;
}

/** "1 Nov 2026" atau rentang "3 – 5 Nov 2026" / "29 Nov – 2 Des 2026" */
export function formatTanggalKegiatan(r: Pick<KegiatanRow, 'tanggal' | 'tanggalSelesai'>): string {
  if (r.tanggalSelesai && r.tanggalSelesai > r.tanggal) return formatRange(r.tanggal, r.tanggalSelesai);
  return formatTanggalLaporan(r.tanggal);
}

export function judulLaporan(data: LaporanData): string[] {
  return [
    `LAPORAN KEGIATAN BULAN ${MONTHS_ID[data.bulan].toUpperCase()} ${data.tahun}`,
    `SEKSI ${data.seksi.toUpperCase()}`,
    ORG_LINE_1,
    ORG_LINE_2,
  ];
}

const clean = (s: string) => s.replace(/\s+/g, ' ').replace(/[*_~]/g, '').trim();

/** Baris kegiatan yang sudah lengkap, diurutkan berdasarkan tanggal */
export function barisLengkap(rows: KegiatanRow[]): KegiatanRow[] {
  return rows
    .filter((r) => r.tanggal && r.kegiatan.trim() && r.tempat.trim())
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

/**
 * Pesan WhatsApp yang rapi (pakai format WA: *tebal*).
 * Contoh:
 *   *LAPORAN KEGIATAN BULAN NOVEMBER 2026*
 *   *SEKSI KESEKRETARIATAN*
 *   *SEKBER PMVBI (PEMUDA BUDDHAYANA)*
 *   *PROVINSI SUMATERA UTARA*
 *
 *   1. *Rapat Seksi Kesekretariatan I*
 *       📅 1 Nov 2026
 *       📍 Vihara Buddhayana, Deli Serdang
 */
export function buatPesanWA(data: LaporanData): string {
  const lines = judulLaporan(data).map((t) => `*${t}*`);
  lines.push('');
  if (data.tidakAdaKegiatan) {
    lines.push('_Tidak ada kegiatan pada bulan ini._');
    return lines.join('\n');
  }
  const M = '```'; // huruf monospace WhatsApp → titik dua jadi sejajar
  const rows = barisLengkap(data.rows);
  rows.forEach((r, i) => {
    lines.push(`${i + 1}. *${clean(r.kegiatan)}*`);
    lines.push(`    ${M}Tanggal : ${formatTanggalKegiatan(r)}${M}`);
    lines.push(`    ${M}Lokasi  : ${clean(r.tempat)}${M}`);
    if (i < rows.length - 1) lines.push('');
  });
  lines.push('');
  lines.push(`Total: ${rows.length} kegiatan`);
  return lines.join('\n');
}

export function namaFileLaporan(data: LaporanData): string {
  const seksi = data.seksi.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
  return `Laporan_Kegiatan_${seksi}_${MONTHS_ID[data.bulan]}_${data.tahun}.pdf`;
}

// ============================================================
// PDF (A4, font standar Helvetica)
// ============================================================

// Lebar karakter Helvetica / Helvetica-Bold (per 1000 unit), ASCII 32–126
const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];

// Karakter di luar ASCII yang ada di WinAnsiEncoding
const WIN_ANSI: Record<string, number> = {
  '–': 0x96, '—': 0x97, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '…': 0x85, '•': 0x95, '€': 0x80,
};

function toWinAnsi(s: string): string {
  let out = '';
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (c >= 32 && c <= 126) out += ch;
    else if (WIN_ANSI[ch]) out += String.fromCharCode(WIN_ANSI[ch]);
    else if (c >= 160 && c <= 255) out += ch;      // Latin-1 (é, ü, dst.)
    else if (c === 9 || c === 10) out += ' ';
    else out += '?';
  }
  return out;
}

function textWidth(s: string, size: number, bold = false): number {
  const table = bold ? W_BOLD : W_REG;
  let w = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    w += c >= 32 && c <= 126 ? table[c - 32] : 556;
  }
  return (w * size) / 1000;
}

function wrap(text: string, maxWidth: number, size: number, bold = false): string[] {
  const words = toWinAnsi(text).split(' ').filter(Boolean);
  const lines: string[] = [];
  let line = '';
  const pushLongWord = (word: string) => {
    let part = '';
    for (const ch of word) {
      if (textWidth(part + ch, size, bold) > maxWidth && part) { lines.push(part); part = ch; }
      else part += ch;
    }
    return part;
  };
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (textWidth(candidate, size, bold) <= maxWidth) { line = candidate; continue; }
    if (line) lines.push(line);
    line = textWidth(word, size, bold) > maxWidth ? pushLongWord(word) : word;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
const n = (v: number) => (Math.round(v * 100) / 100).toString();

/** Membuat file PDF laporan (A4) dan mengembalikannya sebagai Blob */
export function buatPdfLaporan(data: LaporanData): Blob {
  const PAGE_W = 595.28, PAGE_H = 841.89, M = 56;
  const COLS = [
    { title: 'No', w: 30 },
    { title: 'Tanggal', w: 98 },
    { title: 'Kegiatan', w: 206 },
    { title: 'Tempat', w: PAGE_W - 2 * M - 30 - 98 - 206 },
  ];
  const SIZE = 10, LH = 13.5, PAD = 6;
  const GREEN = '0.110 0.604 0.047';       // #1C9A0C
  const GREEN_LIGHT = '0.918 0.965 0.906'; // #EAF6E7
  const LINE = '0.769 0.867 0.745';        // #C4DDBE
  const TEXT = '0.169 0.169 0.169';        // #2B2B2B

  const pages: string[] = [];
  let ops: string[] = [];
  let y = PAGE_H - M;

  const text = (s: string, x: number, yy: number, size: number, bold = false, color = TEXT) =>
    ops.push(`BT ${color} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${n(x)} ${n(yy)} Td (${esc(s)}) Tj ET`);
  const rect = (x: number, yy: number, w: number, h: number, fill?: string) =>
    ops.push(fill ? `${fill} rg ${n(x)} ${n(yy)} ${n(w)} ${n(h)} re f` : `${LINE} RG 0.6 w ${n(x)} ${n(yy)} ${n(w)} ${n(h)} re S`);

  const newPage = () => { if (ops.length) pages.push(ops.join('\n')); ops = []; y = PAGE_H - M; };

  const drawRow = (cells: string[], bold: boolean, fill?: string) => {
    const wrapped = cells.map((c, i) => wrap(c, COLS[i].w - 2 * PAD, SIZE, bold));
    const h = Math.max(...wrapped.map((l) => l.length)) * LH + 2 * PAD - 3;
    if (y - h < M + 20) { newPage(); drawHeaderRow(); }
    let x = M;
    wrapped.forEach((lines, i) => {
      if (fill) rect(x, y - h, COLS[i].w, h, fill);
      rect(x, y - h, COLS[i].w, h);
      lines.forEach((ln, j) => text(ln, x + PAD, y - PAD - SIZE + 1 - j * LH, SIZE, bold));
      x += COLS[i].w;
    });
    y -= h;
  };
  const drawHeaderRow = () => drawRow(COLS.map((c) => c.title), true, GREEN_LIGHT);

  // Judul (rata tengah)
  judulLaporan(data).forEach((t, i) => {
    const size = i === 0 ? 13 : 11.5;
    const s = toWinAnsi(t);
    text(s, (PAGE_W - textWidth(s, size, true)) / 2, y - size, size, true, i === 0 ? GREEN : TEXT);
    y -= size + 6;
  });
  y -= 18;

  if (data.tidakAdaKegiatan) {
    text(toWinAnsi('Tidak ada kegiatan pada bulan ini.'), M, y - SIZE, SIZE + 1);
  } else {
    drawHeaderRow();
    barisLengkap(data.rows).forEach((r, i) =>
      drawRow([String(i + 1), formatTanggalKegiatan(r), r.kegiatan, r.tempat], false));
  }
  pages.push(ops.join('\n'));

  // Nomor halaman
  const total = pages.length;
  const withFooter = pages.map((p, i) => {
    const label = toWinAnsi(`Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara  •  Halaman ${i + 1} dari ${total}`);
    const fs = 8;
    return `${p}\nBT 0.373 0.416 0.361 rg /F1 ${fs} Tf ${n((PAGE_W - textWidth(label, fs)) / 2)} ${n(M / 2)} Td (${esc(label)}) Tj ET`;
  });

  // Rakit objek PDF
  const objs: string[] = [];
  const kids: number[] = [];
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  let next = 5;
  withFooter.forEach((content) => {
    const pageId = next++, contentId = next++;
    kids.push(pageId);
    objs[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
    objs[contentId] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`;
  });
  objs[2] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;

  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets: number[] = [];
  for (let i = 1; i < objs.length; i++) {
    offsets[i] = pdf.length;
    pdf += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objs.length; i++) pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

  // Semua karakter sudah 1 byte (WinAnsi), jadi panjang string = jumlah byte
  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
  return new Blob([bytes], { type: 'application/pdf' });
}
