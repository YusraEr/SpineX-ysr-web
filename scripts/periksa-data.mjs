// Memeriksa data/katalog.json sebelum situs dibangun. Dengan --publikasi, data ilustrasi ditolak.
import { existsSync, readdirSync, readFileSync } from "node:fs";

const BATAS = 0.264;
const d = JSON.parse(readFileSync(process.argv.find((a) => a.endsWith(".json")) ?? "data/katalog.json", "utf8"));
const salah = [];
const cek = (syarat, pesan) => syarat || salah.push(pesan);
const satuan = (n) => typeof n === "number" && n >= 0 && n <= 1;

cek(["ilustrasi", "lumos"].includes(d.sumber), "sumber harus ilustrasi atau lumos");
const semua = d.rontgen ?? [];
const id = new Set(semua.map((c) => c.id));
cek(semua.length > 0, "katalog kosong");
cek(id.size === semua.length, "ada id rontgen yang sama");
cek(d.contoh?.length > 0 && d.contoh.every((x) => id.has(x)), "contoh beranda kosong atau tidak ada di katalog");
for (const c of semua) {
  cek(/^r\d{3,}$/.test(c.id), `${c.id}: id harus berbentuk r001`);
  for (const g of [c.gambar, c.kecil]) cek(g && existsSync(`public/contoh/${g}`), `${c.id}: public/contoh/${g} tidak ada`);
  cek(c.lebar > 0 && c.tinggi > 0, `${c.id}: ukuran gambar tidak sah`);
  cek(satuan(c.skor), `${c.id}: skor di luar 0 sampai 1`);
  cek((c.kotak === null) === c.skor < BATAS, `${c.id}: skor ${c.skor} tidak sesuai dengan status diteruskan`);
  for (const k of c.kotak ?? []) {
    cek(Number.isInteger(k.kelas) && k.kelas >= 0 && k.kelas < 7, `${c.id}: kelas ${k.kelas} tidak dikenal`);
    cek(satuan(k.keyakinan) && k.keyakinan >= 0.3, `${c.id}: keyakinan ${k.keyakinan} di bawah 0,30`);
    cek([k.x, k.y, k.w, k.h].every(satuan) && k.x + k.w <= 1.001 && k.y + k.h <= 1.001, `${c.id}: kotak di luar gambar`);
  }
}
// Gambar sisa ikut terbit walau tidak dipakai, termasuk gambar yang sudah ditahan demi privasi.
const dipakai = new Set(semua.flatMap((c) => [c.gambar, c.kecil]));
for (const f of readdirSync("public/contoh")) {
  cek(f.startsWith(".") || dipakai.has(f), `public/contoh/${f} tidak dipakai katalog, hapus dulu`);
}
if (d.sumber === "lumos") {
  const r = d.rekap ?? {};
  cek(r.bagian && [r.gagal, r.dikecualikan, r.seed].every(Number.isInteger), "rekap tidak lengkap");
}
if (process.argv.includes("--publikasi")) {
  cek(d.sumber === "lumos", "data masih ilustrasi, jadi situs belum boleh dipublikasikan");
}

if (salah.length) {
  console.error(salah.map((s) => `- ${s}`).join("\n"));
  process.exit(1);
}
console.log(`Data sah: ${semua.length} rontgen, sumber ${d.sumber}.`);
