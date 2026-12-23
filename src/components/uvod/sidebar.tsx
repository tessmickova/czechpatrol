"use client";

import type { SouhrnInternetu } from "@/lib/kyber-souhrn";
import type { PripravitTed } from "@/lib/priprava";
import { usePrehledDne, type VstupyPrehledu } from "@/lib/uvod/klient";
import { AkceBoxu, Box, Radek, Radky } from "../box";
import { Ikona } from "../ikony";
import { VyberKraje } from "./vyber-kraje";
import { BoxZivota } from "./zivot";

/*
  Postranní sloupec ostatních stránek (22. 12. 2026): malý panel Dnes
  v Česku, co dělat a čím začít. Tytéž odpovědi jako na úvodu, ze stejného
  výpočtu — do té doby tu stály starší boxy s vlastními počty a tvrdily
  něco jiného než úvod („útok na banky ×4“ byly čtyři články o jednom).
*/
export function SidebarPrehledu({ prehled, internet, priprava }: { prehled: VstupyPrehledu; internet?: SouhrnInternetu; priprava?: PripravitTed }) {
  const d = usePrehledDne(prehled);
  return (
    <aside aria-label="Přehled dne a co dělat" className="min-w-0 space-y-5">
      <Box id="dnes" tvar="panel" nadpis="Dnes v Česku" akce={<AkceBoxu kam="/" mereni="Sloupec: celý přehled">Celý přehled</AkceBoxu>}>
        <div className="mt-4"><VyberKraje kraj={d.klicKraje} onVyber={d.vyberKraj} id="muj-kraj-sloupec" /></div>
        <Radky>
          {d.odpovedi.map((o) => (
            <Radek key={o.klic} kam={`/#${o.kotva}`} znak={<Ikona nazev={o.ikona} velikost={18} tah={1.8} />} nazev={o.slovo} popis={`${o.otazka}: ${o.doplnek}`} mereni={`Sloupec: ${o.klic}`} />
          ))}
        </Radky>
      </Box>
      <BoxZivota kraj={d.klicKraje} radky={internet?.cerstve ? internet.radky : []} />
      {priprava && priprava.polozky.length > 0 && (
        <Box id="cim-zacit" ikona="stit" nadpis="Čím začít" doplnek="AI radí podle aktuální situace. Základ doporučují hasiči (HZS ČR)." akce={<AkceBoxu kam="/odolnost/" mereni="Sloupec: kalkulačka">Jak dlouho vydržíme</AkceBoxu>}>
          <Radky>
            {priprava.polozky.map((p, i) => (
              <Radek key={p.klic} kam={`/odolnost/?seznam=${p.seznam}&zvyrazni=${p.klic}`} znak={<span className="text-zaklad font-bold tabular-nums">{i + 1}</span>} nazev={p.ja ?? p.nazev} mereni={`Sloupec: příprava ${i + 1}`} />
            ))}
          </Radky>
        </Box>
      )}
    </aside>
  );
}
