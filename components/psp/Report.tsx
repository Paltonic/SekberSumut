import type { Butir, HasilIdentifikasi, Kategori } from "@/lib/psp/types";
import { WARNA, hitung, persenID } from "@/lib/psp/scoring";
import { Legend, ScoreRing, StackedBar, ThresholdScale } from "./Charts";

export const NAMA_SEKBER = "Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara";

function kelompok<T>(arr: T[], key: (x: T) => string) {
  const m = new Map<string, T[]>();
  for (const x of arr) {
    const k = key(x);
    if (!m.has(k)) m.set(k, []);
    m.get(k)!.push(x);
  }
  return [...m.entries()];
}

function Badge({ k, besar }: { k: Kategori; besar?: boolean }) {
  return (
    <span className={`rp-badge${besar ? " rp-badge-lg" : ""}`} style={{ background: WARNA[k].soft, color: WARNA[k].text, borderColor: WARNA[k].solid }}>
      <i style={{ background: WARNA[k].solid }} />
      {k === "Kosong" ? "Belum diisi" : k}
    </span>
  );
}

function KartuPerbaikan({ b }: { b: Butir }) {
  const w = WARNA[b.kategori];
  return (
    <article className="rp-fix-card" data-pdf-block style={{ borderLeftColor: w.solid }}>
      <header>
        <span className="rp-fix-no" style={{ background: w.solid, color: b.kategori === "Kuning" ? "#422006" : "#fff" }}>
          {b.no}
        </span>
        <div>
          <div className="rp-fix-path">
            {b.komponen} › {b.item}
          </div>
          <h4>{b.subItem}</h4>
        </div>
      </header>
      <p className="rp-fix-ind">{b.indikator}</p>
      <div className="rp-fix-grid">
        <div className="rp-fix-now" style={{ background: w.soft }}>
          <small>Kondisi saat ini</small>
          <p>{b.kondisiTerpilih || (b.kategori === "Kosong" ? "Belum diisi pada formulir." : "-")}</p>
        </div>
        {b.kondisi.good && (
          <div className="rp-fix-target">
            <small>Target (Exist, good)</small>
            <p>{b.kondisi.good}</p>
          </div>
        )}
      </div>
      {b.keterangan && (
        <p className="rp-fix-note">
          <b>Keterangan PMV/C:</b> {b.keterangan}
        </p>
      )}
      {b.penjelasan && (
        <>
          <details className="rp-fix-more rp-no-print">
            <summary>Penjelasan tambahan</summary>
            <p>{b.penjelasan}</p>
          </details>
          <p className="rp-fix-more rp-print-only">
            <b>Penjelasan tambahan:</b> {b.penjelasan}
          </p>
        </>
      )}
    </article>
  );
}

