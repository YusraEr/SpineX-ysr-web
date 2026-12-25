# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js / React, diekspor sebagai situs statis untuk GitHub Pages (pilihan pengguna). TypeScript dipilih saat pembangunan karena data hasil model punya bentuk yang ketat.

## Users

**Utama: masyarakat umum** tanpa latar belakang radiologi atau machine learning. Mereka ingin melihat apa yang dilakukan model pada sebuah rontgen tulang belakang dan memahami arti hasilnya, termasuk batasnya.

**Sekunder (disimpulkan, belum dikonfirmasi):** dosen pembimbing dan penguji, karena website ini mendampingi skripsi.

## Product Purpose

Website pendamping skripsi dengan judul kerja "Deteksi dan Lokalisasi Multi-Lesi Tulang Belakang dari Citra Radiografi Polos Berbasis Pendekatan Bertingkat DERNet dan YOLO11-L Termodifikasi" (judul resmi belum final). Nama proyek risetnya SpineX-YSR.

Pengunjung memilih contoh rontgen, melihat hasil triase dan kotak temuan, menelusuri semua rontgen lewat katalog dan rekap, lalu membaca penjelasan cara kerja model. Berhasil berarti orang awam bisa menjelaskan kembali dua tugas model (apakah ada temuan, di mana dan jenis apa) dan paham bahwa hasilnya bukan diagnosis.

## Positioning

Demo memperlihatkan dua tahap secara terpisah: DERNet memberi satu skor untuk seluruh citra, dan hanya citra yang mencapai ambang yang diteruskan ke YOLO11-L. Karena itu pengunjung juga bisa melihat akibat pilihan ambang: berapa citra abnormal yang luput dan berapa citra normal yang ikut diteruskan.

## Operating Context

- Sumber riset: `../Skripsi 2` (kode, laporan, naskah). Website ini proyek terpisah.
- Tahap 0–8 selesai. `scripts/predict_pipeline.py` menerima DICOM atau PNG dan menghasilkan JSON serta PNG beranotasi.
- Bobot model ada di PC Lab. Di Mac, `runs/` kosong per 25 Desember 2026, jadi hasil demo dihitung di PC Lab lalu berkas hasilnya disalin ke website.

## Capabilities and Constraints

**Dikonfirmasi pengguna (25 Desember 2026)**
- Publikasi lewat GitHub Pages: situs statis dan terbuka untuk umum.
- Hasil siap pakai: keluaran asli pipeline yang dihitung lebih dulu di PC Lab. Tidak ada prediksi langsung dan tidak ada unggahan citra.
- Contoh memakai LUMOS (Zenodo 18173664), rontgen lumbar berlisensi CC BY-NC 4.0. Wajib mencantumkan atribusi dan hanya untuk tujuan nonkomersial.

- Situs dikembangkan menjadi sistem informasi berbentuk katalog interaktif: katalog dengan pencarian dan filter, halaman detail, rekap, penggeser batas skor, unduh CSV, dan cetak laporan. Tanpa login dan tanpa database.
- Contoh dipilih dengan cara paling jujur: semua rontgen pasien 771 sampai 803 diproses, jumlah tiap keadaan ditampilkan, lalu diambil acak ber-seed paling banyak dua per keadaan.
- Nama penulis, pembimbing, dan universitas boleh ditampilkan. NIM dan NIP tidak.

**Alur model**
1. Prapemrosesan: penyamaan polaritas, klip persentil 0,5–99,5, sisi terpanjang maksimum 1.280 piksel, CLAHE.
2. Triase DERNet: ensemble DenseNet-121 (0,42), EfficientNetV2-S (0,32), ResNet-50 (0,26), lima fold, masukan 384×384.
3. Deteksi YOLO11-L Run 5b seed 42 (konfigurasi akhir yang dikunci sebelum uji), masukan 640×640, tujuh kelas. Kotak ditampilkan mulai keyakinan 0,30.

