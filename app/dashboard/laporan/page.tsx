'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useUser } from '../layout';
import { seksiOf } from '../../data/pengurus';
import { MONTHS_ID } from '../../../lib/events';
import {
  KegiatanRow, LaporanData, barisLengkap, buatPdfLaporan, buatPesanWA, namaFileLaporan,
} from '../../../lib/laporan';
import './laporan.css';

// ============================================================
// LAPORAN KEGIATAN SEKSI — khusus Ketua Bidang
// Hasil: pesan WhatsApp yang rapi + file PDF (tidak dikirim ke server)
// ============================================================

// Hanya dipanggil di event handler / useEffect (bukan saat render)
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const emptyRow = (): KegiatanRow => ({ id: newId(), tanggal: '', kegiatan: '', tempat: '' });
const pad = (x: number) => String(x).padStart(2, '0');

/** Default: bulan lalu (laporan dikumpulkan awal bulan berikutnya) */
function bulanLalu() {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return { bulan: d.getMonth(), tahun: d.getFullYear() };
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type Draft = { rows: KegiatanRow[]; tidakAdaKegiatan: boolean };

/** Tampilkan teks WA dengan format *tebal* dan _miring_ seperti di WhatsApp */
function renderWA(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*[^*]+\*|_[^_]+_)/g).filter(Boolean).map((part, j) => {
      if (/^\*[^*]+\*$/.test(part)) return <b key={j}>{part.slice(1, -1)}</b>;
      if (/^_[^_]+_$/.test(part)) return <i key={j}>{part.slice(1, -1)}</i>;
      return <span key={j}>{part}</span>;
    });
    return <div key={i} className="lp-wa-line">{parts.length ? parts : '\u00A0'}</div>;
  });
}

