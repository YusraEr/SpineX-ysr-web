import type { Metadata } from "next";
import Detail from "@/komponen/Detail";
import { data, nomor } from "@/komponen/model";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => data.rontgen.map((r) => ({ id: r.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `Rontgen ${nomor((await params).id)} | SpineX-YSR`,
    description: "Skor dan temuan model untuk satu rontgen. Prototipe riset, bukan diagnosis.",
  };
}

export default async function HalamanDetail({ params }: Props) {
  return (
    <main id="isi">
      <Detail id={(await params).id} />
    </main>
  );
}
