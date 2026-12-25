"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { ke: "/", nama: "Demo" },
  { ke: "/katalog/", nama: "Katalog" },
  { ke: "/rekap/", nama: "Rekap" },
  { ke: "/#keliru", nama: "Kekeliruan" },
];

export default function Kepala() {
  const jalur = `${usePathname().replace(/\/$/, "")}/`;
  // Beranda dan halaman detail memakai poster dua warna, jadi kepalanya ikut terbagi.
  const poster = jalur === "/" || /^\/katalog\/.+/.test(jalur);
  return (
    <header className="kepala" data-poster={poster}>
      <Link className="nama" href="/">
        SpineX-YSR
      </Link>
      <nav aria-label="Menu utama">
        {MENU.map((m) => (
          <Link
            key={m.ke}
            href={m.ke}
            aria-current={m.ke === jalur ? "page" : m.ke !== "/" && jalur.startsWith(m.ke) ? "true" : undefined}
          >
            {m.nama}
          </Link>
        ))}
      </nav>
    </header>
  );
}
