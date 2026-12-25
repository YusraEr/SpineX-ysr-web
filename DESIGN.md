---
name: SpineX-YSR
description: Poster penyuluhan yang menjelaskan dua langkah model pada satu rontgen.
colors:
  kuning-poster: "#ffc21a"
  kuning-muda: "#ffe08a"
  hijau-puskesmas: "#085a30"
  hijau-tua: "#063d21"
  hijau-pucat: "#dcefe3"
  hijau-sedang: "#a5cdb4"
  merah-peringatan: "#c9154f"
  tinta: "#12261b"
  putih: "#ffffff"
  film: "#0a0d0c"
typography:
  display:
    fontFamily: "Paytone One, Arial Rounded MT Bold, sans-serif"
    fontSize: "clamp(2.5rem, 4.6vw, 6rem)"
    fontWeight: 400
    lineHeight: 1.03
    letterSpacing: "-0.01em"
  score:
    fontFamily: "Paytone One, Arial Rounded MT Bold, sans-serif"
    fontSize: "clamp(6.5rem, 11.6vw, 11.5rem)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Paytone One, Arial Rounded MT Bold, sans-serif"
    fontSize: "clamp(2rem, 3.6vw, 3.4rem)"
    fontWeight: 400
    lineHeight: 1.06
  title:
    fontFamily: "Paytone One, Arial Rounded MT Bold, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.12
  body:
    fontFamily: "Hind, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
components:
  button:
    backgroundColor: "{colors.putih}"
    textColor: "{colors.tinta}"
    padding: "0.35rem 0.9rem"
    height: "2.75rem"
  button-pressed:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.putih}"
  finding-button:
    backgroundColor: "{colors.hijau-puskesmas}"
    textColor: "{colors.putih}"
    padding: "0.7rem 0.4rem 0.9rem 0"
  finding-button-pressed:
    backgroundColor: "{colors.kuning-poster}"
    textColor: "{colors.tinta}"
  warning-ribbon:
    backgroundColor: "{colors.merah-peringatan}"
    textColor: "{colors.putih}"
    height: "4rem"
  step-number:
    backgroundColor: "{colors.hijau-puskesmas}"
    textColor: "{colors.putih}"
    size: "3.25rem"
---

# Design System: SpineX-YSR

## Overview
**Creative North Star: "Poster Puskesmas"**

Halaman ini bekerja seperti poster penyuluhan kesehatan: bidang warna rata, satu pertanyaan besar, dan langkah bernomor yang bisa diikuti siapa saja. Rontgen adalah satu-satunya gambar, dan ia melintasi pertemuan bidang kuning dan hijau.

**Key Characteristics:**
- Bidang warna penuh, tanpa kartu dan tanpa bayangan.
- Satu skor berukuran raksasa di atas bilah batas.
- Peringatan selalu terlihat di tepi bawah.

## Colors
Tiga warna cetak yang tegas, ditambah tinta kehijauan untuk teks.

