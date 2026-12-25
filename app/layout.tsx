import type { Metadata, Viewport } from "next";
import { Hind, Paytone_One } from "next/font/google";
import Kaki from "@/komponen/Kaki";
import Kepala from "@/komponen/Kepala";
import { ilustrasi } from "@/komponen/model";
import "./globals.css";

const poster = Paytone_One({ weight: "400", subsets: ["latin"], variable: "--f-poster" });
const teks = Hind({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--f-teks" });

export const metadata: Metadata = {
  title: "SpineX-YSR: apa yang dilihat model pada rontgen tulang belakang",
  description:
    "Demo skripsi tentang dua langkah model dalam membaca rontgen tulang belakang, termasuk seberapa sering model keliru. Prototipe riset, bukan diagnosis.",
  robots: ilustrasi ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = { themeColor: "#ffc21a" };

export default function Tata({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${poster.variable} ${teks.variable}`}>
      <body>
        <a className="lewati" href="#isi">
          Langsung ke isi
        </a>
        <Kepala />
        {children}
        <Kaki />
        <aside className="pita" aria-label="Peringatan">
          <b>Bukan diagnosis.</b> Ini prototipe riset. Model bisa meluputkan kelainan.
        </aside>
      </body>
    </html>
  );
}
