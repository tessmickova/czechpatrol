import type { Metadata } from "next";
import { HlavickaStranky } from "@/components/nadpisy";
import { UdalostiKlient } from "@/components/udalosti-klient";
import { CoDal, OdberRadek } from "@/components/co-dal";
import { UspechySlozek } from "@/components/uspechy-slozek";
import { incidenty, kandidati, nepotvrzene, nepotvrzeneZaznamy, opravy } from "@/lib/data";
import { vyberUspechy } from "@/lib/uspechy";

export const metadata: Metadata = {
  /* Titulek jako odpověď na otázku, kterou lidé hledají (22. 12. 2026, z vyhledávačů přišla za tři měsíce 3 zobrazení). */
  title: "Bezpečnostní události v Česku a Evropě se zdroji",
  description: "Ověřené bezpečnostní události z Česka a Evropy s uvedenými zdroji. Filtrování podle země, tématu, období a stavu ověření.",
};

export default function Udalosti() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <HlavickaStranky
        stitek="Události"
        nadpis="Co se stalo a odkud to víme"
        uvod="Případy, jejich pokračování, opatření a prohlášení. Každý záznam má zdroj. Jedna událost = jeden záznam, i když o ní vyjde deset článků."
      />
      <OdberRadek kde="Události" trida="mt-5" />
      <div className="mt-10 sm:mt-14" />
      <UdalostiKlient zaznamy={incidenty()} neprosle={nepotvrzene()} kandidati={kandidati()} nepotvrzene={nepotvrzeneZaznamy()} opravy={opravy()} />
      {/* Zásahy složek (z úvodu přesunuto 22. 12. 2026): co policie, armáda a vlády samy oznámily. */}
      <div className="mt-14 sm:mt-20"><UspechySlozek uspechy={vyberUspechy(incidenty(), Date.now())} /></div>
      <CoDal bez="/udalosti/" />
    </div>
  );
}
