"use client";

import { useMemo } from "react";
import { denSlovy, kdyKratce } from "@/lib/cas";
import type { SouhrnInternetu } from "@/lib/kyber-souhrn";
import type { PripravitTed } from "@/lib/priprava";
import type { SouhrnSituace } from "@/lib/souhrn-situace";
import type { CelkovyStav } from "@/lib/typy";
import type { MapaUvodu } from "@/lib/uvod/data-uvodu";
import { usePrehledDne, type VstupyPrehledu } from "@/lib/uvod/klient";
import type { UdalostFronty } from "@/lib/uvod/fronty";
import { stavTabule } from "@/lib/uvod/stav-tabule";
import type { RadkyUdalosti } from "@/lib/uvod/radky-typy";
import { PartnerskyProstor } from "../partnersky-prostor";
import { KamDal } from "./kam-dal";
import { CoDelat } from "./co-delat";
import { BoxPodvodu, type ManipulaceVstup } from "./podvody";
import { Priprava } from "./priprava";
import { StavCeska } from "./stav-ceska";
import { Pruhy, Tabule } from "./tabule";
import { BoxUdalosti } from "./udalosti";
import { BoxVystrah } from "./vystrahy";

/*
  Úvod jako přehled pro každého v Česku (22. 12. 2026, docs/DASHBOARD.md).

  Pořadí od 24. 12. 2026 (provozovatelka): co dělat podle úřadů, další tipy,
  pod nimi mapa a zbytek. Kdo přijde v nouzi, nesmí návod hledat pod mapou.
  Nad vším stojí jen pruhy: starý přehled a vyhlášené opatření.

  Zprávy mají jediné místo (24. 12. 2026, provozovatelka: „Co je nového“ pod
  tabulí nesedělo, lépe tam byly ikonky služeb). Dvě sekce zpráv v různém
  zarovnání se četly jako dva weby.

  Nahoře stojí motto, ne „Bezpečnostní hlídka“: web nikoho nehlídá ani
  nevyzývá, dává přehled (23. 12. 2026, provozovatelka). „Nezávislý“ je v první
  větě proto, aby si web nikdo nespletl se státním.

  Výstrahy, úřední stav a služby počítá společný hook (src/lib/uvod/klient.ts),
  stejný jako pro postranní sloupec ostatních stránek.
*/
export interface PropsUvodu {
  prehled: VstupyPrehledu;
  /** Doložené události za 14 dní pro fronty a mapu. */
  fronty: UdalostFronty[];
  /** Obrysy zemí, které mají na mapě co ukázat. */
  mapa: MapaUvodu;
  /** Ověřených případů je málo na to, aby prázdná tabule znamenala klid. */
  nestanoveno: boolean;
  /** Mimořádný signál vyhodnocený redakcí, když platí. */
  mimoradny: CelkovyStav["mimoradny"];
  /** Hotový výběr řádků; seskupuje se při sestavení webu (src/lib/uvod/udalosti-uvodu.ts). */
  udalosti: RadkyUdalosti;
  internet?: SouhrnInternetu;
  priprava?: PripravitTed;
  souhrn: SouhrnSituace;
  manipulace: ManipulaceVstup | null;
}

/** Hodnocení se přepočítává nejvýš po dni (sber/hodnoceni.ts); s rezervou na noční výpadek. */
const STARE_PO_MS = 30 * 3_600_000;

/**
 * Ke kdy jsou data na stránce. Výstrahy a úřední stav si stránka dotahuje po
 * pěti minutách, ale fronty, mapa a události jsou z doby sestavení: karta
 * otevřená přes noc by jinak psala dnešní čas nad včerejší události. Platí
 * proto starší z obou časů.
 *
 * Sběr běží každou půlhodinu. Přehled starší než den tedy znamená, že se
 * k nám čtenář nedostal, ne že se nic nestalo.
 */
export function stariPrehledu(sestaveni: string | null, snimek: string | null, ted: number): { stare: boolean; kdy: string | null } {
  const casy = [sestaveni, snimek].map((x) => (x ? new Date(x).getTime() : 0));
  const kdy = Math.min(...casy);
  return { stare: ted - kdy > STARE_PO_MS, kdy: kdy ? new Date(kdy).toISOString() : null };
}

const velkym = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function Uvod(p: PropsUvodu) {
  const d = usePrehledDne(p.prehled);
  const { ted } = d;
  const stari = stariPrehledu(p.prehled.snimek.beh.kdy, d.snimek.beh.kdy, ted);
  const tabule = useMemo(
    () => stavTabule({ udalosti: p.fronty, vystrahy: d.vystrahy, kraj: d.kraj?.nazev ?? null, uredni: d.uredni, sluzby: d.sluzby, nestanoveno: p.nestanoveno, stare: stari.stare, ted }),
    [p.fronty, p.nestanoveno, d.vystrahy, d.kraj, d.uredni, d.sluzby, stari.stare, ted],
  );
  const vystraha = d.vystrahy.moje.length > 0 || d.vystrahy.jinde.length > 0;
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-4 pt-2.5 sm:px-6 sm:pt-5">
      <header className="mb-4 flex max-w-none flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-male text-tlum sm:mb-7">
        <div className="flex flex-wrap items-baseline gap-x-2"><h1 className="text-male font-bold text-inkoust">Přehled namísto paniky.</h1><p className="max-w-none max-sm:hidden">Nezávislý web: co se děje v Česku a v Evropě a co s tím.</p></div>
        <p className="max-sm:hidden">{velkym(denSlovy(ted))}</p>
      </header>

      <Pruhy d={d} stari={stari} mimoradny={p.mimoradny} />
      <CoDelat kraj={d.klicKraje} onKraj={d.vyberKraj} />
      {/* Všechny části mají stejný rozestup i stejné dlaždice (sekce.tsx). */}
      <div className="mt-12 space-y-12 sm:mt-16 sm:space-y-16">
        <Priprava priprava={p.priprava} ted={ted} />
        <div>
          <Tabule d={d} stav={tabule} udalosti={p.fronty} mapa={p.mapa} stari={stari} />
          {p.souhrn.veta && <p className="mt-8 max-w-[80ch] text-zaklad leading-relaxed text-inkoust">{p.souhrn.veta} <span className="text-drobne text-tlum">Shrnula AI z doložených záznamů{p.souhrn.aktualizovano ? `, ${kdyKratce(p.souhrn.aktualizovano, ted)}` : ""}.</span></p>}
          {/* Kotva vede ze sloupce ostatních stránek; bez výstrahy končí u počasí na tabuli. */}
          {!vystraha && <span id="vystrahy" className="block scroll-mt-[420px]" />}
        </div>
        {vystraha && <BoxVystrah v={d.vystrahy} kraj={d.kraj} ted={ted} />}
        <StavCeska d={d} />
        <div className="grid items-start gap-x-4 gap-y-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8 lg:pr-8"><BoxUdalosti radky={p.udalosti} ted={ted} stari={stari} /></div>
          <div className="min-w-0 space-y-12 lg:sticky lg:top-[100px] lg:col-span-4"><BoxPodvodu internet={p.internet} manipulace={p.manipulace} ted={ted} /><KamDal /></div>
        </div>
      </div>
      <div className="mt-10 empty:hidden"><PartnerskyProstor umisteni="uvod" ted={ted} obal={false} /></div>
    </div>
  );
}
