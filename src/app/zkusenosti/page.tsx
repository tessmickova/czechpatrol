import type { Metadata } from "next";
import { HlavickaStranky } from "@/components/nadpisy";
import { ZkusenostiKlient } from "@/components/zkusenosti-klient";
import { Sdeleni } from "@/components/ui";
import { Ikona } from "@/components/ikony";
import { zkusenosti } from "@/lib/zkusenosti";

export const metadata: Metadata = {
  /* Titulek jako odpověď na otázku, kterou lidé hledají (22. 12. 2026, z vyhledávačů přišla za tři měsíce 3 zobrazení). */
  title: "Zkušenosti z Ukrajiny: co ve válce přestalo fungovat a jak si lidé poradili",
  description: "Skutečné útržky z války na Ukrajině: výpadky proudu, voda, peníze, poplachy, odchod z domova. Co se stalo, co následovalo a jak si lidé poradili. Se zdroji.",
};

/*
  PDF k tisku: všechny útržky na šesti stranách A4, pro šuplík na dobu, kdy
  nepůjde proud. Generuje nastroje/zkusenosti-pdf.mjs; že sedí s daty,
  hlídá testy/zkusenosti-pdf.test.ts.
*/
const PDF = "/zkusenosti-z-ukrajiny.pdf";
function StahnoutPdf({ trida = "" }: { trida?: string }) {
  return (
    <a href={PDF} download className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-akcent px-4 text-male font-semibold text-inkoust transition-colors hover:bg-akcent/15 ${trida}`}>
      <Ikona nazev="dokument" velikost={16} tah={2} /> Stáhnout PDF k tisku
    </a>
  );
}

export default function Zkusenosti() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <HlavickaStranky
        stitek="Zkušenosti z Ukrajiny"
        nadpis="Jak to bylo doopravdy"
        uvod="Co ve válce přestalo fungovat a jak si lidé poradili."
        akce={<StahnoutPdf />}
      />
      <div className="mt-10 sm:mt-14">
        <div className="min-w-0">
          <ZkusenostiKlient polozky={zkusenosti()} />
          <Sdeleni ikona="info" trida="mt-8">
            Zkušenosti z reportáží a od úřadů, každá se zdrojem. Česko není Ukrajina, není to předpověď.
          </Sdeleni>
        </div>
      </div>
    </div>
  );
}
