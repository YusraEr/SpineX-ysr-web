---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Halaman demo (halaman tunggal)

- Mode: Read. Bahasa: Indonesia. Pembaca: masyarakat umum.
- Tugas: memilih contoh rontgen, memahami dua langkah model, dan paham bahwa hasilnya bukan diagnosis.
- Dikonfirmasi pengguna 25 Desember 2026: arah "Poster puskesmas", contoh dipilih dengan cara paling jujur dan tidak overclaim, nama penulis, pembimbing, dan universitas boleh tampil.
- Pemilihan contoh: semua rontgen pada satu bagian LUMOS diproses, jumlah tiap keadaan ditampilkan, lalu diambil acak ber-seed paling banyak dua per keadaan.
- Hasil LUMOS tidak disebut benar atau salah. Angka kesalahan berasal dari data uji VinDr-SpineXR.
- Terbuka: hasil asli dari PC Lab, alamat repositori GitHub.

## Direction contract

- **THESIS:** Satu lembar penyuluhan yang mengajukan dua pertanyaan berurutan pada satu rontgen. Menolak panel hasil AI medis putih-biru.
- **OWN-WORLD:** Bidang rata kuning, hijau tua, putih, dan pita merah muda; huruf poster tebal; lingkaran bernomor hanya untuk langkah, kotak hanya untuk temuan; tahap yang tidak dijalankan bergaris putus-putus.
- **STORY:** Pengunjung melihat skor melewati atau berhenti di batas, melihat lokasi yang ditandai, membandingkan dua batas, lalu tahu seberapa sering model keliru.
- **FIRST VIEWPORT:** Kuning di kiri dengan pertanyaan besar dan skor raksasa di atas bilah batas; hijau di kanan; rontgen melintasi pertemuan keduanya; temuan di kanan rontgen; enam contoh di bawahnya; pita "Bukan diagnosis" di tepi bawah.
- **FORM:** Poster penyuluhan kesehatan, kandidat nomor 5 pada daftar. seed:a9b7ad0dbed4b066
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Tanda interaksi: saat contoh diganti, bilah skor bergerak menuju batas, lalu kotak temuan muncul hanya jika batasnya terlewati.
