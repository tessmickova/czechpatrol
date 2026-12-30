import type { Metadata } from "next";
import { HlavickaStranky } from "@/components/nadpisy";
import { PripravenostKlient } from "@/components/pripravenost-klient";
import { oficialniNastroje } from "@/lib/data";
import { ZakladyPripravenosti } from "@/components/zaklady-pripravenosti";
import { Potreby } from "@/components/potreby";

export const metadata: Metadata = {
  /* Titulek jako odpověď na otázku, kterou lidé hledají (22. 12. 2026, z vyhledávačů přišla za tři měsíce 3 zobrazení). */
  title: "Jak se připravit na krizi: varování na mobil, sirény, krizové vysílání",
  description: "Průvodce oficiálními nástroji pro krizi: Záchranka, tísňové linky, varování na mobil, výstrahy ČHMÚ, DROZD, sirény, krizové vysílání, kanál obce. Co si nastavit dřív, než se něco stane.",
};

export default function Pripravenost() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <HlavickaStranky
        stitek="Připravenost"
        nadpis="Připravte se v klidu"
        uvod="Co si nastavit v telefonu a mít doma, než se něco stane."
      />
      <div className="mt-10 sm:mt-14">
        <div className="min-w-0">
          <ZakladyPripravenosti />
          <Potreby />
          <PripravenostKlient nastroje={oficialniNastroje()} />
        </div>
      </div>
    </div>
  );
}
