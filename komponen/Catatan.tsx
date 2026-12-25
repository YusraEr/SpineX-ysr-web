import { bulat, data, ilustrasi } from "./model";

/** Asal data, ditampilkan di atas setiap daftar atau grafik. */
export default function Catatan() {
  const r = data.rekap;
  return (
    <p className="asal">
      {ilustrasi || !r ? (
        <>
          <b>Data ilustrasi.</b> Semua gambar, skor, dan temuan di halaman ini buatan, bukan hasil model.
        </>
      ) : (
        <>
          <b>Data LUMOS, {r.bagian}.</b> Semua {bulat(data.rontgen.length)} rontgen yang diproses ditampilkan
          {r.gagal > 0 && `, kecuali ${bulat(r.gagal)} berkas yang tidak dapat dibaca`}
          {r.dikecualikan > 0 && `, serta ${bulat(r.dikecualikan)} gambar yang ditahan demi privasi`}. LUMOS tidak punya
          tanda lokasi dari radiolog, jadi hasil ini tidak bisa dinilai benar atau salah.
        </>
      )}
    </p>
  );
}
