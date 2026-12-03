import { parseGrid, pilihSheet, type Grid } from "./parser";
import type { HasilIdentifikasi } from "./types";

/** Baca file .xlsx di browser (tidak ada data yang dikirim ke server). */
export async function bacaFile(file: File): Promise<HasilIdentifikasi> {
  const XLSX = await import("xlsx");
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { cellDates: true });
  const ws = wb.Sheets[pilihSheet(wb.SheetNames)];
  const grid = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: true, blankrows: true }) as Grid;
  return parseGrid(grid, file.name);
}
