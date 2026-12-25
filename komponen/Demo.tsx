"use client";

import Link from "next/link";
import { useState } from "react";
import Hasil, { ringkas } from "./Hasil";
import { bulat, data, DASAR } from "./model";

const CONTOH = data.contoh.map((id) => data.rontgen.find((r) => r.id === id)!);

export default function Demo() {
  const [indeks, setIndeks] = useState(0);
  const [berganti, setBerganti] = useState(false);
  const c = CONTOH[indeks];
  const nama = `Contoh ${indeks + 1}`;

  return (
    <div className="poster">
      <div className="ajakan">
        <h1>Apa yang dilihat model pada rontgen ini?</h1>
        <p>Model menjawab dua pertanyaan berurutan. Pilih contoh, lalu ikuti langkahnya.</p>
      </div>

      <fieldset className="contoh">
        <legend>Pilih contoh</legend>
        <Link className="semua" href="/katalog/">
          Cari di semua {bulat(data.rontgen.length)} rontgen
        </Link>
        <div className="deret">
          {CONTOH.map((x, i) => (
            <label key={x.id}>
              <input
                type="radio"
                name="contoh"
                checked={i === indeks}
                onChange={() => {
                  setBerganti(true);
                  setIndeks(i);
                }}
              />
              <img src={`${DASAR}/contoh/${x.kecil}`} alt="" width={x.lebar} height={x.tinggi} />
              <span>Contoh {i + 1}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Hasil key={c.id} c={c} nama={nama} gerak={berganti} />
      <p className="sr" role="status">
        {ringkas(c, nama)}
      </p>
    </div>
  );
}
