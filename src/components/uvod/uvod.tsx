"use client";

import { useMemo } from "react";
import type { Zaznam } from "@/lib/agregace";
import { denSlovy, kdyKratce } from "@/lib/cas";
import type { SouhrnInternetu } from "@/lib/kyber-souhrn";
import type { PripravitTed } from "@/lib/priprava";
import type { SouhrnSituace } from "@/lib/souhrn-situace";
import type { Kandidat } from "@/lib/typy";
import { usePrehledDne, type OdpovedDne, type VstupyPrehledu } from "@/lib/uvod/klient";
import { jeDulezity, jeKPrecteni, poradiRadku, radkyUdalostiUvodu, type Radek } from "@/lib/uvod/radky";
import { PartnerskyProstor } from "../partnersky-prostor";
import { Znacka } from "../znacka";
import { DnesVCesku } from "./dnes";
import { JakToVime } from "./jak-to-vime";
import { KamDal } from "./kam-dal";
import { BoxPodvodu, type ManipulaceVstup } from "./podvody";
import { Priprava } from "./priprava";
import { BoxSluzeb } from "./sluzby";
import { BoxUdalosti } from "./udalosti";
import { BoxUredni } from "./uredni";
import { BoxVystrah } from "./vystrahy";
import { BoxZivota } from "./zivot";

/*
  Úvod jako přehled pro každého v Česku (22. 12. 2026, docs/DASHBOARD.md).

  Pořadí v kódu = pořadí na telefonu. Na počítači jsou z toho dva sloupce:
  vlevo co se týká mě, co se stalo a co dělat, vpravo co platí a co funguje.

  Výstrahy, úřední stav a služby počítá společný hook (src/lib/uvod/klient.ts),
  stejný jako pro postranní sloupec ostatních stránek.
*/
/** Události se přepočítávají po deseti minutách: seskupení stovek zpráv je na telefonu drahé. */
const KROK_UDALOSTI = 10 * 60_000;

export interface PropsUvodu {
  prehled: VstupyPrehledu;
  zaznamy: Zaznam[];
  nepotvrzene: Zaznam[];
  kandidati: Kandidat[];
  temata: Kandidat[];
  internet?: SouhrnInternetu;
  priprava?: PripravitTed;
  souhrn: SouhrnSituace;
  manipulace: ManipulaceVstup | null;
}

export function Uvod(p: PropsUvodu) {
  const d = usePrehledDne(p.prehled);
  const { ted } = d;
  const tedUdalosti = Math.floor(ted / KROK_UDALOSTI) * KROK_UDALOSTI;
  const udalosti = useMemo(
    () => radkyUdalostiUvodu({ zaznamy: p.zaznamy, nepotvrzene: p.nepotvrzene, kandidati: p.kandidati, temata: p.temata, ted: tedUdalosti }),
    [p.zaznamy, p.nepotvrzene, p.kandidati, p.temata, tedUdalosti],
  );

  const dulezite = (radky: Radek[]) => radky.filter((r) => jeDulezity(r) && jeKPrecteni(r));
  const doma = dulezite(udalosti.cesko), venku = dulezite([...udalosti.evropa, ...udalosti.hranice, ...udalosti.more]);
  const hlavni = [...doma, ...venku].sort((a, b) => poradiRadku(a) - poradiRadku(b) || Number(venku.includes(a)) - Number(venku.includes(b)) || (b.kdy ?? "").localeCompare(a.kdy ?? ""))[0];
  const odpovedi: OdpovedDne[] = [
    ...d.odpovedi,
    {
      klic: "udalosti", kotva: "udalosti", ikona: "osa", otazka: "Nejdůležitější událost",
      slovo: hlavni ? hlavni.titulek : "Žádná důležitá za poslední dny",
      doplnek: hlavni ? `důležitých: v Česku ${doma.length}, v okolí ${venku.length}` : "co jsme našli dřív, je níž",
      pozor: false,
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-4 pt-5 sm:px-6 sm:pt-8">
      <header className="max-w-[60rem]">
        <div className="mb-2 flex items-center gap-2">
          <Znacka velikost={26} tmave />
          <span className="stitek-znacky">Přehled namísto paniky</span>
        </div>
        <h1 className="titul-sekce">Bezpečnostní hlídka pro Česko</h1>
        <p className="mt-2 text-zaklad leading-snug text-tlum sm:mt-3 sm:text-[17px]">Co se děje, co úředně platí a co můžete udělat. <span className="max-sm:hidden">U každé informace je zdroj a čas.</span></p>
      </header>

      <div className="mt-5 grid items-start gap-5 sm:mt-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <DnesVCesku
            den={denSlovy(ted)}
            odpovedi={odpovedi}
            kraj={d.klicKraje}
            onKraj={d.vyberKraj}
            shrnuti={p.souhrn.veta ? <p className="text-zaklad leading-snug text-inkoust">{p.souhrn.veta} <span className="text-drobne text-tlum2">Shrnula AI z doložených záznamů{p.souhrn.aktualizovano ? `, ${kdyKratce(p.souhrn.aktualizovano, ted)}` : ""}.</span></p> : undefined}
          />
          <BoxVystrah v={d.vystrahy} kraj={d.kraj} ted={ted} />
          <BoxUdalosti radky={udalosti} ted={ted} />
          <BoxZivota kraj={d.klicKraje} radky={p.internet?.cerstve ? p.internet.radky : []} />
        </div>
        <div className="min-w-0 space-y-5">
          <BoxUredni u={d.uredni} ted={ted} />
          <BoxSluzeb p={d.sluzby} stavy={d.online.stavy} kdy={d.online.kdy} ted={ted} />
          <BoxPodvodu internet={p.internet} manipulace={p.manipulace} ted={ted} />
          <JakToVime snimek={d.snimek} ted={ted} />
        </div>
      </div>

      <Priprava priprava={p.priprava} ted={ted} />
      <KamDal />
      <div className="mt-10"><PartnerskyProstor umisteni="uvod" ted={ted} obal={false} /></div>
    </div>
  );
}
