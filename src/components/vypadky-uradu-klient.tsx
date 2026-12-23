"use client";

import { useState } from "react";
import { sklon } from "./zeme";
import { NAZVY_STAVU, type StavVypadku, type UradVypadek } from "@/lib/vypadky-uradu";

/*
  Kraje a úřady (11. 12. 2026). Čtrnáct dlaždic s počtem úřadů, které
  výpadek ohlásily; klepnutím se seznam pod nimi zúží na kraj. Na mobilu
  dvě dlaždice vedle sebe, ať se celá republika vejde na jednu obrazovku.
*/
export const BARVA_STAVU: Record<StavVypadku, string> = {
  nefunguje: "bg-jantar/15 text-jantar",
  omezeno: "bg-jantar/10 text-jantar",
  obnoveno: "bg-klid/15 text-klid-text",
  nejasne: "bg-plocha2 text-tlum",
};

export function ZnackaStavu({ stav }: { stav: StavVypadku }) {
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-[2px] text-mikro font-semibold ${BARVA_STAVU[stav]}`}>{NAZVY_STAVU[stav]}</span>;
}

export function KrajeAUrady({ kraje }: { kraje: { kraj: string; urady: UradVypadek[] }[] }) {
  const [vybrany, setVybrany] = useState<string | null>(null);
  const videt = kraje.filter((k) => !vybrany || k.kraj === vybrany).flatMap((k) => k.urady);
  return (
    <div>
      <div role="group" aria-label="Kraje" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {kraje.map(({ kraj, urady }) => {
          const aktivni = vybrany === kraj;
          return (
            <button
              key={kraj}
              type="button"
              aria-pressed={aktivni}
              onClick={() => setVybrany(aktivni ? null : kraj)}
              className={`flex min-h-[64px] flex-col justify-between rounded-[16px] border px-3 py-2 text-left transition-colors ${aktivni ? "border-akcent/60 bg-akcent/10" : "border-linka hover:border-akcent/40"}`}
            >
              <span className="text-drobne font-semibold leading-tight text-inkoust">{kraj === "Hlavní město Praha" ? "Praha" : kraj}</span>
              <span className="mt-1 text-mikro text-tlum">
                {urady.length ? <><b className="cislice text-male text-jantar">{urady.length}</b> {sklon(urady.length, "úřad ohlásil", "úřady ohlásily", "úřadů ohlásilo")}</> : "bez hlášení úřadu"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-3">
        <h3 className="text-zaklad font-semibold text-inkoust">{vybrany ? `${vybrany === "Hlavní město Praha" ? "Praha" : `${vybrany} kraj`}` : "Všechny kraje"}</h3>
        {vybrany && <button type="button" onClick={() => setVybrany(null)} className="text-drobne font-semibold text-tlum hover:text-inkoust">zobrazit všechny</button>}
      </div>
      {videt.length ? (
        <ul className="bez-stropu mt-2 divide-y divide-linka rounded-[18px] border border-linka">
          {videt.map((u) => (
            <li key={`${u.kraj}-${u.obec}-${u.urad}`} className="px-4 py-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-male font-semibold text-inkoust">{u.obec}</span>
                <span className="text-drobne text-tlum2">{u.urad} · {u.kraj === "Hlavní město Praha" ? "Praha" : u.kraj}</span>
                <ZnackaStavu stav={u.stav} />
              </div>
              <p className="mt-1 text-drobne leading-snug text-tlum">{u.stav === "obnoveno" ? "Nešlo" : "Nejde"}: {u.coNejde}.{u.kontakt && u.stav !== "obnoveno" && <> Kontakt: <b className="font-semibold text-inkoust">{u.kontakt}</b>.</>}</p>
              <a href={u.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz mt-1 inline-block text-mikro text-tlum2">
                {u.zdroj.uredni ? "oznámení úřadu" : u.zdroj.nazev.split(" — ")[0]} ↗
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 rounded-[18px] border border-linka px-4 py-3 text-drobne leading-snug text-tlum">
          Z tohoto kraje žádné oznámení úřadu nemáme. Co nejde v celém Česku, najdete nahoře.
        </p>
      )}
    </div>
  );
}
