"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Hasil from "./Hasil";
import { data, KEADAAN, keadaan, nomor } from "./model";

const ZOOM = [1, 1.5, 2, 3];

export default function Detail({ id }: { id: string }) {
  const i = data.rontgen.findIndex((r) => r.id === id);
  const c = data.rontgen[i];
  const sebelum = data.rontgen[i - 1];
  const sesudah = data.rontgen[i + 1];
  const [zoom, setZoom] = useState(0);
  const [tampilKotak, setTampilKotak] = useState(true);
  const [saringan, setSaringan] = useState("");
  useEffect(() => setSaringan(sessionStorage.getItem("katalog") ?? ""), []);

  return (
    <div className="poster detail">
      <div className="ajakan">
        <h1>Rontgen {nomor(c.id)}</h1>
        <p>
          <b>{KEADAAN[keadaan(c)].nama}.</b> {KEADAAN[keadaan(c)].arti}
        </p>
        <nav className="pindah" aria-label="Pindah rontgen">
          <Link href={`/katalog/${saringan && `?${saringan}`}`}>Kembali ke katalog</Link>
          {sebelum && <Link href={`/katalog/${sebelum.id}/`}>Sebelumnya: {nomor(sebelum.id)}</Link>}
          {sesudah && <Link href={`/katalog/${sesudah.id}/`}>Berikutnya: {nomor(sesudah.id)}</Link>}
        </nav>
      </div>

      <div className="contoh alat" role="group" aria-label="Alat gambar">
        <button type="button" className="tombol" disabled={zoom === 0} onClick={() => setZoom(zoom - 1)}>
          Perkecil
        </button>
        <output aria-label="Pembesaran">{ZOOM[zoom] * 100}%</output>
        <button type="button" className="tombol" disabled={zoom === ZOOM.length - 1} onClick={() => setZoom(zoom + 1)}>
          Perbesar
        </button>
        {Boolean(c.kotak?.length) && (
          <label className="centang">
            <input type="checkbox" checked={tampilKotak} onChange={(e) => setTampilKotak(e.target.checked)} />
            Tampilkan kotak
          </label>
        )}
        <button type="button" className="tombol" onClick={() => window.print()}>
          Cetak laporan
        </button>
      </div>

      <Hasil key={c.id} c={c} nama={`Rontgen ${nomor(c.id)}`} tampilKotak={tampilKotak} zoom={ZOOM[zoom]} />
    </div>
  );
}
