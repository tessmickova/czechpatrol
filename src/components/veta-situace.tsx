"use client";

import { casPraha } from "@/lib/cas";
import type { SouhrnSituace } from "@/lib/souhrn-situace";
import type { HlavniVeta } from "@/lib/veta";
import { Otaznik } from "./zaklad";

/*
  Věta pod hlavním nadpisem (24. 9. 2026, upraveno 22. 12. 2026).

  Přednost má souhrn od ověřovatele (AI shrnutí doložených záznamů), když
  je čerstvý; jinak věta z úředního stavu.

  22. 12. 2026 (copywriter): pryč zelená tečka i řádek „podle úředního stavu
  čteno 15:01“ — u věty zůstává jen ⓘ a v ní celé vysvětlení, odkud věta je
  a co je „úřední stav“. Tečky patří jen boxům Souhrn situace a Internet
  v Česku; tady se pletly s tlačítkem. Živost sběru ukazuje box Souhrn situace.
*/
export function VetaSituace({ souhrn, veta, kontrola }: { souhrn: SouhrnSituace; veta: HlavniVeta; kontrola: string | null; ted?: number }) {
  const ai = Boolean(souhrn.veta);
  return (
    <div className="mt-3 max-w-[52rem]">
      {/* Širší než ostatní úvodní věty (22. 12. 2026, copywriter): sahá pod celý nadpis, na počítači na dva řádky místo tří. */}
      <p className="uvodni-veta !max-w-[60ch]">
        <span className="font-bold text-inkoust">{ai ? souhrn.veta : veta.cesko}</span>{" "}
        {ai ? (
          <span className="whitespace-nowrap align-middle text-mikro font-normal text-tlum2">
            <span className="stitek mr-1.5">AI shrnutí</span>
            <Otaznik label="Odkud je tahle věta" popis={<span className="block">Shrnutí z doložených záznamů a úředního stavu ČR, napsala ho AI{souhrn.aktualizovano ? ` v ${casPraha(souhrn.aktualizovano)}` : ""}. Nejedná se o předpověď.</span>} />
          </span>
        ) : (
          <span className="whitespace-nowrap align-middle">
            <Otaznik label="Odkud je tahle věta" popis={<span className="block">
              Údaje převzaty z úředního stavu ČR. Nejedná se o předpověď.
              <span className="mt-1.5 block text-tlum">Úřední stav je to, co v Česku právě platí podle vlády a úřadů: nouzový stav, mobilizace, omezení cestování nebo hranic. Celý přehled je níž v části Úřední stav v Česku.</span>
              {kontrola && <span className="mt-1.5 block text-tlum2">Zdroje naposledy čteny {casPraha(kontrola)}.</span>}
            </span>} />
          </span>
        )}
      </p>
    </div>
  );
}
