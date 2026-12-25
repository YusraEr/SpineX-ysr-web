import type { Metadata } from "next";
import Catatan from "@/komponen/Catatan";
import Katalog from "@/komponen/Katalog";

export const metadata: Metadata = {
  title: "Katalog rontgen | SpineX-YSR",
  description: "Cari dan saring rontgen menurut skor, status, dan temuan model. Prototipe riset, bukan diagnosis.",
};

export default function HalamanKatalog() {
  return (
    <main id="isi" className="kerja">
      <div className="judul">
        <h1>Katalog rontgen</h1>
        <Catatan />
      </div>
      <Katalog />
    </main>
  );
}
