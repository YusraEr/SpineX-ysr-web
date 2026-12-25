# SpineX-YSR: website demo

Website statis pendamping skripsi. Hasil model dihitung lebih dulu di PC Lab. Tidak ada unggahan, login, atau prediksi langsung.

| Halaman | Isi |
|---|---|
| `/` | Demo dua langkah model (triase DERNet, lalu deteksi YOLO11-L) dan angka kekeliruan dari data uji |
| `/katalog/` | Semua rontgen: cari, saring, urutkan, tabel atau gambar, unduh CSV |
| `/katalog/r001/` | Detail satu rontgen: zoom, tampilkan kotak, cetak laporan |
| `/rekap/` | Jumlah tiap status dan temuan, serta percobaan menggeser batas skor |

**Status data: LUMOS.** `data/katalog.json` berisi hasil model untuk 66 rontgen dari pasien 771 sampai 803. Workflow publikasi menolak data ilustrasi.

## Menjalankan di komputer

```bash
npm install
npm run dev        # http://localhost:3000
npm run periksa    # memeriksa data/katalog.json
npm run build      # hasil statis di out/
```

## Memasukkan hasil model yang sebenarnya

Bagian LUMOS ditetapkan sebelum hasilnya dilihat, supaya contoh tidak dipilih karena bagus: **pasien 771 sampai 803**.

1. Di PC Lab, unduh `lumos_x_771_780_dcm.zip`, `lumos_x_781_790_dcm.zip`, dan `lumos_x_791_803_dcm.zip` (sekitar 475 MB) dari [Zenodo](https://zenodo.org/records/18173664). Ekstrak ke satu folder.
2. Salin `tools/ekspor_lumos.py` ke PC Lab. Dari root repositori penelitian, jalankan:

   ```powershell
   $env:PYTHONPATH = "."
   .\.venv-spine\Scripts\python.exe C:\path\ekspor_lumos.py --lumos C:\path\lumos --bagian "pasien 771 sampai 803" --keluar C:\path\ekspor
   ```

3. Buka `ekspor/periksa-identitas.html` dan periksa **semua** gambar, karena semuanya akan terbit. Bila ada nama, nomor, atau tanggal pada gambar, ulangi ekspor ke folder baru dengan `--tahan NAMA_BERKAS.Dcm`. Jumlah gambar yang ditahan ditampilkan di website.
4. Kosongkan `public/contoh/`, lalu salin isi `ekspor/public/contoh/` ke sana dan `ekspor/data/katalog.json` ke `data/`. Simpan `catatan-pemilihan.json` dan `periksa-identitas.html` di arsip penelitian, bukan di sini.
5. Jalankan `npm run periksa -- --publikasi`.

Jangan mengganti seed atau bagian dataset setelah melihat hasil. Bila memang perlu, tulis alasannya di halaman.

## Publikasi ke GitHub Pages

Di repositori GitHub, buka **Settings > Pages** dan pilih **GitHub Actions** sebagai sumber. Setiap push ke `main` menjalankan `.github/workflows/pages.yml`.

## Yang tidak boleh masuk repositori

Gambar VinDr-SpineXR dan turunannya, bobot model, serta DICOM mentah.

## Asal angka

Angka uji di `app/page.tsx` dan `komponen/model.ts` berasal dari repositori penelitian: `reports/eval/stage1_test_metrics.csv`, `reports/eval/staged_e2e_vs_standalone.csv`, `reports/xai/paired_detection_by_class_s42.csv`, dan `reports/eval/stage2_bootstrap_ci.csv`.
