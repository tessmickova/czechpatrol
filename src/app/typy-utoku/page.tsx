import type { Metadata } from "next";
import { HlavickaStranky } from "@/components/nadpisy";
import { prehledTypu, TypyUtokuPrehled } from "@/components/typy-utoku-prehled";

export const metadata: Metadata = {
  /* Titulek jako odpověď na otázku, kterou lidé hledají (22. 12. 2026, z vyhledávačů přišla za tři měsíce 3 zobrazení). */
  title: "Drony, sabotáže, kyberútoky: co dělat jako občan",
  description: "Nejčastější typy útoků v Evropě podle naší evidence: drony, sabotáže, útoky na infrastrukturu, kyberútoky, podvody. U každého, jak se připravit předem a co dělat jako občan.",
};

export default function TypyUtoku() {
  const prehled = prehledTypu();
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <HlavickaStranky
        stitek="Připravenost"
        nadpis="Nejčastější typy útoků v Evropě"
        uvod="Co udělat předem a co, když to nastane."
      />
      <div className="mt-10 sm:mt-14">
        <div className="min-w-0"><TypyUtokuPrehled prehled={prehled} /></div>
      </div>
    </div>
  );
}
