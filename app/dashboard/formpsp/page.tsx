'use client';

import { useEffect, useMemo, useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import './formpsp.css';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
// Pastikan path import ini sesuai dengan lokasi file data.ts Anda
import { GROUPS, ITEMS, MARK_META, STORAGE_KEY, PMV_DATA, KOTA_LIST, type MarkKey } from '../../data/psp'; 

const LEVEL_CLASS: Record<string, string> = {
  Hijau: 'levelHijau',
  Kuning: 'levelKuning',
  Merah: 'levelMerah',
};

export default function PspPage() {
  const topRef = useRef<HTMLDivElement>(null);

  const [marks, setMarks] = useState<Partial<Record<number, MarkKey>>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [meta, setMeta] = useState({ nama: '', kota: '', tanggal: '' });
  const [ready, setReady] = useState(false);
  const [currentGroup, setCurrentGroup] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const [isSending, setIsSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        setMarks(p.marks ?? {});
        setNotes(p.notes ?? {});
        setMeta({ nama: '', kota: '', tanggal: '', ...(p.meta ?? {}) });
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { 
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ marks, notes, meta })); 
    } catch {}
  }, [marks, notes, meta, ready]);

  const stats = useMemo(() => {
    let good = 0, notGood = 0, notExist = 0, point = 0, filled = 0;
    for (const it of ITEMS) {
      const m = marks[it.no];
      if (!m) continue;
      filled++;
      point += MARK_META[m].point;
      if (m === 'good') good++;
      else if (m === 'notGood') notGood++;
      else notExist++;
    }
    const maxPoint = filled * 2;
    const percent = maxPoint === 0 ? 0 : point / maxPoint;
    const level = percent >= 0.65 ? 'Hijau' : percent >= 0.3 ? 'Kuning' : 'Merah';
    return { good, notGood, notExist, point, filled, maxPoint, percent, level,
             total: ITEMS.length, complete: filled === ITEMS.length };
  }, [marks]);

  const totalGroups = GROUPS.length;
  const group = GROUPS[currentGroup];
  const isFirst = currentGroup === 0;
  const isLast = currentGroup === totalGroups - 1;

  const isGroupComplete = (g: typeof GROUPS[0]) =>
    g.items.every(it => marks[it.no]);
  const groupComplete = group ? isGroupComplete(group) : false;

  const changePage = (idx: number) => {
    if (idx < 0 || idx >= totalGroups) return;
    setCurrentGroup(idx);
    if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const setMark = (no: number, m: MarkKey) => {
    setMarks(p => ({ ...p, [no]: m }));
  };
  
  const clearMark = (no: number) => {
    setMarks(p => { const n = { ...p }; delete n[no]; return n; });
  };

  const handleNoteChange = (no: number, val: string) => {
    setNotes(p => ({ ...p, [no]: val }));
  };

  const handleMetaChange = (key: keyof typeof meta, val: string) => {
    setMeta(prev => ({ ...prev, [key]: val }));
  };

  // Fungsi Otomatis Isi Kota saat Nama PMV dipilih
  const handlePmvChange = (val: string) => {
    const foundPmv = PMV_DATA.find(p => p.nama === val);
    setMeta(prev => ({
      ...prev,
      nama: val,
      kota: foundPmv ? foundPmv.kota : prev.kota
    }));
  };

  const resetAll = () => {
    if (!confirm('Kosongkan seluruh penilaian dan keterangan?')) return;
    setMarks({}); setNotes({}); setShowResult(false);
    setSendStatus(null);
  };

  const generateExcelData = () => {
    const data: any[][] = [];
    
    data.push(["FORMULIR IDENTIFIKASI - PROGRAM STANDAR PMV/C", "", "", "", "", "Nama PMV/C", meta.nama, "", "", ""]);
    data.push(["Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara"]);
    data.push(["", "", "", "", "", "Kab/Kota", meta.kota, "Tgl. Identifikasi", meta.tanggal, ""]);
    data.push(["Catatan: Pengisian hanya dilakukan pada kolom warna kuning"]);
    data.push([]); 
    
    data.push(["No.", "Komponen", "Item", "Sub Item", "Indikator", "Penjelasan Tambahan", "Mark (V)", "", "", "Keterangan (Penjelasan Singkat)"]);
    data.push(["", "", "", "", "", "", "Exist, good", "Exist, not good", "Not exist", ""]);
    
    ITEMS.forEach(it => {
      const mark = marks[it.no];
      const kondisiStr = it.kondisi.map(([key, text]) => `- ${MARK_META[key].label}: ${text}`).join('\n');
      const fullIndikator = `${it.indikator}\n\nKondisi:\n${kondisiStr}`;

      data.push([
        it.no.toString(),
        it.komponen,
        it.item,
        it.subItem,
        fullIndikator,
        it.penjelasan || "-",
        mark === 'good' ? "V" : "",
        mark === 'notGood' ? "V" : "",
        mark === 'notExist' ? "V" : "",
        notes[it.no] || ""
      ]);
    });

    data.push([]);
    data.push([]);
    data.push(["", "", "", "", "", "Total Checklist", stats.good, stats.notGood, stats.notExist, ""]);
    data.push(["", "", "", "", "", "Total Point", stats.good * 2, stats.notGood * 1, stats.notExist * 0, ""]);
    data.push(["", "", "", "", "", "% Hasil", stats.percent, "", "", ""]);
    data.push(["", "", "", "", "", "Status", stats.complete ? "Complete" : "Not complete", "", "", ""]);
    data.push(["", "", "", "", "", "HASIL IDENTIFIKASI PSP", stats.level, "", "", ""]);

    return data;
  };

  const handleDownloadExcel = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(generateExcelData());
    ws['!cols'] = [
      { wch: 5 }, { wch: 15 }, { wch: 20 }, { wch: 25 }, 
      { wch: 50 }, { wch: 40 }, { wch: 12 }, { wch: 15 }, 
      { wch: 12 }, { wch: 30 }
    ];
    XLSX.utils.book_append_sheet(wb, ws, "Formulir Identifikasi PSP");
    XLSX.writeFile(wb, `Formulir_Identifikasi_${meta.nama.replace(/\s+/g, '_') || 'PMV'}.xlsx`);
  };

  const handleSendEmail = () => {
    if (!meta.nama.trim() || !meta.kota.trim() || !meta.tanggal) {
      alert('⚠ Harap lengkapi Nama PMV/C, Kab/Kota, dan Tanggal Identifikasi di bagian atas terlebih dahulu!');
      if (topRef.current) topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return; 
    }

    setIsSending(true);
    setSendStatus(null);

    try {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(generateExcelData());
      XLSX.utils.book_append_sheet(wb, ws, "Formulir Identifikasi PSP");
      
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const fileName = `Formulir_Identifikasi_${meta.nama.replace(/\s+/g, '_')}.xlsx`;
      
      const file = new File([excelBuffer], fileName, { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });

      const form = document.createElement('form');
      form.action = 'https://formsubmit.co/psdmsekberpmvbisumut@gmail.com';
      form.method = 'POST';
      form.enctype = 'multipart/form-data';
      form.style.display = 'none';

      const fields = {
        _subject: `PSP Baru: ${meta.nama}`,
        _next: window.location.href,
        _captcha: 'false',
        Nama_PMVC: meta.nama,
        Kabupaten_Kota: meta.kota,
        Tanggal_Identifikasi: meta.tanggal,
        Status: stats.complete ? 'Complete' : 'Not complete',
        Hasil: stats.level
      };

      Object.keys(fields).forEach(key => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = fields[key as keyof typeof fields];
        form.appendChild(input);
      });

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.name = 'attachment';
      
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInput.files = dt.files;
      
      form.appendChild(fileInput);

      document.body.appendChild(form);
      form.submit();

    } catch (error) {
      console.error(error);
      setSendStatus({ type: 'error', msg: 'Terjadi kesalahan sistem saat menyiapkan pengiriman.' });
      setIsSending(false);
    }
  };

  return (
    <div ref={topRef} className={`psp-page ${stats.complete ? 'psp-page--complete' : ''}`}>
      
      {/* ---------- PAGE HEADER DENGAN DROPDOWN ---------- */}
      <div className="psp-pageHeader">
        <div>
          <p className="psp-kicker">Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara</p>
          <h1 className="psp-title">
            Formulir Identifikasi — Program Standar PMV/C
          </h1>
        </div>
        <div className="psp-metaGrid">
          <label className="psp-field">
            <span>Nama PMV/C</span>
            <select 
              className="psp-select" 
              value={meta.nama} 
              onChange={e => handlePmvChange(e.target.value)}
            >
              <option value="" disabled>-- Pilih Nama PMV/C --</option>
              {PMV_DATA.map((p, idx) => (
                <option key={idx} value={p.nama}>{p.nama}</option>
              ))}
            </select>
          </label>

          <label className="psp-field">
            <span>Kab / Kota</span>
            <select 
              className="psp-select" 
              value={meta.kota} 
              onChange={e => handleMetaChange('kota', e.target.value)}
            >
              <option value="" disabled>-- Pilih Kab / Kota --</option>
              {KOTA_LIST.map((kota, idx) => (
                <option key={idx} value={kota}>{kota}</option>
              ))}
            </select>
          </label>

          <label className="psp-field">
            <span>Tgl. Identifikasi</span>
            {/* DatePicker memanggil new Date() di dalamnya → hanya render setelah
                halaman terbuka di browser (ready = true), bukan saat build */}
            {!ready ? (
              <input
                type="text"
                className="psp-custom-datepicker"
                placeholder="Pilih Tanggal"
                disabled
                readOnly
              />
            ) : (
            <DatePicker
              selected={meta.tanggal ? new Date(meta.tanggal) : null}
              onChange={(date: Date | null) => {
                // Format ke YYYY-MM-DD agar tetap kompatibel dengan sistem Anda
                if (date) {
                  const offset = date.getTimezoneOffset();
                  const localDate = new Date(date.getTime() - (offset * 60 * 1000));
                  handleMetaChange('tanggal', localDate.toISOString().split('T')[0]);
                } else {
                  handleMetaChange('tanggal', '');
                }
              }}
              dateFormat="dd/MM/yyyy"
              placeholderText="Pilih Tanggal"
              className="psp-custom-datepicker"
              wrapperClassName="psp-datepicker-wrapper"
              showPopperArrow={false}
              popperPlacement="bottom-start"
            />
            )}
          </label>
        </div>
      </div>

      {/* ---------- TOOLBAR + PAGER ---------- */}
      <div className="psp-toolbar">
        <p className="psp-toolbarText">
          <strong>{stats.filled}</strong> dari <strong>{stats.total}</strong> butir telah dinilai
        </p>
        <div className="psp-toolbarActions">
          <div className="psp-pager">
            <button type="button" className="psp-pagerBtn"
              onClick={() => changePage(currentGroup - 1)} disabled={isFirst}>
              ‹ Sebelumnya
            </button>
            <span className="psp-pagerInfo">
              <b>{currentGroup + 1}</b> / {totalGroups}
            </span>
            <button type="button" className="psp-pagerBtn psp-pagerBtnPrimary"
              onClick={() => changePage(currentGroup + 1)} disabled={isLast}>
              Selanjutnya ›
            </button>
          </div>
          <button type="button" className="psp-resetBtn" onClick={resetAll}>Reset Semua</button>
        </div>
      </div>

      {/* ---------- STEP INDICATOR ---------- */}
      <div className="psp-steps">
        {GROUPS.map((g, i) => {
          const done = isGroupComplete(g);
          return (
            <button key={g.key} type="button"
              onClick={() => changePage(i)}
              className={`psp-step ${i === currentGroup ? 'active' : ''} ${done ? 'done' : ''}`}
              title={`${g.komponen} › ${g.item}`}>
              <span className="psp-stepNo">{done ? '✓' : i + 1}</span>
              <span className="psp-stepLabel">{g.komponen}</span>
            </button>
          );
        })}
      </div>

      {/* ---------- HALAMAN AKTIF ---------- */}
      {group && (
        <section className="psp-group">
          <h2 className="psp-groupTitle">
            <span className="psp-komponen">{group.komponen}</span>
            <span className="psp-groupSep">›</span>
            <span>{group.item}</span>
            {groupComplete && <span className="psp-groupDone">✓ Selesai</span>}
          </h2>
          <div className="psp-cards">
            {group.items.map(it => {
              const mark = marks[it.no];
              return (
                <article key={it.no} className="psp-card" data-state={mark ?? 'empty'}>
                  <div className="psp-cardHead">
                    <span className="psp-no">{it.no}</span>
                    <h3 className="psp-cardTitle">{it.subItem}</h3>
                    <span className={`psp-pointChip ${mark ? 'psp-pointChipActive' : ''}`}>
                      {mark ? `${MARK_META[mark].point} poin` : '0 poin'}
                    </span>
                  </div>
                  <p className="psp-indikator">{it.indikator}</p>
                  <ul className="psp-kondisi">
                    {it.kondisi.map(([key, text]) => (
                      <li key={key}>
                        <span className={`psp-badge psp-${MARK_META[key].badgeClass}`}>
                          {MARK_META[key].label}
                        </span>
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>
                  {it.penjelasan && <p className="psp-penjelasan">{it.penjelasan}</p>}
                  <div className="psp-options">
                    {it.kondisi.map(([key]) => (
                      <label key={key}
                        className={`psp-option psp-${MARK_META[key].optionClass}`}
                        data-active={mark === key}>
                        <input type="radio" name={`mark-${it.no}`}
                          checked={mark === key}
                          onChange={() => setMark(it.no, key)} />
                        <span className="psp-optionDot" />
                        <span>{MARK_META[key].label}</span>
                      </label>
                    ))}
                    <button type="button" className="psp-clearBtn"
                      onClick={() => clearMark(it.no)} disabled={!mark}>
                      Kosongkan
                    </button>
                  </div>
                  <input type="text" className="psp-note"
                    placeholder="Keterangan (penjelasan singkat)…"
                    value={notes[it.no] ?? ''}
                    onChange={e => handleNoteChange(it.no, e.target.value)} />
                </article>
              );
            })}
          </div>

          {/* ---------- NAVIGASI BAWAH HALAMAN ---------- */}
          <div className="psp-groupNav">
            <button type="button" className="psp-pagerBtn"
              onClick={() => changePage(currentGroup - 1)} disabled={isFirst}>
              ‹ Sebelumnya
            </button>
            <span className="psp-groupNavInfo">
              Halaman {currentGroup + 1} dari {totalGroups}
              {groupComplete && <span className="psp-groupNavTick"> ✓ komponen ini lengkap</span>}
            </span>
            {isLast ? (
              stats.complete ? (
                <button type="button" className="psp-pagerBtn psp-pagerBtnPrimary"
                  onClick={() => setShowResult(true)}>
                  Lihat Rekap ›
                </button>
              ) : (
                <span className="psp-groupNavDone" style={{ color: 'var(--sk-warning)', background: 'rgba(232, 161, 0, 0.1)', borderColor: 'rgba(232, 161, 0, 0.25)' }}>
                  ⚠ Lengkapi dulu
                </span>
              )
            ) : (
              <button type="button" className="psp-pagerBtn psp-pagerBtnPrimary"
                onClick={() => changePage(currentGroup + 1)}>
                Selanjutnya ›
              </button>
            )}
          </div>
        </section>
      )}

      {/* ---------- DOCK AKUMULASI ---------- */}
      {stats.complete && (
        <div className="psp-dock">
          <div className="psp-dockInner">
            <div className="psp-progressRow">
              <div className="psp-progressTrack">
                <div className="psp-progressFill" data-level={stats.level}
                  style={{ width: `${Math.min(stats.percent * 100, 100)}%` }} />
              </div>
              <span className="psp-percentText">
                {(stats.percent * 100).toFixed(1)}%
              </span>
              <span className={`psp-levelBadge ${LEVEL_CLASS[stats.level]}`}>
                {stats.level}
              </span>
            </div>
            <div className="psp-statRow">
              <span className="psp-stat"><span className="psp-dotGood" /> Exist, good <b>{stats.good}</b></span>
              <span className="psp-stat"><span className="psp-dotNotGood" /> Exist, not good <b>{stats.notGood}</b></span>
              <span className="psp-stat"><span className="psp-dotNotExist" /> Not exist <b>{stats.notExist}</b></span>
              <span className="psp-stat">Total Poin <b>{stats.point}/{stats.maxPoint}</b></span>
            </div>
          </div>
        </div>
      )}

      {/* ---------- MODAL REKAP HASIL ---------- */}
      {showResult && (
        <div className="psp-modalOverlay" onClick={() => setShowResult(false)}>
          <div className="psp-modal" onClick={e => e.stopPropagation()}>
            <div className="psp-modalHeader">
              <h2 className="psp-modalTitle">Rekap Hasil Identifikasi</h2>
              <button className="psp-modalClose" onClick={() => setShowResult(false)}>✕</button>
            </div>
            
            <div className="psp-modalBody">
              <div className="psp-alert psp-alertSuccess" style={{ marginBottom: 0 }}>
                ✓ Semua butir telah dinilai. Anda dapat mengunduh Excel atau langsung mengirimkannya ke Email Panitia.
              </div>

              <div className="psp-modalHighlight">
                <div className="psp-modalLevel">
                  <span className={`psp-levelBadge ${LEVEL_CLASS[stats.level]}`} style={{ fontSize: '1.2rem', padding: '12px 24px' }}>
                    {stats.level}
                  </span>
                </div>
                <div className="psp-modalPercent">
                  <span>Persentase</span>
                  <strong>{(stats.percent * 100).toFixed(1)}%</strong>
                </div>
                <div className="psp-modalPoint">
                  <span>Total Poin</span>
                  <strong>{stats.point} / {stats.maxPoint}</strong>
                </div>
              </div>

              <div className="psp-modalStats">
                <div className="psp-modalStatItem psp-statGood">
                  <span className="psp-dotGood" /> Exist, good <b>{stats.good}</b>
                </div>
                <div className="psp-modalStatItem psp-statNotGood">
                  <span className="psp-dotNotGood" /> Exist, not good <b>{stats.notGood}</b>
                </div>
                <div className="psp-modalStatItem psp-statNotExist">
                  <span className="psp-dotNotExist" /> Not exist <b>{stats.notExist}</b>
                </div>
              </div>

              {sendStatus && (
                <div style={{
                  marginTop: '16px', padding: '12px', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold',
                  background: sendStatus.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                  color: sendStatus.type === 'success' ? '#10B981' : '#EF4444',
                  border: `1px solid ${sendStatus.type === 'success' ? '#10B981' : '#EF4444'}`
                }}>
                  {sendStatus.msg}
                </div>
              )}
            </div>

            <div className="psp-modalFooter" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button className="psp-pagerBtn" onClick={handleDownloadExcel}>
                ⬇ Download Excel
              </button>
              
              <button 
                className="psp-pagerBtn psp-pagerBtnPrimary" 
                onClick={handleSendEmail} 
                disabled={isSending}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                {isSending ? 'Mengirim...' : '✉ Kirim ke Email Panitia'}
              </button>
              
              <button className="psp-pagerBtn" onClick={() => setShowResult(false)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}