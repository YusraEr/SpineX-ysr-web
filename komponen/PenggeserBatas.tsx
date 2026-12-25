"use client";

import { useState } from "react";
import { angka, BATAS, BATAS_TINGGI, bulat, data } from "./model";

const BIN = 20;
const KOLOM = Array.from({ length: BIN }, (_, i) =>
  data.rontgen
    .map((r) => r.skor)
    .filter((s) => Math.min(BIN - 1, Math.floor(s * BIN)) === i)
    .sort((a, b) => a - b),
);
const lolos = (batas: number) => data.rontgen.filter((r) => r.skor >= batas).length;

/** Penggeser berjalan per 0,01. Dua batas terkunci dikembalikan ke nilai pastinya. */
const pasti = (n: number) => (n === 0.26 ? BATAS : n === 0.48 ? BATAS_TINGGI : n);

export default function PenggeserBatas() {
  const [batas, setBatas] = useState(BATAS);
  const total = data.rontgen.length;
  const terus = lolos(batas);
  const selisih = terus - lolos(BATAS);

  return (
    <div className="geser">
      <div className="sebaran" aria-hidden="true">
        {KOLOM.map((isi, i) => (
          <div key={i}>
            {isi.map((s, n) => (
              <i key={n} data-terus={s >= batas} />
            ))}
          </div>
        ))}
        <u style={{ left: `${Math.round(batas * 100)}%` }} />
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={Math.round(batas * 100) / 100}
        aria-label="Batas skor"
        aria-valuetext={`Batas ${angka(batas)}, ${terus} diteruskan, ${total - terus} berhenti`}
        onChange={(e) => setBatas(pasti(Number(e.target.value)))}
      />
      <div className="skala" aria-hidden="true">
        <span>0</span>
        <span>1</span>
      </div>
      <div className="pilih-batas">
        <button type="button" className="tombol" aria-pressed={batas === BATAS} onClick={() => setBatas(BATAS)}>
          {angka(BATAS)}, dipakai di situs ini
        </button>
        <button
          type="button"
          className="tombol"
          aria-pressed={batas === BATAS_TINGGI}
          onClick={() => setBatas(BATAS_TINGGI)}
        >
          {angka(BATAS_TINGGI)}, batas pembanding
        </button>
      </div>
      <p className="jawab">
        <b>
          Dengan batas {angka(batas)}, {bulat(terus)} rontgen diteruskan dan {bulat(total - terus)} berhenti.
        </b>{" "}
        {selisih === 0
          ? "Jumlah ini sama dengan pada batas yang dipakai."
          : selisih < 0
            ? `${bulat(-selisih)} rontgen yang sekarang diteruskan akan berhenti di langkah 1.`
            : `${bulat(selisih)} rontgen tambahan akan diteruskan. Lokasinya belum pernah dicari, jadi temuannya tidak diketahui.`}
      </p>
    </div>
  );
}
