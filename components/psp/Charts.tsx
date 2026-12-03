import { AMBANG, WARNA, persenID } from "@/lib/psp/scoring";
import type { Kategori } from "@/lib/psp/types";

const URUTAN: Kategori[] = ["Hijau", "Kuning", "Merah", "Kosong"];

/** Cincin skor (donut) dengan persentase di tengah. */
export function ScoreRing({ persen, status, size = 200 }: { persen: number; status: "Hijau" | "Kuning" | "Merah"; size?: number }) {
  const r = 80;
  const keliling = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={`Skor ${persenID(persen)}`}>
      <circle cx="100" cy="100" r={r} fill="none" stroke="#e5e7eb" strokeWidth="18" />
      <circle
        cx="100"
        cy="100"
        r={r}
        fill="none"
        stroke={WARNA[status].solid}
        strokeWidth="18"
        strokeLinecap="round"
        strokeDasharray={`${keliling * persen} ${keliling}`}
        transform="rotate(-90 100 100)"
      />
      <text x="100" y="98" textAnchor="middle" fontSize="34" fontWeight="800" fill="#0f172a">
        {persenID(persen, 1)}
      </text>
      <text x="100" y="124" textAnchor="middle" fontSize="13" fill="#64748b">
        skor PSP
      </text>
    </svg>
  );
}

/** Skala ambang Merah / Kuning / Hijau dengan penanda posisi skor. */
export function ThresholdScale({ persen }: { persen: number }) {
  const seg = [
    { k: "Merah" as const, from: 0, to: AMBANG.kuning, label: "0–29,9%" },
    { k: "Kuning" as const, from: AMBANG.kuning, to: AMBANG.hijau, label: "30–64,9%" },
    { k: "Hijau" as const, from: AMBANG.hijau, to: 1, label: "65–100%" },
  ];
  return (
    <div className="rp-scale">
      <div className="rp-scale-bar">
        {seg.map((s) => (
          <div key={s.k} style={{ width: `${(s.to - s.from) * 100}%`, background: WARNA[s.k].solid }} />
        ))}
        <div className="rp-scale-marker" style={{ left: `${Math.min(Math.max(persen, 0), 1) * 100}%` }}>
          <span>▼</span>
        </div>
      </div>
      <div className="rp-scale-labels">
        {seg.map((s) => (
          <div key={s.k} style={{ width: `${(s.to - s.from) * 100}%` }}>
            <b style={{ color: WARNA[s.k].text }}>{s.k}</b> {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Batang bertumpuk 100% berdasarkan jumlah per kategori. */
export function StackedBar({ jumlah, height = 14, showLabels = false }: { jumlah: Record<Kategori, number>; height?: number; showLabels?: boolean }) {
  const total = URUTAN.reduce((a, k) => a + jumlah[k], 0) || 1;
  return (
    <div className="rp-stack" style={{ height }}>
      {URUTAN.filter((k) => jumlah[k] > 0).map((k) => (
        <div
          key={k}
          title={`${k}: ${jumlah[k]}`}
          style={{ width: `${(jumlah[k] / total) * 100}%`, background: WARNA[k].solid, color: k === "Kuning" ? "#422006" : "#fff" }}
        >
          {showLabels && jumlah[k] / total > 0.06 ? jumlah[k] : ""}
        </div>
      ))}
    </div>
  );
}

export function Legend({ tampilkanKosong }: { tampilkanKosong: boolean }) {
  return (
    <div className="rp-legend">
      {URUTAN.filter((k) => k !== "Kosong" || tampilkanKosong).map((k) => (
        <span key={k}>
          <i style={{ background: WARNA[k].solid }} /> {k} · {WARNA[k].label}
        </span>
      ))}
    </div>
  );
}
