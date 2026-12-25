"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  angka, BATAS, bulat, data, DASAR, ilustrasi, KEADAAN, keadaan, KELAS, nomor, temuan, URUTAN_KEADAAN,
  type Keadaan, type Rontgen,
} from "./model";

const URUT = {
  nomor: { nama: "Nomor", banding: (a: Rontgen, b: Rontgen) => a.id.localeCompare(b.id) },
  tinggi: { nama: "Skor tertinggi", banding: (a: Rontgen, b: Rontgen) => b.skor - a.skor },
  rendah: { nama: "Skor terendah", banding: (a: Rontgen, b: Rontgen) => a.skor - b.skor },
  kotak: {
    nama: "Kotak terbanyak",
    banding: (a: Rontgen, b: Rontgen) => (b.kotak?.length ?? 0) - (a.kotak?.length ?? 0),
  },
} as const;
type Urut = keyof typeof URUT;

const AWAL = { cari: "", status: "", temuan: "", urut: "nomor", tampil: "tabel" };
type Saring = typeof AWAL;

/** Hanya menerima nilai yang dikenal, karena alamat halaman bisa diketik siapa saja. */
function dariAlamat(teks: string): Saring {
  const q = new URLSearchParams(teks);
  const ambil = (kunci: keyof Saring, boleh: string[]) => {
    const v = q.get(kunci) ?? "";
    return boleh.includes(v) ? v : AWAL[kunci];
  };
  return {
    cari: (q.get("cari") ?? "").slice(0, 60),
    status: ambil("status", URUTAN_KEADAAN),
    temuan: ambil("temuan", KELAS.map((_, i) => String(i))),
    urut: ambil("urut", Object.keys(URUT)),
    tampil: ambil("tampil", ["tabel", "gambar"]),
  };
}

const kataKunci = (r: Rontgen) =>
  [nomor(r.id), r.id, KEADAAN[keadaan(r)].nama, ...temuan(r).flatMap((t) => [KELAS[t.kelas].nama, KELAS[t.kelas].asli])]
    .join(" ")
    .toLowerCase();

const daftarTemuan = (r: Rontgen) =>
  temuan(r)
    .map((t) => `${KELAS[t.kelas].nama} (${t.n})`)
    .join(", ");

