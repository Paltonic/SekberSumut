"use client";

import { useCallback, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Report, { NAMA_SEKBER } from "@/components/psp/Report";
import Comparison from "@/components/psp/Comparison";
import { bacaFile } from "@/lib/psp/readExcel";
import { laporanKePdf, namaFilePdf, namaUnik, unduh, zipkan } from "@/lib/psp/exportPdf";
import { WARNA, persenID } from "@/lib/psp/scoring";
import type { HasilIdentifikasi } from "@/lib/psp/types";
import "@/components/psp/psp.css";

type Ekspor = { selesai: number; total: number; nama: string } | null;

export default function RecapPSP() {
  const [hasil, setHasil] = useState<HasilIdentifikasi[]>([]);
  const [aktif, setAktif] = useState(0);
  const [galat, setGalat] = useState<string[]>([]);
  const [proses, setProses] = useState(false);
  const [drag, setDrag] = useState(false);
  const [ekspor, setEkspor] = useState<Ekspor>(null);
  const [panggung, setPanggung] = useState<HasilIdentifikasi | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panggungRef = useRef<HTMLDivElement>(null);

  const tambah = useCallback(async (files: FileList | File[]) => {
    const list = [...files].filter((f) => /\.xlsx?$/i.test(f.name));
    if (!list.length) return;
    setProses(true);
    const ok: HasilIdentifikasi[] = [];
    const err: string[] = [];
    for (const f of list) {
      try {
        ok.push(await bacaFile(f));
      } catch (e) {
        err.push(`${f.name}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    setHasil((prev) => {
      if (ok.length) setAktif(prev.length);
      return [...prev, ...ok];
    });
    setGalat(err);
    setProses(false);
  }, []);

  const hapus = (i: number) => {
    setHasil((prev) => prev.filter((_, j) => j !== i));
    setAktif(0);
  };

  /** Render satu laporan di panggung tersembunyi lalu jadikan PDF. */
  const buatPdf = async (d: HasilIdentifikasi) => {
    flushSync(() => setPanggung(d));
    await document.fonts?.ready;
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    return laporanKePdf(panggungRef.current!, `Recap PSP · ${d.namaPMV} · ${NAMA_SEKBER}`);
  };

  const unduhSatu = async () => {
    const d = hasil[aktif];
    if (!d || ekspor) return;
    setEkspor({ selesai: 0, total: 1, nama: d.namaPMV });
    try {
      unduh(await buatPdf(d), namaFilePdf(d.namaPMV));
    } catch (e) {
      setGalat([`Gagal membuat PDF: ${e instanceof Error ? e.message : String(e)}`]);
    } finally {
      setPanggung(null);
      setEkspor(null);
    }
  };

  const unduhSemua = async () => {
    if (!hasil.length || ekspor) return;
    const files: { nama: string; blob: Blob }[] = [];
    const dipakai = new Set<string>();
    const err: string[] = [];
    for (let i = 0; i < hasil.length; i++) {
      const d = hasil[i];
      setEkspor({ selesai: i, total: hasil.length, nama: d.namaPMV });
      try {
        files.push({ nama: namaUnik(namaFilePdf(d.namaPMV), dipakai), blob: await buatPdf(d) });
      } catch (e) {
        err.push(`${d.namaPMV}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    setEkspor({ selesai: hasil.length, total: hasil.length, nama: "Mengemas ZIP…" });
    try {
      if (files.length === 1) unduh(files[0].blob, files[0].nama);
      else if (files.length > 1) {
        const tgl = new Date().toISOString().slice(0, 10);
        unduh(await zipkan(files), `Recap Form PSP - ${files.length} PMV-C - ${tgl}.zip`);
      }
    } finally {
      setGalat(err);
      setPanggung(null);
      setEkspor(null);
    }
  };

  const data = hasil[aktif];
  const sibuk = ekspor !== null;

  return (
    <div className="psp">
      <div className="psp-wrap">
      <div className="rp-topbar rp-no-print">
        <div className="rp-brand">
          <div className="rp-logo">PSP</div>
          <div>
            <b>Recap Identifikasi PSP</b>
            <small>{NAMA_SEKBER}</small>
          </div>
        </div>
        {hasil.length > 0 && (
          <div className="rp-actions">
            <button className="rp-btn rp-ghost" disabled={sibuk} onClick={() => inputRef.current?.click()}>
              + Tambah file
            </button>
            {hasil.length > 1 && (
              <button className="rp-btn rp-ghost" disabled={sibuk} onClick={unduhSatu}>
                ⬇ PDF {data?.namaPMV}
              </button>
            )}
            <button className="rp-btn" disabled={sibuk} onClick={hasil.length > 1 ? unduhSemua : unduhSatu}>
              {hasil.length > 1 ? `⬇ Unduh semua PDF (${hasil.length})` : "⬇ Unduh PDF"}
            </button>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) tambah(e.target.files);
          e.target.value = "";
        }}
      />

      {ekspor && (
        <div className="rp-progress rp-no-print">
          Membuat PDF {Math.min(ekspor.selesai + 1, ekspor.total)} dari {ekspor.total}: <b>{ekspor.nama}</b>
          <div className="rp-progress-bar">
            <div style={{ width: `${(ekspor.selesai / ekspor.total) * 100}%` }} />
          </div>
        </div>
      )}

      {hasil.length === 0 && (
        <section
          className={`rp-drop rp-no-print${drag ? " rp-drag" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            tambah(e.dataTransfer.files);
          }}
        >
          <div className="rp-drop-icon">📊</div>
          <h1>Unggah Formulir Identifikasi PSP</h1>
          <p>Seret semua file Excel ke sini atau klik untuk memilih. Setiap PMV/C akan mendapat PDF recap masing-masing.</p>
          <p className="rp-muted rp-small">File diproses langsung di browser Anda, tidak diunggah ke server mana pun.</p>
          {proses && <p className="rp-small">Memproses…</p>}
        </section>
      )}

      {galat.length > 0 && (
        <div className="rp-alert rp-no-print">
          {galat.map((g) => (
            <p key={g}>❌ {g}</p>
          ))}
        </div>
      )}

      {hasil.length > 1 && (
        <>
          <nav className="rp-tabs rp-no-print">
            {hasil.map((d, i) => (
              <button key={i} className={i === aktif ? "rp-tab rp-active" : "rp-tab"} onClick={() => setAktif(i)}>
                <i style={{ background: WARNA[d.status].solid }} />
                {d.namaPMV} <span>{persenID(d.persen, 0)}</span>
                <em
                  role="button"
                  aria-label="Hapus"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!sibuk) hapus(i);
                  }}
                >
                  ×
                </em>
              </button>
            ))}
          </nav>
          <div className="rp-no-print">
            <Comparison list={hasil} onPilih={setAktif} />
          </div>
        </>
      )}

      {data && <Report data={data} />}

      {hasil.length === 1 && (
        <div className="rp-center rp-no-print">
          <button className="rp-btn rp-ghost" disabled={sibuk} onClick={() => hapus(0)}>
            Ganti file
          </button>
        </div>
      )}

      {panggung && (
        <div className="rp-pdf-stage" ref={panggungRef} aria-hidden>
          <Report data={panggung} />
        </div>
      )}
      </div>
    </div>
  );
}
