import { angka, BATAS, BATAS_TINGGI, data, ilustrasi } from "./model";

const terendah = Math.min(...data.rontgen.map((r) => r.skor));

/** Hanya tampil bila langkah 1 tidak menghentikan satu rontgen pun, supaya angka 0 tidak disalahartikan. */
export default function SemuaLolos() {
  if (ilustrasi || terendah < BATAS) return null;
  return (
    <p>
      <b>Tidak ada rontgen yang berhenti di langkah 1.</b> Skor terendahnya {angka(terendah)}, di atas batas{" "}
      {angka(BATAS)}
      {terendah >= BATAS_TINGGI && ` maupun batas pembanding ${angka(BATAS_TINGGI)}`}. Kami belum tahu sebabnya. Mungkin
      banyak rontgen ini memang berkelainan, atau model memberi skor terlalu tinggi pada rontgen yang berbeda dari data
      latihnya. Tanpa penilaian radiolog, kedua kemungkinan itu tidak bisa dibedakan. Jadi, jangan membaca angka ini
      sebagai bukti bahwa semua rontgen berkelainan.
    </p>
  );
}