### Primary
- **Kuning Poster** (#ffc21a): bidang langkah 1 dan bagian kekeliruan, kotak temuan, serta penanda pilihan.
- **Hijau Puskesmas** (#085a30): bidang rontgen dan langkah 2, judul di atas kuning atau putih, isi bilah.

### Secondary
- **Merah Peringatan** (#c9154f): pita peringatan dan bagian grafik yang berarti keliru.

### Neutral
- **Tinta** (#12261b): teks isi dan garis tabel.
- **Hijau Pucat** (#dcefe3), **Hijau Tua** (#063d21): bagian pemilihan contoh dan kaki halaman.
- **Hijau Sedang** (#a5cdb4): status "Tanpa kotak" dan rontgen yang berhenti pada grafik batas.
- **Kuning Muda** (#ffe08a): jalur scrollbar dan hover tombol.
- **Film** (#0a0d0c): alas gambar rontgen.

### Named Rules
**The Merah Berarti Hati-hati Rule.** Merah hanya untuk peringatan dan kekeliruan, dan selalu ditemani teks atau pola garis.

## Typography
**Display Font:** Paytone One. **Body Font:** Hind. Huruf poster yang bulat dan berat berpasangan dengan huruf baca yang tenang. Angka memakai lebar tetap.

### Hierarchy
- **Score:** satu kali per halaman, untuk skor langkah 1.
- **Display:** pertanyaan utama.
- **Headline:** judul bagian, sebaiknya berupa pertanyaan pembaca.
- **Title:** nama langkah.
- **Body:** paling panjang sekitar 75 karakter per baris.

## Layout
Tepi halaman clamp(1.25rem, 4.45vw, 6rem). Di atas 68.75rem, poster memakai tiga kolom (sisa ruang, 29vw, 15.5vw) dengan batas warna pada 55.5vw. Di bawahnya, bidang bertumpuk dengan urutan pertanyaan, contoh, rontgen, langkah 1, langkah 2. Bagian penjelasan menjadi dua kolom mulai 56rem.

Katalog dan rekap memakai pita judul kuning, baris filter hijau pucat, dan bidang kerja putih. Judulnya tetap 2.75rem supaya data cepat terlihat.

## Elevation & Depth
Rata. Kedalaman hanya datang dari rontgen yang menimpa dua bidang warna. Garis tinta 1px di sekitar kotak temuan menjaga keterbacaan di atas tulang yang terang.

## Shapes
Sudut siku di semua tempat.

**The Satu Bentuk Satu Peran Rule.** Lingkaran hanya untuk nomor langkah. Kotak bergaris kuning hanya untuk temuan.

**The Jalur Terputus Rule.** Langkah yang tidak dijalankan memakai garis putus-putus dan keterangan tertulis.

## Components
### Pemilih contoh
Gambar kecil sebagai tombol radio. Pilihan memakai bingkai kuning 6px dan label tebal bergaris bawah. Fokus memakai bingkai putih dengan garis luar tinta.

### Bilah batas
Isi hijau di atas jalur putih, dengan penanda batas yang menonjol keluar bilah. Saat contoh diganti, isinya bergerak dulu, lalu kotak muncul.

### Kotak temuan
Bingkai kuning 4px dengan huruf kelompok. Terpilih: 7px. Lainnya: garis putus-putus 2px dan redup.

### Daftar temuan
Satu baris per jenis dengan huruf yang sama seperti pada gambar. Terpilih menjadi bidang kuning.

### Pita peringatan
Menempel di tepi bawah layar, setinggi 4rem (5.25rem di ponsel).

### Batang banding
Batang proporsional. Bagian keliru memakai garis miring merah dan jumlah tertulis di bawahnya.

### Tombol dan isian
Putih, bergaris tinta 2px, tinggi minimum 2.75rem. Hover kuning muda, terpilih tinta penuh, nonaktif bergaris putus-putus.

### Tanda status
Kotak kecil di samping teks status: hijau penuh (diberi kotak), hijau sedang (tanpa kotak), garis putus-putus (tidak diteruskan). Teksnya selalu ada.

### Tabel katalog
Garis tipis antarbaris, gambar kecil, dan seluruh baris dapat diklik. Di ponsel tiap baris menjadi satu blok.

### Penggeser batas
Satu balok untuk satu rontgen pada sumbu skor. Garis batas bergerak bersama penggeser kuning.

## Do's and Don'ts
### Do:
- **Do** tandai gambar dan angka buatan sebagai ilustrasi di dekat gambarnya.
- **Do** sebut dataset asal di dekat setiap angka uji.
- **Do** tampilkan asal data di atas setiap daftar atau grafik.
- **Do** tulis "Bukan berarti sehat" setiap kali model tidak menandai apa pun.

### Don't:
- **Don't** menyebut hasil contoh LUMOS benar atau salah.
- **Don't** membedakan keadaan hanya dengan warna.
- **Don't** memakai hijau sebagai tanda sehat atau aman.
