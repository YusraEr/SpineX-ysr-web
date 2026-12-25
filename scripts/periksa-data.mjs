// Memeriksa data/contoh.json sebelum situs dibangun. Dengan --publikasi, data ilustrasi ditolak.
import { existsSync, readFileSync } from "node:fs";

const BATAS = 0.264;
const d = JSON.parse(readFileSync(process.argv.find((a) => a.endsWith(".json")) ?? "data/contoh.json", "utf8"));
const salah = [];
const cek = (syarat, pesan) => syarat || salah.push(pesan);
const satuan = (n) => typeof n === "number" && n >= 0 && n <= 1;

cek(["ilustrasi", "lumos"].includes(d.sumber), "sumber harus ilustrasi atau lumos");
cek(d.contoh?.length > 0, "contoh kosong");
for (const c of d.contoh ?? []) {
  cek(existsSync(`public/contoh/${c.gambar}`), `${c.id}: public/contoh/${c.gambar} tidak ada`);
  cek(c.lebar > 0 && c.tinggi > 0, `${c.id}: ukuran gambar tidak sah`);
  cek(satuan(c.skor), `${c.id}: skor di luar 0 sampai 1`);
  cek((c.kotak === null) === c.skor < BATAS, `${c.id}: skor ${c.skor} tidak sesuai dengan status diteruskan`);
  for (const k of c.kotak ?? []) {
    cek(Number.isInteger(k.kelas) && k.kelas >= 0 && k.kelas < 7, `${c.id}: kelas ${k.kelas} tidak dikenal`);
    cek(satuan(k.keyakinan) && k.keyakinan >= 0.3, `${c.id}: keyakinan ${k.keyakinan} di bawah 0,30`);
    cek([k.x, k.y, k.w, k.h].every(satuan) && k.x + k.w <= 1.001 && k.y + k.h <= 1.001, `${c.id}: kotak di luar gambar`);
  }
}
if (d.sumber === "lumos") {
  const r = d.rekap ?? {};
  cek(r.diproses > 0 && r.dengan_kotak + r.tanpa_kotak + r.tidak_diteruskan === r.diproses, "jumlah pada rekap tidak cocok");
}
if (process.argv.includes("--publikasi")) {
  cek(d.sumber === "lumos", "data masih ilustrasi, jadi situs belum boleh dipublikasikan");
}

if (salah.length) {
  console.error(salah.map((s) => `- ${s}`).join("\n"));
  process.exit(1);
}
console.log(`Data sah: ${d.contoh.length} contoh, sumber ${d.sumber}.`);
