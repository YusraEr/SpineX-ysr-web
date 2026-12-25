# SpineX-YSR: website demo

Website statis pendamping skripsi. Pengunjung memilih contoh rontgen dan melihat dua langkah model: triase DERNet, lalu deteksi YOLO11-L. Hasilnya dihitung lebih dulu di PC Lab. Tidak ada unggahan atau prediksi langsung.

**Status data: ilustrasi.** `data/contoh.json` berisi gambar dan angka buatan. Workflow publikasi menolak data ini.

## Menjalankan di komputer

```bash
npm install
npm run dev        # http://localhost:3000
npm run periksa    # memeriksa data/contoh.json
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

3. Buka tiap gambar di `ekspor/public/contoh`. Jangan lanjut bila ada nama atau identitas pada gambar.
4. Salin `ekspor/data/contoh.json` ke `data/` dan isi `ekspor/public/contoh/` ke `public/contoh/`. Hapus berkas `ilustrasi-*.svg`. Simpan `catatan-pemilihan.json` di arsip penelitian, bukan di sini.
5. Jalankan `npm run periksa -- --publikasi`.

Jangan mengganti seed atau bagian dataset setelah melihat hasil. Bila memang perlu, tulis alasannya di halaman.

## Publikasi ke GitHub Pages

Di repositori GitHub, buka **Settings > Pages** dan pilih **GitHub Actions** sebagai sumber. Setiap push ke `main` menjalankan `.github/workflows/pages.yml`.

## Yang tidak boleh masuk repositori

Gambar VinDr-SpineXR dan turunannya, bobot model, serta DICOM mentah.

## Asal angka

Angka uji di `app/page.tsx` dan `komponen/model.ts` berasal dari repositori penelitian: `reports/eval/stage1_test_metrics.csv`, `reports/eval/staged_e2e_vs_standalone.csv`, `reports/xai/paired_detection_by_class_s42.csv`, dan `reports/eval/stage2_bootstrap_ci.csv`.
