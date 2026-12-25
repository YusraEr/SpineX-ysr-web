import type { Metadata } from "next";
import Link from "next/link";
import Catatan from "@/komponen/Catatan";
import PenggeserBatas from "@/komponen/PenggeserBatas";
import SemuaLolos from "@/komponen/SemuaLolos";
import { BATAS, angka, bulat, data, KEADAAN, keadaan, KELAS, persen, URUTAN_KEADAAN } from "@/komponen/model";

export const metadata: Metadata = {
  title: "Rekap keluaran model | SpineX-YSR",
  description: "Ringkasan status, temuan, dan sebaran skor di katalog. Prototipe riset, bukan diagnosis.",
};

const total = data.rontgen.length;
const status = URUTAN_KEADAAN.map((k) => ({ k, n: data.rontgen.filter((r) => keadaan(r) === k).length }));
const jenis = KELAS.map((k, i) => ({
  i,
  nama: k.nama,
  rontgen: data.rontgen.filter((r) => r.kotak?.some((x) => x.kelas === i)).length,
  kotak: data.rontgen.reduce((n, r) => n + (r.kotak?.filter((x) => x.kelas === i).length ?? 0), 0),
})).sort((a, b) => b.rontgen - a.rontgen || a.i - b.i);

export default function HalamanRekap() {
  return (
    <main id="isi" className="kerja">
      <div className="judul">
        <h1>Rekap keluaran model</h1>
        <Catatan />
      </div>

      <section className="blok" aria-labelledby="j-status">
        <h2 id="j-status">Sampai mana {bulat(total)} rontgen ini diproses?</h2>
        <div className="tumpuk" aria-hidden="true">
          {status.map((s) => s.n > 0 && <i key={s.k} data-keadaan={s.k} style={{ flexGrow: s.n }} />)}
        </div>
        <ul className="rinci">
          {status.map((s) => (
            <li key={s.k}>
              <i data-keadaan={s.k} aria-hidden="true" />
              <Link href={`/katalog/?status=${s.k}`}>{KEADAAN[s.k].nama}</Link>
              <b>
                {bulat(s.n)} rontgen ({persen(s.n, total)})
              </b>
              <span>{KEADAAN[s.k].arti}</span>
            </li>
          ))}
        </ul>
        <SemuaLolos />
      </section>

      <section className="blok" aria-labelledby="j-jenis">
        <h2 id="j-jenis">Temuan apa yang paling sering ditandai?</h2>
        <p>
          Angka ini menghitung tanda dari model, bukan jumlah orang yang sakit. Satu rontgen bisa punya beberapa temuan.
        </p>
        <ul className="palang-jenis">
          {jenis.map((j) => (
            <li key={j.i}>
              <Link href={`/katalog/?temuan=${j.i}`}>{j.nama}</Link>
              <span className="lajur" aria-hidden="true">
                <i style={{ width: `${(100 * j.rontgen) / total}%` }} />
              </span>
              <span>{j.rontgen ? `${bulat(j.rontgen)} rontgen, ${bulat(j.kotak)} kotak` : "Tidak ditandai"}</span>
            </li>
          ))}
        </ul>
        <p className="kecil">Panjang jalur sama dengan seluruh {bulat(total)} rontgen.</p>
      </section>

      <section className="blok" aria-labelledby="j-geser">
        <h2 id="j-geser">Bagaimana jika batas skornya digeser?</h2>
        <p>
          Tiap balok adalah satu rontgen, disusun menurut skornya. Hijau tua berarti diteruskan, hijau muda berarti
          berhenti.
        </p>
        <PenggeserBatas />
        <p className="kecil">
          Percobaan ini tidak menunjukkan batas mana yang lebih tepat, karena tidak ada kunci jawaban untuk rontgen di
          katalog. Katalog tetap memakai batas {angka(BATAS)}. Jumlah kekeliruan pada dua batas yang sudah diuji ada di{" "}
          <Link href="/#batas">hasil uji VinDr-SpineXR</Link>.
        </p>
      </section>
    </main>
  );
}