/** Titik koma dan koma desimal mengikuti Excel berbahasa Indonesia. */
function unduhCsv(baris: Rontgen[]) {
  const isi = [
    ["nomor", "skor", "batas", "status", "jumlah_kotak", "temuan_model", "sumber", "keterangan"],
    ...baris.map((r) => [
      nomor(r.id),
      String(r.skor).replace(".", ","),
      String(BATAS).replace(".", ","),
      KEADAAN[keadaan(r)].nama,
      r.kotak === null ? "tidak dijalankan" : String(r.kotak.length),
      daftarTemuan(r),
      ilustrasi ? "ilustrasi buatan, bukan hasil model" : "LUMOS (CC BY-NC 4.0)",
      "Keluaran prototipe riset, bukan diagnosis",
    ]),
  ];
  const teks = isi.map((b) => b.map((x) => `"${x.replaceAll('"', '""')}"`).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", teks], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `spinex-ysr-katalog${ilustrasi ? "-ilustrasi" : ""}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Katalog() {
  const [s, setS] = useState<Saring>(AWAL);
  const [siap, setSiap] = useState(false);

  // Filter disimpan di alamat supaya bisa dibagikan dan pulih saat tombol kembali ditekan.
  useEffect(() => {
    setS(dariAlamat(window.location.search));
    setSiap(true);
  }, []);
  useEffect(() => {
    if (!siap) return;
    const q = new URLSearchParams(Object.entries(s).filter(([k, v]) => v !== AWAL[k as keyof Saring])).toString();
    window.history.replaceState(null, "", `${window.location.pathname}${q && `?${q}`}`);
    sessionStorage.setItem("katalog", q);
  }, [s, siap]);

  const ubah = (x: Partial<Saring>) => setS((lama) => ({ ...lama, ...x }));
  const kata = s.cari.toLowerCase().split(/\s+/).filter(Boolean);
  const hasil = data.rontgen
    .filter(
      (r) =>
        (!s.status || keadaan(r) === s.status) &&
        (!s.temuan || r.kotak?.some((k) => k.kelas === Number(s.temuan))) &&
        kata.every((k) => kataKunci(r).includes(k)),
    )
    .sort((a, b) => URUT[s.urut as Urut].banding(a, b) || a.id.localeCompare(b.id));
  const tersaring = Boolean(s.cari || s.status || s.temuan);
  const hapus = () => ubah({ cari: "", status: "", temuan: "" });

  return (
    <>
      <form className="saring" role="search" aria-label="Saring katalog" onSubmit={(e) => e.preventDefault()}>
        <label className="lebar">
          Cari
          <input
            type="search"
            value={s.cari}
            maxLength={60}
            placeholder="Nomor atau jenis temuan"
            onChange={(e) => ubah({ cari: e.target.value })}
          />
        </label>
        <label>
          Status
          <select value={s.status} onChange={(e) => ubah({ status: e.target.value })}>
            <option value="">Semua status</option>
            {URUTAN_KEADAAN.map((k) => (
              <option key={k} value={k}>
                {KEADAAN[k].nama} ({data.rontgen.filter((r) => keadaan(r) === k).length})
              </option>
            ))}
          </select>
        </label>
        <label>
          Temuan model
          <select value={s.temuan} onChange={(e) => ubah({ temuan: e.target.value })}>
            <option value="">Semua temuan</option>
            {KELAS.map((k, i) => (
              <option key={k.asli} value={i}>
                {k.nama} ({data.rontgen.filter((r) => r.kotak?.some((x) => x.kelas === i)).length})
              </option>
            ))}
          </select>
        </label>
        <label>
          Urutkan
          <select value={s.urut} onChange={(e) => ubah({ urut: e.target.value })}>
            {Object.entries(URUT).map(([k, u]) => (
              <option key={k} value={k}>
                {u.nama}
              </option>
            ))}
          </select>
        </label>
      </form>

      <div className="palang">
        <p role="status">
          <b>{bulat(hasil.length)}</b> dari {bulat(data.rontgen.length)} rontgen
        </p>
        {tersaring && (
          <button type="button" className="tautan" onClick={hapus}>
            Hapus filter
          </button>
        )}
        <fieldset className="saklar">
          <legend className="sr">Tampilan</legend>
          {(["tabel", "gambar"] as const).map((t) => (
            <label key={t}>
              <input type="radio" name="tampil" checked={s.tampil === t} onChange={() => ubah({ tampil: t })} />
              <span>{t === "tabel" ? "Tabel" : "Gambar"}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" className="tombol" disabled={!hasil.length} onClick={() => unduhCsv(hasil)}>
          Unduh CSV
        </button>
      </div>

      {hasil.length === 0 ? (
        <div className="nihil">
          <h2>Tidak ada rontgen yang cocok</h2>
          <p>
            Coba kata lain atau hapus filter. Temuan yang tidak muncul berarti model tidak menandainya, bukan berarti
            tidak ada pada rontgen.
          </p>
          <button type="button" className="tombol" onClick={hapus}>
            Hapus filter
          </button>
        </div>
      ) : s.tampil === "tabel" ? (
        <table className="data">
          <caption className="sr">Daftar rontgen dan keluaran model</caption>
          <thead>
            <tr>
              <th scope="col">Rontgen</th>
              <th scope="col">Skor langkah 1</th>
              <th scope="col">Status</th>
              <th scope="col">Temuan model (jumlah kotak)</th>
            </tr>
          </thead>
          <tbody>
            {hasil.map((r) => (
              <tr key={r.id}>
                <th scope="row">
                  <img src={`${DASAR}/contoh/${r.kecil}`} alt="" width={r.lebar} height={r.tinggi} loading="lazy" />
                  <Link href={`/katalog/${r.id}/`}>{nomor(r.id)}</Link>
                </th>
                <td>
                  <span className="skor">{angka(r.skor)}</span>
                  <span className="mini" aria-hidden="true">
                    <i style={{ width: `${r.skor * 100}%` }} />
                    <u style={{ left: `${BATAS * 100}%` }} />
                  </span>
                </td>
                <td>
                  <Status k={keadaan(r)} />
                </td>
                <td>{daftarTemuan(r) || (r.kotak ? "Tidak ada kotak" : "Lokasi tidak dicari")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="galeri">
          {hasil.map((r) => (
            <li key={r.id}>
              <img src={`${DASAR}/contoh/${r.kecil}`} alt="" width={r.lebar} height={r.tinggi} loading="lazy" />
              <Link href={`/katalog/${r.id}/`}>{nomor(r.id)}</Link>
              <span>Skor {angka(r.skor)}</span>
              <Status k={keadaan(r)} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Status({ k }: { k: Keadaan }) {
  return (
    <span className="status">
      <i data-keadaan={k} aria-hidden="true" />
      {KEADAAN[k].nama}
    </span>
  );
}
