import type { Metadata } from "next";
import { HlavickaStranky } from "@/components/nadpisy";
import { ZemePrepinac } from "@/components/zeme-prepinac";
import { kdyZjisteno, podleZemi } from "@/lib/agregace";
import { incidenty } from "@/lib/data";
import { KATEGORIE } from "@/lib/kategorie";

export const metadata: Metadata = {
  title: "Země",
  description: "Přehled sledovaných zemí: kolik ověřených případů v každé evidujeme, jaká je nejvyšší úroveň a kdy naposledy něco přibylo.",
};

export default function Zeme() {
  const vse = incidenty();
  const radky = podleZemi(vse);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <HlavickaStranky
        stitek="Země"
        nadpis="Kde se to děje"
        uvod="Vyberte zemi a uvidíte, co se tam stalo naposledy."
      />

      <div className="nalet mt-10 sm:mt-14">
        <div className="min-w-0">
          <ZemePrepinac radky={radky.map((z) => ({
            kodZeme: z.kodZeme, zeme: z.zeme, pripady: z.pripady, opatreni: z.opatreni, reakce: z.reakce, nejvyssi: z.nejvyssi, posledni: z.posledni,
            kategorie: z.kategorie.map((k) => KATEGORIE[k]?.nazev ?? k),
            posledniZaznamy: vse.filter((i) => i.kodZeme === z.kodZeme).sort((x, y) => kdyZjisteno(y).localeCompare(kdyZjisteno(x))).slice(0, 4).map((i) => ({ slug: i.slug, titulek: i.kratkyTitulek || i.titulek, kdy: kdyZjisteno(i), zavaznost: i.zavaznost })),
          }))} />
        </div>
      </div>
    </div>
  );
}
