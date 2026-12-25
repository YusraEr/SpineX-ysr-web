"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { angka, bandingkan, BATAS, BATAS_TINGGI, DASAR, ilustrasi, KELAS, type Kotak, type Rontgen } from "./model";

type Kelompok = { kelas: number; huruf: string; kotak: Kotak[] };

function kelompokkan(kotak: Kotak[]): Kelompok[] {
  const peta = new Map<number, Kotak[]>();
  for (const k of [...kotak].sort((a, b) => b.keyakinan - a.keyakinan)) {
    peta.set(k.kelas, [...(peta.get(k.kelas) ?? []), k]);
  }
  return [...peta].map(([kelas, isi], i) => ({ kelas, huruf: "ABCDEFG"[i], kotak: isi }));
}

function rentang(kotak: Kotak[]) {
  const atas = angka(kotak[0].keyakinan);
  const bawah = angka(kotak[kotak.length - 1].keyakinan);
  return atas === bawah ? atas : `${bawah} sampai ${atas}`;
}

export function ringkas(c: Rontgen, nama: string) {
  const awal = `${nama}, skor ${angka(c.skor)}.`;
  if (c.kotak === null) return `${awal} Tidak diteruskan ke langkah 2.`;
  if (c.kotak.length === 0) return `${awal} Diteruskan, tetapi model tidak menandai lokasi apa pun.`;
  return `${awal} Diteruskan, dan model menandai ${c.kotak.length} lokasi.`;
}

type Props = { c: Rontgen; nama: string; gerak?: boolean; tampilKotak?: boolean; zoom?: number };