export default function LaporanKegiatanPage() {
  const { username } = useUser();
  const seksi = seksiOf(username);

  const [ready, setReady] = useState(false);
  const [bulan, setBulan] = useState(0);
  const [tahun, setTahun] = useState(2026);
  // ID awal dibuat tetap (bukan acak) agar aman saat prerender Next.js;
  // baris baru dari tombol/efek tetap memakai newId().
  const [rows, setRows] = useState<KegiatanRow[]>(() => [{ id: 'row-awal', tanggal: '', kegiatan: '', tempat: '' }]);
  const [tidakAdaKegiatan, setTidakAdaKegiatan] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [toast, setToast] = useState('');

  const draftKey = `laporan-seksi:${username}:${tahun}-${pad(bulan + 1)}`;

  // Bulan default dihitung di browser
  useEffect(() => {
    const b = bulanLalu();
    setBulan(b.bulan);
    setTahun(b.tahun);
    setReady(true);
  }, []);

  // Muat draf tersimpan setiap kali bulan/tahun berganti
  useEffect(() => {
    if (!ready || !username) return;
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const d = JSON.parse(raw) as Draft;
        setRows(d.rows?.length ? d.rows : [emptyRow()]);
        setTidakAdaKegiatan(!!d.tidakAdaKegiatan);
      } else {
        setRows([emptyRow()]);
        setTidakAdaKegiatan(false);
      }
    } catch { /* abaikan */ }
    setShowErrors(false);
  }, [draftKey, ready, username]);

  // Simpan draf otomatis
  useEffect(() => {
    if (!ready || !username) return;
    try { localStorage.setItem(draftKey, JSON.stringify({ rows, tidakAdaKegiatan } satisfies Draft)); } catch { /* abaikan */ }
  }, [rows, tidakAdaKegiatan, draftKey, ready, username]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const minDate = `${tahun}-${pad(bulan + 1)}-01`;
  const maxDate = `${tahun}-${pad(bulan + 1)}-${pad(new Date(tahun, bulan + 1, 0).getDate())}`;

  const data: LaporanData = useMemo(
    () => ({ bulan, tahun, seksi: seksi || '', rows, tidakAdaKegiatan }),
    [bulan, tahun, seksi, rows, tidakAdaKegiatan],
  );
  const teks = useMemo(() => buatPesanWA(data), [data]);
  const jumlahLengkap = barisLengkap(rows).length;

  // ----- Hanya untuk Ketua Bidang -----
  if (!username) return null;
  if (!seksi) {
    return (
      <div className="lp-page">
        <div className="lp-card lp-locked">
          <h1>Laporan Kegiatan Seksi</h1>
          <p>Fitur ini khusus untuk akun <b>Ketua Bidang</b>. Akun kamu tidak memiliki akses ke formulir ini.</p>
          <Link href="/dashboard" className="lp-btn primary">Kembali ke Dashboard</Link>
        </div>
      </div>
    );
  }

  const updateRow = (id: string, field: keyof KegiatanRow, value: string) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  const removeRow = (id: string) =>
    setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.id !== id) : [emptyRow()]));
  const addRow = () => setRows((rs) => [...rs, emptyRow()]);

  const rowError = (r: KegiatanRow) => {
    const empty = !r.tanggal && !r.kegiatan.trim() && !r.tempat.trim();
    if (empty) return null;
    if (!r.tanggal || !r.kegiatan.trim() || !r.tempat.trim()) return 'Lengkapi tanggal, kegiatan, dan tempat.';
    if (r.tanggal < minDate || r.tanggal > maxDate) return `Tanggal harus di bulan ${MONTHS_ID[bulan]} ${tahun}.`;
    return null;
  };

  /** true jika laporan siap dibuat */
  const validate = () => {
    if (tidakAdaKegiatan) return true;
    const errors = rows.some((r) => rowError(r));
    if (errors || jumlahLengkap === 0) {
      setShowErrors(true);
      setToast(jumlahLengkap === 0 ? 'Isi minimal satu kegiatan terlebih dahulu.' : 'Masih ada baris yang belum lengkap.');
      return false;
    }
    return true;
  };

  const handleCopy = async () => {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(teks);
      setToast('Pesan disalin. Tempel (paste) di WhatsApp.');
    } catch {
      setToast('Gagal menyalin. Salin manual dari pratinjau.');
    }
  };
  const handleWhatsApp = () => {
    if (!validate()) return;
    window.open(`https://wa.me/?text=${encodeURIComponent(teks)}`, '_blank', 'noopener,noreferrer');
  };
  const handlePdf = () => {
    if (!validate()) return;
    download(buatPdfLaporan(data), namaFileLaporan(data));
  };
  const handleReset = () => {
    if (!confirm('Kosongkan semua isian laporan bulan ini?')) return;
    setRows([emptyRow()]);
    setTidakAdaKegiatan(false);
    setShowErrors(false);
  };

  const tahunOptions = [tahun - 1, tahun, tahun + 1].filter((v, i, a) => a.indexOf(v) === i);

  return (
    <div className="lp-page">
      {/* HEADER */}
      <div className="lp-card lp-header">
        <div>
          <p className="lp-kicker">Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara</p>
          <h1 className="lp-title">Laporan Kegiatan Seksi</h1>
          <p className="lp-sub">Isi kegiatan seksi selama satu bulan. Hasilnya berupa pesan WhatsApp yang rapi dan file PDF.</p>
        </div>
        <div className="lp-meta">
          <div className="lp-field">
            <span>Seksi</span>
            <div className="lp-readonly">{seksi}</div>
          </div>
          <div className="lp-field-row">
            <label className="lp-field">
              <span>Bulan</span>
              <select value={bulan} onChange={(e) => setBulan(Number(e.target.value))}>
                {MONTHS_ID.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
            </label>
            <label className="lp-field">
              <span>Tahun</span>
              <select value={tahun} onChange={(e) => setTahun(Number(e.target.value))}>
                {tahunOptions.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="lp-grid">
        {/* FORM KEGIATAN */}
        <section className="lp-card">
          <div className="lp-section-head">
            <h2>Daftar Kegiatan</h2>
            <span className="lp-count">{tidakAdaKegiatan ? '—' : `${jumlahLengkap} kegiatan`}</span>
          </div>

          <label className="lp-check">
            <input
              type="checkbox"
              checked={tidakAdaKegiatan}
              onChange={(e) => setTidakAdaKegiatan(e.target.checked)}
            />
            <span>Tidak ada kegiatan pada bulan {MONTHS_ID[bulan]} {tahun}</span>
          </label>

          {!tidakAdaKegiatan && (
            <>
              <ol className="lp-rows">
                {rows.map((r, i) => {
                  const err = showErrors ? rowError(r) : null;
                  return (
                    <li key={r.id} className={`lp-row ${err ? 'has-error' : ''}`}>
                      <span className="lp-no">{i + 1}</span>
                      <div className="lp-row-fields">
                        <label className="lp-field">
                          <span>Tanggal</span>
                          <input
                            type="date"
                            value={r.tanggal}
                            min={minDate}
                            max={maxDate}
                            onChange={(e) => updateRow(r.id, 'tanggal', e.target.value)}
                          />
                        </label>
                        <label className="lp-field grow">
                          <span>Kegiatan</span>
                          <input
                            type="text"
                            placeholder="Cth: Rapat Seksi Kesekretariatan I"
                            value={r.kegiatan}
                            onChange={(e) => updateRow(r.id, 'kegiatan', e.target.value)}
                          />
                        </label>
                        <label className="lp-field grow">
                          <span>Tempat</span>
                          <input
                            type="text"
                            placeholder="Cth: Buddhayana Center, Medan"
                            value={r.tempat}
                            onChange={(e) => updateRow(r.id, 'tempat', e.target.value)}
                          />
                        </label>
                        {err && <p className="lp-error">{err}</p>}
                      </div>
                      <button
                        type="button"
                        className="lp-remove"
                        onClick={() => removeRow(r.id)}
                        aria-label={`Hapus kegiatan ${i + 1}`}
                        title="Hapus baris"
                      >
                        ✕
                      </button>
                    </li>
                  );
                })}
              </ol>
              <button type="button" className="lp-btn ghost lp-add" onClick={addRow}>+ Tambah Kegiatan</button>
              <p className="lp-note">Urutan nomor di laporan otomatis disusun berdasarkan tanggal. Isian tersimpan otomatis di perangkat ini.</p>
            </>
          )}
        </section>

        {/* PRATINJAU & EKSPOR */}
        <aside className="lp-card lp-preview-card">
          <div className="lp-section-head">
            <h2>Pratinjau Pesan WA</h2>
            <button type="button" className="lp-link" onClick={handleReset}>Kosongkan</button>
          </div>
          <div className="lp-wa">
            <div className="lp-wa-bubble">{renderWA(teks)}</div>
          </div>

          <div className="lp-actions">
            <button type="button" className="lp-btn primary" onClick={handleWhatsApp}>Kirim lewat WhatsApp</button>
            <button type="button" className="lp-btn ghost" onClick={handleCopy}>Salin Pesan</button>
            <button type="button" className="lp-btn ghost" onClick={handlePdf}>Download PDF</button>
          </div>
          <p className="lp-note">&ldquo;Kirim lewat WhatsApp&rdquo; membuka WhatsApp dengan pesan yang sudah terisi. Pilih chat tujuan (bisa juga chat ke diri sendiri sebagai catatan), lalu kirim. PDF berisi laporan yang sama dalam bentuk tabel.</p>
        </aside>
      </div>

      {toast && <div className="lp-toast" role="status">{toast}</div>}
    </div>
  );
}