**Tujuh kelas:** Disc space narrowing, Foraminal stenosis, Osteophytes, Spondylolisthesis, Surgical implant, Vertebral collapse, Other lesions.

**Format hasil:** JSON dari `predict_pipeline.py` (`stage1`, `stage2`, `timing_ms`, `disclaimer`). `stage2: null` berarti citra berhenti di triase. `stage2: []` berarti detektor berjalan tetapi tidak ada kotak yang lolos.

**Batas contoh LUMOS**
- Model belum pernah diuji pada LUMOS. Dataset itu tidak menyediakan kotak lesi radiolog, jadi website tidak boleh menyebut hasil per contoh benar atau salah.
- LUMOS memuat data klinis per pasien. Jangan tampilkan data itu atau metadata DICOM.

**Lisensi VinDr-SpineXR**
- Data tunduk pada PhysioNet Restricted Health Data License v1.5.0. Citra VinDr, turunannya, dan bobot model tidak boleh masuk website, Git, atau layanan pihak ketiga.

**Belum diputuskan**
- Ambang triase utama. Bawaan pipeline adalah Sens95 (0,2640).
- Bahasa antarmuka: Indonesia (disimpulkan dari dokumen proyek dan jawaban pengguna).

## Evidence on Hand

Semua path relatif terhadap `../Skripsi 2`. Angka berikut berasal dari data uji resmi VinDr-SpineXR (2.077 citra, 1.000 studi), bukan dari LUMOS.

| Hasil | Nilai | Sumber |
|---|---|---|
| Triase, AUROC per citra | 91,39% (IK 95%: 90,00–92,76%) | `docs/SERAH_TERIMA.md` |
| Triase, ambang 0,2640 | 954 dari 1.007 citra abnormal diteruskan, 53 luput; 630 dari 1.070 citra normal tersaring | `reports/eval/stage1_test_metrics.csv` |
| Triase, ambang 0,4798 | 843 diteruskan, 164 luput; 894 citra normal tersaring | sama |
| Detektor Run 5b seed 42 | mAP@0,5 38,71%; pada keyakinan 0,25 presisi 51,3%, recall 36,8% dari 3.638 kotak | `reports/eval/staged_e2e_vs_standalone.csv` |
| Bertingkat, ambang 0,2640 | mAP@0,5 37,70%; 3 temuan benar tambahan hilang akibat triase | sama, `docs/SERAH_TERIMA.md` |
| Run 5b dibanding YOLO11-L standar | Rata-rata tiga seed 3,30 poin mAP@0,5 lebih rendah | `reports/eval/stage2_bootstrap_ci.csv` |
| Grad-CAM pada 1.007 citra abnormal | Mean X-IoU 0,1155 | `reports/xai/hasil_tahap7.md` |

- AP@0,5 per kelas: `reports/eval/stage2_per_class_ap.csv`.
- Grafik di `skripsi/gambar/` dan `reports/figures/` boleh menjadi acuan angka. Gambar yang memuat piksel VinDr tidak boleh dipakai.
- **Belum ada, jangan dikarang:** hasil model pada LUMOS, validasi klinis, testimoni.

## Product Principles

1. **Prototipe riset, bukan diagnosis.** Pernyataan ini menyertai setiap hasil, bukan hanya catatan kaki.
2. **Tampilkan kesalahan bersama keberhasilan.** Karena contoh LUMOS tidak punya kunci jawaban, kesalahan dijelaskan lewat angka uji VinDr-SpineXR.
3. **Bahasa sehari-hari dulu, istilah teknis sesudahnya.** Nama model muncul setelah tugasnya dipahami.
4. **Setiap angka punya asal.** Sebutkan data yang dipakai dan apakah itu validasi internal atau uji resmi.
5. **"Tidak diteruskan" tidak berarti sehat.** Citra yang berhenti di triase hanya berada di bawah ambang.