/** Gambar dan dua langkah model untuk satu rontgen. Beri key={c.id} supaya pilihan temuan ikut diatur ulang. */
export default function Hasil({ c, nama, gerak = false, tampilKotak = true, zoom = 1 }: Props) {
  const [pilihan, setPilihan] = useState<number | null>(null);
  const [gagal, setGagal] = useState(false);
  const gulung = useRef<HTMLDivElement>(null);
  const zoomLama = useRef(zoom);

  // Titik tengah gambar tetap di tengah saat diperbesar.
  useLayoutEffect(() => {
    const g = gulung.current;
    const f = zoom / zoomLama.current;
    zoomLama.current = zoom;
    if (!g || f === 1) return;
    g.scrollTo((g.scrollLeft + g.clientWidth / 2) * f - g.clientWidth / 2, (g.scrollTop + g.clientHeight / 2) * f - g.clientHeight / 2);
  }, [zoom]);

  const kelompok = kelompokkan(c.kotak ?? []);
  const diteruskan = c.kotak !== null;
  const awal = bandingkan(c.skor, BATAS);
  const tinggi = bandingkan(c.skor, BATAS_TINGGI);
  const pilihTemuan = (kelas: number) => setPilihan((p) => (p === kelas ? null : kelas));

  return (
    <div className={gerak ? "hasil gerak" : "hasil"}>
      <figure className="pelat" style={{ "--rasio": c.lebar / c.tinggi } as React.CSSProperties}>
        <div className="film">
          {gagal ? (
            <p className="gagal">
              Gambar gagal dimuat. Periksa koneksi internet, lalu muat ulang halaman ini. Skor dan daftar temuannya tetap
              dapat dibaca.
            </p>
          ) : (
            <div
              className="gulung"
              ref={gulung}
              data-zoom={zoom > 1}
              {...(zoom > 1 && { tabIndex: 0, role: "region", "aria-label": "Gambar yang diperbesar, dapat digeser" })}
            >
              <div className="kanvas" style={{ width: `${zoom * 100}%` }}>
                <img
                  src={`${DASAR}/contoh/${c.gambar}`}
                  alt={`${ilustrasi ? "Ilustrasi" : "Rontgen"} tulang belakang. ${ringkas(c, nama)}`}
                  width={c.lebar}
                  height={c.tinggi}
                  onError={() => setGagal(true)}
                />
                {tampilKotak &&
                  kelompok.map((g) =>
                    g.kotak.map((k, i) => (
                      <span
                        key={`${g.kelas}-${i}`}
                        aria-hidden="true"
                        className="kotak"
                        data-pilih={pilihan === null ? undefined : pilihan === g.kelas ? "ya" : "tidak"}
                        onClick={() => pilihTemuan(g.kelas)}
                        style={{
                          left: `${k.x * 100}%`,
                          top: `${k.y * 100}%`,
                          width: `${k.w * 100}%`,
                          height: `${k.h * 100}%`,
                        }}
                      >
                        <b>{g.huruf}</b>
                      </span>
                    )),
                  )}
              </div>
            </div>
          )}
        </div>
        <figcaption>
          {ilustrasi
            ? "Ilustrasi buatan. Gambar dan angkanya bukan hasil model."
            : "Rontgen dari LUMOS, CC BY-NC 4.0. Hasil model ini belum dinilai radiolog."}
        </figcaption>
      </figure>

      <section className="langkah satu" aria-labelledby="l1">
        <h2 id="l1">
          <span className="nomor">1</span>Adakah tanda kelainan?
        </h2>
        <div className="nilai">
          <strong>{angka(c.skor)}</strong>
          <p>
            {diteruskan ? (
              <>
                {awal.skor} melewati batas {awal.batas}, jadi rontgen <b>diteruskan</b> ke langkah 2.
              </>
            ) : (
              <>
                {awal.skor} di bawah batas {awal.batas}, jadi rontgen <b>tidak diteruskan</b>. Bukan berarti sehat.
              </>
            )}
          </p>
        </div>
        <div className="bilah" aria-hidden="true">
          <i style={{ width: `${c.skor * 100}%` }} />
          <u style={{ left: `${BATAS * 100}%` }} />
        </div>
        <div className="skala" aria-hidden="true">
          <span>0</span>
          <span style={{ left: `${BATAS * 100}%` }}>batas {angka(BATAS)}</span>
          <span>1</span>
        </div>
        <p className="catatan">
          Makin tinggi skornya, makin mirip rontgen itu dengan contoh berkelainan yang dipelajari model. Skor ini
          bukan peluang seseorang sakit.
          {diteruskan &&
            (c.skor >= BATAS_TINGGI
              ? ` Dengan batas ${tinggi.batas}, rontgen ini tetap diteruskan.`
              : ` Dengan batas ${tinggi.batas}, rontgen ini akan berhenti di sini.`)}
        </p>
      </section>

      <section className="langkah dua" data-jalan={diteruskan} aria-labelledby="l2">
        <h2 id="l2">
          <span className="nomor">2</span>Di mana dan jenis apa?
        </h2>
        {c.kotak === null && (
          <div className="kosong">
            <b>Tidak dijalankan</b>
            <p>Rontgen berhenti di langkah 1, jadi model tidak mencari lokasi. Bukan berarti sehat.</p>
          </div>
        )}
        {c.kotak?.length === 0 && (
          <div className="kosong">
            <b>Tidak ada kotak</b>
            <p>Model tidak menandai lokasi apa pun, walaupun skornya melewati batas. Bukan berarti sehat.</p>
          </div>
        )}
        {kelompok.length > 0 && (
          <ul data-padat={kelompok.length > 2}>
            {kelompok.map((g) => (
              <li key={g.kelas}>
                <button type="button" aria-pressed={pilihan === g.kelas} onClick={() => pilihTemuan(g.kelas)}>
                  <span className="huruf">{g.huruf}</span>
                  <span>
                    <b>{KELAS[g.kelas].nama}</b>
                    <span className="arti">{KELAS[g.kelas].arti}</span>
                    <em>
                      {g.kotak.length} kotak, keyakinan {rentang(g.kotak)}
                    </em>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
