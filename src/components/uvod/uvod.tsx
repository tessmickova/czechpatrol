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
import { Tabule } from "./tabule";
import { Znacka } from "../znacka";
import { BoxNovinek, BoxUdalosti } from "./udalosti";
import { BoxVystrah } from "./vystrahy";

/*
  Úvod jako přehled pro každého v Česku (22. 12. 2026, docs/DASHBOARD.md).

  Pořadí v kódu = pořadí na telefonu: tabule s novinkami, výstraha, služby
  v Česku, co mám dělat, příprava, podvody, další události. Odpovídá pořadí
  otázek: co se děje, týká se mě to, co s tím, a teprve potom zbytek zpráv.
  Na počítači jsou události vlevo, příprava vpravo a podvody přes celou šířku.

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
  const veVerdiktu = tabule.verdikt.udalost?.slug ?? null;
  const vystraha = d.vystrahy.moje.length > 0 || d.vystrahy.jinde.length > 0;
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-4 pt-2.5 sm:px-6 sm:pt-5">
      <header className="mb-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 sm:mb-4">
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {/* Na telefonu bez kolečka: totéž stojí o kus výš v hlavičce. */}
          <span aria-hidden className="shrink-0 max-sm:hidden"><Znacka velikost={44} tmave /></span>
          <div>
            <h1 className="text-[20px] font-bold leading-[1.1] tracking-[-0.03em] text-inkoust sm:text-[30px]">Přehled namísto paniky</h1>
            <p className="mt-0.5 text-drobne leading-snug text-tlum sm:text-male">Nezávislý web: co se děje v Česku a v Evropě<span className="max-sm:hidden"> a co s tím</span></p>
          </div>
        </div>
        <p className="text-male text-tlum max-sm:hidden">{velkym(denSlovy(ted))}</p>
      </header>

      <Tabule d={d} stav={tabule} udalosti={p.fronty} mapa={p.mapa} mimoradny={p.mimoradny} stari={stari} novinky={<BoxNovinek radky={p.udalosti} ted={ted} stari={stari} vynech={veVerdiktu} />} />
      {p.souhrn.veta && <p className="mt-4 max-w-[80ch] text-zaklad leading-snug text-inkoust">{p.souhrn.veta} <span className="text-drobne text-tlum">Shrnula AI z doložených záznamů{p.souhrn.aktualizovano ? `, ${kdyKratce(p.souhrn.aktualizovano, ted)}` : ""}.</span></p>}
      {/* Kotva vede ze sloupce ostatních stránek; bez výstrahy končí u počasí na tabuli. */}
      {vystraha ? <div className="mt-6"><BoxVystrah v={d.vystrahy} kraj={d.kraj} ted={ted} /></div> : <span id="vystrahy" className="block scroll-mt-[420px]" />}
      <div className="mt-9 sm:mt-12"><StavCeska d={d} /></div>
      <div className="mt-9 sm:mt-12"><CoDelat kraj={d.klicKraje} onKraj={d.vyberKraj} radky={p.internet?.cerstve ? p.internet.radky : []} /></div>
      <div className="mt-9 grid items-start gap-x-8 gap-y-9 sm:mt-12 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <div className="@container min-w-0 lg:col-start-2 lg:row-start-1"><Priprava priprava={p.priprava} ted={ted} /></div>
        <div className="@container min-w-0 lg:col-span-2 lg:row-start-2"><BoxPodvodu internet={p.internet} manipulace={p.manipulace} ted={ted} /></div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-1"><BoxUdalosti radky={p.udalosti} ted={ted} stari={stari} vynech={veVerdiktu} /></div>
      </div>
      <KamDal />
      <div className="mt-10 empty:hidden"><PartnerskyProstor umisteni="uvod" ted={ted} obal={false} /></div>
    </div>
  );
}
