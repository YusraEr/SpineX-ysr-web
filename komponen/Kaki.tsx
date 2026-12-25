import { ilustrasi } from "./model";

export default function Kaki() {
  return (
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
  );
}