export default function Report({ data }: { data: HasilIdentifikasi }) {
  const { jumlah } = data;
  const total = data.butir.length;
  const perKomponen = kelompok(data.butir, (b) => b.komponen).map(([nama, list]) => ({ nama, list, ...hitung(list) }));
  const perItem = kelompok(data.butir, (b) => b.item)
    .map(([nama, list]) => ({ nama, komponen: list[0].komponen, list, ...hitung(list) }))
    .sort((a, b) => a.persen - b.persen || b.jumlah.Merah - a.jumlah.Merah);

  const merah = data.butir.filter((b) => b.kategori === "Merah");
  const kuning = data.butir.filter((b) => b.kategori === "Kuning");
  const kosong = data.butir.filter((b) => b.kategori === "Kosong");
  const hijau = data.butir.filter((b) => b.kategori === "Hijau");

  const terkuat = [...perItem].reverse().filter((i) => i.persen === 1).map((i) => i.nama);
  const terlemah = perItem.filter((i) => i.persen < 0.5).slice(0, 3).map((i) => i.nama);

  return (
    <div className="rp-report">
      {/* ---------- Halaman 1: ringkasan ---------- */}
      <section className="rp-hero" data-pdf-block>
        <div className="rp-hero-top">
          <div>
            <div className="rp-eyebrow">Recap Formulir Identifikasi · Program Standar PMV/C</div>
            <h1>{data.namaPMV}</h1>
            <div className="rp-meta">
              {data.kabKota && <span>📍 {data.kabKota}</span>}
              {data.tanggal && <span>🗓️ Diidentifikasi {data.tanggal}</span>}
              <span>{total} butir penilaian</span>
            </div>
          </div>
          <div className="rp-org">{NAMA_SEKBER}</div>
        </div>

        <div className="rp-hero-body">
          <div className="rp-ring-wrap">
            <ScoreRing persen={data.persen} status={data.status} />
            <div className="rp-status-line">
              Hasil Identifikasi PSP <Badge k={data.status} besar />
            </div>
          </div>
          <div className="hero-right">
            <div className="rp-stat-grid">
              {(["Hijau", "Kuning", "Merah"] as Kategori[]).concat(jumlah.Kosong ? ["Kosong"] : []).map((k) => (
                <div key={k} className="rp-stat" style={{ background: WARNA[k].soft, borderColor: WARNA[k].solid }}>
                  <div className="rp-stat-num" style={{ color: WARNA[k].text }}>
                    {jumlah[k]}
                  </div>
                  <div className="rp-stat-lbl">
                    <b>{k === "Kosong" ? "Belum diisi" : k}</b>
                    <span>{WARNA[k].label}</span>
                  </div>
                  <div className="rp-stat-pct">{persenID(jumlah[k] / total, 0)}</div>
                </div>
              ))}
            </div>
            <ThresholdScale persen={data.persen} />
            <p className="rp-calc">
              Poin {data.poin} dari {data.poinMaks} (Hijau ×2, Kuning ×1, Merah ×0) · Status pengisian:{" "}
              <b className={data.lengkap ? "rp-ok" : "rp-warn"}>{data.lengkap ? "Lengkap" : "Belum lengkap"}</b>
            </p>
          </div>
        </div>

        {(terlemah.length > 0 || terkuat.length > 0) && (
          <div className="rp-insight">
            {terlemah.length > 0 && (
              <p>
                🎯 <b>Fokus utama:</b> {terlemah.join(", ")}.
              </p>
            )}
            {terkuat.length > 0 && (
              <p>
                🌟 <b>Sudah sempurna:</b> {terkuat.join(", ")}.
              </p>
            )}
            <p>
              🛠️ <b>{merah.length + kuning.length} butir</b> perlu ditindaklanjuti: {merah.length} belum ada (Merah) dan {kuning.length} perlu ditingkatkan (Kuning).
            </p>
          </div>
        )}

        {data.peringatan.length > 0 && (
          <div className="rp-alert">
            {data.peringatan.map((p) => (
              <p key={p}>⚠️ {p}</p>
            ))}
          </div>
        )}
      </section>

      <section className="rp-card rp-komp-card" data-pdf-block>
        <h2>Skor per Komponen</h2>
        <div className="rp-komp-grid">
          {perKomponen.map((k) => (
            <div key={k.nama} className="rp-komp">
              <div className="rp-komp-head">
                <h3>{k.nama}</h3>
                <Badge k={k.status} />
              </div>
              <div className="rp-komp-pct">{persenID(k.persen, 1)}</div>
              <StackedBar jumlah={k.jumlah} height={22} showLabels />
              <div className="rp-komp-sub">
                {k.list.length} butir · {k.jumlah.Hijau} hijau · {k.jumlah.Kuning} kuning · {k.jumlah.Merah} merah
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rp-card rp-break-before" data-pdf-block data-pdf-break>
        <div className="rp-card-head">
          <h2>Skor per Item</h2>
          <Legend tampilkanKosong={jumlah.Kosong > 0} />
        </div>
        <p className="rp-muted">Diurutkan dari skor terendah, supaya yang paling perlu perhatian ada di atas.</p>
        <div className="rp-item-rows">
          {perItem.map((i) => (
            <div key={i.nama} className="rp-item-row">
              <div className="rp-item-name">
                <b>{i.nama}</b>
                <small>{i.komponen}</small>
              </div>
              <div className="rp-item-bar">
                <StackedBar jumlah={i.jumlah} height={20} showLabels />
              </div>
              <div className="rp-item-pct" style={{ color: WARNA[i.status].text }}>
                {persenID(i.persen, 0)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Daftar tindak lanjut ---------- */}
      {[
        { judul: "Prioritas 1 · Belum Ada (Merah)", sub: "Butir yang belum ada sama sekali. Tangani lebih dulu.", list: merah, k: "Merah" as const },
        { judul: "Prioritas 2 · Perlu Ditingkatkan (Kuning)", sub: "Sudah ada, tetapi belum sesuai standar.", list: kuning, k: "Kuning" as const },
        { judul: "Belum Diisi", sub: "Butir yang belum ditandai pada formulir.", list: kosong, k: "Kosong" as const },
      ]
        .filter((s) => s.list.length)
        .map((s) => (
          <section key={s.k} className="rp-card rp-break-before">
            <div className="rp-sec-head" data-pdf-block data-pdf-break data-pdf-keep-next>
              <div className="rp-card-head">
                <h2>
                  <span className="rp-dot" style={{ background: WARNA[s.k].solid }} /> {s.judul}
                </h2>
                <span className="rp-count">{s.list.length} butir</span>
              </div>
              <p className="rp-muted">{s.sub}</p>
            </div>
            {kelompok(s.list, (b) => b.item).map(([item, list]) => (
              <div key={item} className="rp-fix-group">
                <h3 data-pdf-block data-pdf-keep-next>
                  {item} <span>({list.length})</span>
                </h3>
                <div className="rp-fix-list">
                  {list.map((b) => (
                    <KartuPerbaikan key={b.no} b={b} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}

      {hijau.length > 0 && (
        <section className="rp-card rp-break-before">
          <div className="rp-sec-head" data-pdf-block data-pdf-break data-pdf-keep-next>
            <div className="rp-card-head">
              <h2>
                <span className="rp-dot" style={{ background: WARNA.Hijau.solid }} /> Sudah Baik (Hijau)
              </h2>
              <span className="rp-count">{hijau.length} butir</span>
            </div>
            <p className="rp-muted">Pertahankan. Butir-butir ini sudah memenuhi standar.</p>
          </div>
          <div className="rp-good-grid">
            {kelompok(hijau, (b) => b.item).map(([item, list]) => (
              <div key={item} className="rp-good-box" data-pdf-block>
                <h4>{item}</h4>
                <ul>
                  {list.map((b) => (
                    <li key={b.no}>
                      <span>{b.no}.</span> {b.subItem}
                      {b.keterangan && <em> — {b.keterangan}</em>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="rp-report-foot">
        Dibuat otomatis dari file <b>{data.fileName}</b> · Rumus: % Hasil = total poin ÷ (2 × jumlah butir terisi). Merah 0–29,9% · Kuning 30–64,9% · Hijau 65–100%.
        <br />
        {NAMA_SEKBER}
      </footer>
    </div>
  );
}
