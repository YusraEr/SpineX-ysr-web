import mentah from "@/data/katalog.json";

/** Batas triase terkunci dari configs/cls/ensemble_locked.yaml. */
export const BATAS = 0.264;
export const BATAS_TINGGI = 0.4798;

export type Kotak = { kelas: number; keyakinan: number; x: number; y: number; w: number; h: number };
export type Rontgen = {
  id: string;
  gambar: string;
  kecil: string;
  lebar: number;
  tinggi: number;
  skor: number;
  /** null: berhenti di langkah 1. []: langkah 2 berjalan tanpa kotak. */
  kotak: Kotak[] | null;
};
export type Data = {
  sumber: "ilustrasi" | "lumos";
  rekap: { bagian: string; gagal: number; dikecualikan: number; seed: number } | null;
  /** Nomor rontgen yang tampil di beranda, dipilih acak oleh skrip ekspor. */
  contoh: string[];
  rontgen: Rontgen[];
};

export const data = mentah as Data;
export const ilustrasi = data.sumber === "ilustrasi";
export const DASAR = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** r012 menjadi R-012. */
export const nomor = (id: string) => `${id[0].toUpperCase()}-${id.slice(1)}`;

export const KEADAAN = {
  kotak: { nama: "Diberi kotak", arti: "Skor melewati batas dan model menandai lokasi." },
  tanpa: { nama: "Tanpa kotak", arti: "Skor melewati batas, tetapi model tidak menandai lokasi." },
  henti: { nama: "Tidak diteruskan", arti: "Skor di bawah batas, jadi lokasi tidak dicari." },
} as const;
export type Keadaan = keyof typeof KEADAAN;
export const URUTAN_KEADAAN = Object.keys(KEADAAN) as Keadaan[];
export const keadaan = (r: Rontgen): Keadaan => (r.kotak === null ? "henti" : r.kotak.length ? "kotak" : "tanpa");

/** Jumlah kotak tiap jenis temuan, terbanyak dulu. */
export function temuan(r: Rontgen) {
  const jumlah = new Map<number, number>();
  for (const k of r.kotak ?? []) jumlah.set(k.kelas, (jumlah.get(k.kelas) ?? 0) + 1);
  return [...jumlah].map(([kelas, n]) => ({ kelas, n })).sort((a, b) => b.n - a.n || a.kelas - b.kelas);
}

/** Urutan mengikuti configs/data/classes.yaml. ditemukan/tanda: Run 5b seed 42, data uji, keyakinan 0,25. */
export const KELAS = [
  { nama: "Penyempitan ruang antarruas", asli: "Disc space narrowing", arti: "Jarak di antara dua ruas tulang tampak mengecil.", ditemukan: 72, tanda: 230 },
  { nama: "Penyempitan lubang saraf", asli: "Foraminal stenosis", arti: "Celah tempat saraf keluar dari tulang belakang tampak menyempit.", ditemukan: 32, tanda: 94 },
  { nama: "Osteofit", asli: "Osteophytes", arti: "Taji tulang, yaitu tonjolan di tepi ruas.", ditemukan: 1108, tanda: 2961 },
  { nama: "Spondilolistesis", asli: "Spondylolisthesis", arti: "Satu ruas tampak bergeser terhadap ruas di bawahnya.", ditemukan: 24, tanda: 69 },
  { nama: "Implan bedah", asli: "Surgical implant", arti: "Alat yang dipasang lewat operasi. Ini bukan penyakit.", ditemukan: 60, tanda: 107 },
  { nama: "Kolaps ruas tulang", asli: "Vertebral collapse", arti: "Badan ruas tampak memendek.", ditemukan: 35, tanda: 69 },
  { nama: "Temuan lain", asli: "Other lesions", arti: "Gabungan beberapa temuan yang jarang.", ditemukan: 7, tanda: 108 },
] as const;

export const bulat = (n: number) => n.toLocaleString("id-ID");
export const persen = (a: number, b: number) => `${Math.round((100 * a) / b)}%`;

const desimal = (n: number, digit: number) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: digit, maximumFractionDigits: digit });

export const angka = (n: number) => desimal(n, 2);

/** Skor dan batas dalam dua desimal, atau empat bila pembulatan membuat keduanya tampak sama. */
export const bandingkan = (skor: number, batas: number) => {
  const sama = desimal(skor, 2) === desimal(batas, 2);
  return { skor: sama ? `Skor ${desimal(skor, 4)}` : "Skor", batas: desimal(batas, sama ? 4 : 2) };
};
