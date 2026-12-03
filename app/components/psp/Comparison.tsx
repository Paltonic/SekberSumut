import type { HasilIdentifikasi } from "@/lib/psp/types";
import { WARNA, persenID } from "@/lib/psp/scoring";
import { StackedBar } from "./Charts";

/** Tabel perbandingan antar PMV/C bila lebih dari satu file diunggah. */
export default function Comparison({ list, onPilih }: { list: HasilIdentifikasi[]; onPilih?: (i: number) => void }) {
  const urut = list.map((d, i) => ({ d, i })).sort((a, b) => b.d.persen - a.d.persen);
  const rata = list.reduce((a, d) => a + d.persen, 0) / list.length;
  return (
    <section className="card">
      <div className="card-head">
        <h2>Perbandingan {list.length} PMV/C</h2>
        <span className="count">Rata-rata {persenID(rata, 1)}</span>
      </div>
      <table className="cmp">
        <thead>
          <tr>
            <th>#</th>
            <th>PMV/C</th>
            <th>Kab/Kota</th>
            <th className="w-bar">Komposisi</th>
            <th>H / K / M</th>
            <th>Skor</th>
          </tr>
        </thead>
        <tbody>
          {urut.map(({ d, i }, rank) => (
            <tr key={i} onClick={() => onPilih?.(i)} className={onPilih ? "click" : ""}>
              <td>{rank + 1}</td>
              <td>
                <b>{d.namaPMV}</b>
                {d.tanggal && <small>{d.tanggal}</small>}
              </td>
              <td>{d.kabKota || "-"}</td>
              <td className="w-bar">
                <StackedBar jumlah={d.jumlah} height={16} />
              </td>
              <td className="nowrap">
                {d.jumlah.Hijau} / {d.jumlah.Kuning} / {d.jumlah.Merah}
              </td>
              <td>
                <span className="pill" style={{ background: WARNA[d.status].soft, color: WARNA[d.status].text, borderColor: WARNA[d.status].solid }}>
                  {persenID(d.persen, 1)} · {d.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
