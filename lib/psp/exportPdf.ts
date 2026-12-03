/**
 * Membuat file PDF (A4) dari satu laporan yang sudah dirender di DOM.
 * Laporan dipotong per blok (elemen ber-atribut data-pdf-block) supaya
 * kartu tidak terbelah di tengah halaman. Blok ber-atribut data-pdf-break
 * selalu dimulai di halaman baru.
 */
const A4 = { w: 210, h: 297 };
const MARGIN = 10; // mm
const JARAK = 3; // mm antar blok

export async function laporanKePdf(root: HTMLElement, catatanKaki = ""): Promise<Blob> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas-pro"), import("jspdf")]);
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const lebar = A4.w - 2 * MARGIN;
  const bawah = A4.h - MARGIN;
  const tinggiHalaman = A4.h - 2 * MARGIN;
  let y = MARGIN;

  const halamanBaru = () => {
    pdf.addPage();
    y = MARGIN;
  };

  // Tahap 1: potret semua blok
  const blok: { canvas: HTMLCanvasElement; tinggi: number; pecah: boolean; ikutBerikut: boolean }[] = [];
  for (const el of Array.from(root.querySelectorAll<HTMLElement>("[data-pdf-block]"))) {
    const canvas = await html2canvas(el, { scale: 2, backgroundColor: "#ffffff", logging: false });
    if (!canvas.width || !canvas.height) continue;
    blok.push({
      canvas,
      tinggi: (canvas.height * lebar) / canvas.width,
      pecah: el.dataset.pdfBreak !== undefined,
      ikutBerikut: el.dataset.pdfKeepNext !== undefined,
    });
  }

  // Tahap 2: susun ke halaman A4
  for (let i = 0; i < blok.length; i++) {
    const { canvas, tinggi, pecah, ikutBerikut } = blok[i];
    const mmPerPx = lebar / canvas.width;

    if (pecah && y > MARGIN) halamanBaru();
    // Judul jangan tertinggal sendirian: pastikan blok berikutnya ikut muat
    let perlu = tinggi;
    for (let j = i; blok[j]?.ikutBerikut && blok[j + 1]; j++) {
      perlu += JARAK + Math.min(blok[j + 1].tinggi, tinggiHalaman / 2);
    }
    if (!ikutBerikut) perlu = tinggi;

    if (tinggi <= tinggiHalaman) {
      if (y + perlu > bawah && y > MARGIN) halamanBaru();
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", MARGIN, y, lebar, tinggi);
      y += tinggi + JARAK;
      continue;
    }

    // Blok lebih tinggi dari 1 halaman: potong per halaman
    if (y > MARGIN) halamanBaru();
    const pxPerHalaman = Math.floor(tinggiHalaman / mmPerPx);
    for (let atas = 0; atas < canvas.height; atas += pxPerHalaman) {
      const t = Math.min(pxPerHalaman, canvas.height - atas);
      const potong = document.createElement("canvas");
      potong.width = canvas.width;
      potong.height = t;
      potong.getContext("2d")!.drawImage(canvas, 0, atas, canvas.width, t, 0, 0, canvas.width, t);
      if (atas > 0) halamanBaru();
      pdf.addImage(potong.toDataURL("image/jpeg", 0.92), "JPEG", MARGIN, y, lebar, t * mmPerPx);
      y += t * mmPerPx + JARAK;
    }
  }

  // Nomor halaman
  const n = pdf.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setTextColor(120);
    if (catatanKaki) pdf.text(catatanKaki, MARGIN, A4.h - 4);
    pdf.text(`${i} / ${n}`, A4.w - MARGIN, A4.h - 4, { align: "right" });
  }
  return pdf.output("blob");
}

export function namaFilePdf(namaPMV: string) {
  const bersih = namaPMV.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim() || "PMV-C";
  return `Recap Form - ${bersih}.pdf`;
}

/** Hindari nama file kembar di dalam ZIP. */
export function namaUnik(nama: string, sudah: Set<string>) {
  let hasil = nama;
  let i = 2;
  while (sudah.has(hasil.toLowerCase())) hasil = nama.replace(/\.pdf$/i, ` (${i++}).pdf`);
  sudah.add(hasil.toLowerCase());
  return hasil;
}

export async function zipkan(files: { nama: string; blob: Blob }[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const f of files) zip.file(f.nama, f.blob);
  return zip.generateAsync({ type: "blob" });
}

export function unduh(blob: Blob, nama: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
