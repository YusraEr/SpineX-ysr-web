import Demo from "@/komponen/Demo";
import { angka, BATAS, BATAS_TINGGI, bulat, data, ilustrasi, KELAS, persen } from "@/komponen/model";

/** Data uji VinDr-SpineXR, reports/eval/stage1_test_metrics.csv (level image, model dernet). */
const TRIASE = [
  {
    judul: "Rontgen berkelainan",
    total: 1007,
    baris: [
      { batas: BATAS, terus: 954, henti: 53 },
      { batas: BATAS_TINGGI, terus: 843, henti: 164 },
    ],
    terus: "diteruskan",
    henti: "terlewat",
    salah: "henti",
  },
  {
    judul: "Rontgen normal",
    total: 1070,
    baris: [
      { batas: BATAS, terus: 440, henti: 630 },
      { batas: BATAS_TINGGI, terus: 176, henti: 894 },
    ],
    terus: "ikut diteruskan",
    henti: "berhenti",
    salah: "terus",
  },
] as const;

export default function Halaman() {
  const r = data.rekap;
  return (
    <>
      <a className="lewati" href="#isi">
        Langsung ke demo
      </a>
      <header className="kepala">
        <a className="nama" href="#isi">
          SpineX-YSR
        </a>
        <nav aria-label="Bagian halaman">
          <a href="#isi">Demo</a>
          <a href="#batas">Batas skor</a>
          <a href="#keliru">Kekeliruan</a>
          <a href="#sumber">Sumber</a>
        </nav>
      </header>

      <main id="isi">
        <Demo />

        <section className="pemilihan" aria-labelledby="j-pilih">
          <h2 id="j-pilih">Bagaimana contohnya dipilih?</h2>
          <div>
            {ilustrasi || !r ? (
              <p>
                <b>Saat ini semua contoh adalah ilustrasi buatan.</b> Hasil model yang sebenarnya belum dimasukkan. Nanti
                semua rontgen pada satu bagian dataset LUMOS akan diproses, lalu contohnya diambil secara acak.
              </p>
            ) : (
              <>
                <p>
                  Kami memproses semua rontgen pada satu bagian dataset LUMOS ({r.bagian}), sebanyak {bulat(r.diproses)}{" "}
                  gambar. Hasilnya: {bulat(r.dengan_kotak)} diteruskan dan diberi kotak, {bulat(r.tanpa_kotak)}{" "}
                  diteruskan tanpa kotak, dan {bulat(r.tidak_diteruskan)} tidak diteruskan.
                  {r.gagal > 0 && ` Sebanyak ${bulat(r.gagal)} berkas lain tidak dapat dibaca.`}
                </p>
                <p>
                  Contoh di atas diambil acak dengan komputer, paling banyak dua untuk tiap hasil. Jadi, jumlah contoh
                  tidak menggambarkan seberapa sering tiap hasil muncul.
                </p>
              </>
            )}
            <p>
              LUMOS tidak punya tanda lokasi dari radiolog. Karena itu, kami tidak dapat mengatakan apakah hasil pada
              contoh ini benar atau salah. Angka kekeliruan di bawah berasal dari data lain, yaitu VinDr-SpineXR.
            </p>
          </div>
        </section>

        <section className="batas" id="batas" aria-labelledby="j-batas">
          <h2 id="j-batas">Bagaimana jika batasnya diubah?</h2>
          <p className="buka">
            Batas yang rendah melewatkan lebih sedikit kelainan, tetapi meneruskan lebih banyak rontgen normal. Kedua
            batas ini tetap menghasilkan kekeliruan.
          </p>
          <div className="banding">
            {TRIASE.map((t) => (
              <figure key={t.judul}>
                <figcaption>
                  <b>{t.judul}</b> {bulat(t.total)} gambar
                </figcaption>
                {t.baris.map((b) => (
                  <div className="ukur" key={b.batas}>
                    <span className="label">Batas {angka(b.batas)}</span>
                    <div className="batang" aria-hidden="true">
                      <i data-salah={t.salah === "terus"} style={{ flexGrow: b.terus }} />
                      <i data-salah={t.salah === "henti"} style={{ flexGrow: b.henti }} />
                    </div>
                    <p>
                      <span data-salah={t.salah === "terus"}>
                        <b>{bulat(b.terus)}</b> {t.terus}
                      </span>
                      <span data-salah={t.salah === "henti"}>
                        <b>{bulat(b.henti)}</b> {t.henti}
                      </span>
                    </p>
                  </div>
                ))}
              </figure>
            ))}
          </div>
          <p className="kunci">
            <i aria-hidden="true" /> Bergaris miring berarti keliru. Data uji VinDr-SpineXR, 2.077 gambar dari 1.000
            pemeriksaan.
          </p>
        </section>

        <section className="keliru" id="keliru" aria-labelledby="j-keliru">
          <h2 id="j-keliru">Seberapa sering model keliru?</h2>
          <div className="dua-fakta">
            <p>
              <b>Sekitar separuh kotak model tidak cocok dengan tanda radiolog.</b> Dari 2.595 kotak, 1.335 cocok.
            </p>
            <p>
              <b>Sekitar 6 dari 10 tanda radiolog tidak ditemukan model.</b> Dari 3.638 tanda, 1.335 ditemukan.
            </p>
          </div>
          <p className="kecil">
            Kedua langkah dijalankan dengan batas {angka(BATAS)}. Kotak dihitung cocok bila jenisnya sama dan
            tumpang-tindihnya (IoU) paling sedikit 0,5. Perhitungan memakai keyakinan mulai 0,25, sedangkan demo
            menampilkan kotak mulai 0,30. Data uji VinDr-SpineXR.
          </p>

          <table>
            <caption>Tujuh jenis temuan yang dapat ditandai model</caption>
            <thead>
              <tr>
                <th scope="col">Temuan</th>
                <th scope="col">Artinya</th>
                <th scope="col">Ditemukan model</th>
              </tr>
            </thead>
            <tbody>
              {KELAS.map((k) => (
                <tr key={k.asli}>
                  <th scope="row">
                    {k.nama}
                    <span lang="en">{k.asli}</span>
                  </th>
                  <td>{k.arti}</td>
                  <td>
                    <b>{persen(k.ditemukan, k.tanda)}</b> {bulat(k.ditemukan)} dari {bulat(k.tanda)} tanda
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="kecil">
            Tabel ini menguji langkah 2 pada semua gambar, tanpa penyaringan langkah 1, sehingga jumlahnya 1.338.
          </p>
        </section>

        <section className="batasan" aria-labelledby="j-batasan">
          <h2 id="j-batasan">Apa yang belum bisa disimpulkan?</h2>
          <ul>
            <li>
              <b>Model belum diuji untuk pemakaian klinis.</b> Jangan memakainya untuk menilai rontgen siapa pun.
            </li>
            <li>
              <b>Model belum diuji pada LUMOS.</b> Hasil pada rumah sakit atau alat rontgen lain bisa berbeda.
            </li>
            <li>
              <b>Tanda pembandingnya terbatas.</b> Tiap gambar VinDr-SpineXR ditandai oleh satu radiolog, tanpa pendapat
              kedua.
            </li>
            <li>
              <b>Pencari lokasi kami tidak lebih baik daripada versi standarnya.</b> Rata-rata dari tiga pelatihan, hasilnya
              3,30 poin di bawah YOLO11-L standar pada ukuran mAP@0,5.
            </li>
          </ul>
        </section>
      </main>

      <footer id="sumber">
        <div>
          <h2>Sumber gambar</h2>
          {ilustrasi && <p>Gambar yang tampil sekarang adalah ilustrasi buatan, bukan rontgen dari LUMOS.</p>}
          <p>
            Contoh {ilustrasi ? "akan memakai" : "memakai"}{" "}
            <a href="https://zenodo.org/records/18173664">LUMOS: A Lumbar Multimodal Osteoporosis Screening Dataset</a>{" "}
            karya Shi dkk. (2025), berlisensi <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.id">CC BY-NC 4.0</a>
            . Ukuran dan kontras gambar diubah sebelum diproses. Pembuat LUMOS tidak terlibat dalam skripsi ini.
          </p>
          <p>
            Model dilatih dan diuji dengan{" "}
            <a href="https://physionet.org/content/vindr-spinexr/1.0.0/">VinDr-SpineXR</a>. Gambar dari dataset itu dan
            bobot model tidak dibagikan di sini.
          </p>
        </div>
        <div>
          <h2>Tentang skripsi</h2>
          <p>
            Deteksi dan Lokalisasi Multi-Lesi Tulang Belakang dari Citra Radiografi Polos Berbasis Pendekatan Bertingkat
            DERNet dan YOLO11-L Termodifikasi (judul kerja).
          </p>
          <dl>
            <dt>Penulis</dt>
            <dd>Yusra Erlangga Putra</dd>
            <dt>Pembimbing</dt>
            <dd>Dr. Eng. Supri Bin Hj. Amir, S.Si., M.Eng.</dd>
            <dt>Program studi</dt>
            <dd>Sistem Informasi, Fakultas Matematika dan Ilmu Pengetahuan Alam, Universitas Hasanuddin</dd>
          </dl>
        </div>
      </footer>

      <aside className="pita" aria-label="Peringatan">
        <b>Bukan diagnosis.</b> Ini prototipe riset. Model bisa meluputkan kelainan.
      </aside>
    </>
  );
}
