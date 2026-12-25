"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { dlazdiceStavu } from "@/lib/uvod/stav-ceska";
import { DalsiDlazdice, PraveTed } from "./prave-ted";
import { NAZEV_NOVYCH, novychUdalosti, radkyNovych, type VyberNovych } from "@/lib/uvod/nove";
import { denSlovy, kdyKratce } from "@/lib/cas";
import type { SouhrnInternetu } from "@/lib/kyber-souhrn";
import type { PripravitTed } from "@/lib/priprava";
import type { SouhrnSituace } from "@/lib/souhrn-situace";
import type { CelkovyStav } from "@/lib/typy";
import type { MapaUvodu } from "@/lib/uvod/data-uvodu";
import { usePrehledDne, type VstupyPrehledu } from "@/lib/uvod/klient";
import type { UdalostFronty } from "@/lib/uvod/fronty";
import { stavTabule } from "@/lib/uvod/stav-tabule";
import { jeDulezity, jeKPrecteni, type RadkyUdalosti } from "@/lib/uvod/radky-typy";
import { HlavniZpravy, hlavniZpravy } from "./hlavni-zpravy";
import { API_URL } from "@/config/web";
import { JakJeUVas } from "./jak-je-u-vas";
import { KvizDenni } from "./kviz-denni";
import { OtazkaZOkoli, useHlaseni } from "./hlaseni-lidi";
import { OdMinula, useMinule } from "./od-minula";
import { VelkeKarty } from "./velke-karty";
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

  Pořadí od 24. 12. 2026 (provozovatelka: „nechceme působit jako další úřední
  web“): mapa a hlavní zprávy, pod nimi co dělat. Kdo přijde v nouzi, má nahoře
  červené tlačítko k pokynům; při mimořádném signálu jdou pokyny první samy.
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
  /** Kolik věcí mají seznamy zásob dohromady; seznamy samy do úvodu netahá. */
  veciDoma: number;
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
  const minule = useMinule();
  const zOkoli = useHlaseni();
  /* Klepnutí na počet nových událostí ukáže v seznamu právě je. */
  const [vyberNovych, setVyberNovych] = useState<VyberNovych | null>(null);
  const { ted } = d;
  const stari = stariPrehledu(p.prehled.snimek.beh.kdy, d.snimek.beh.kdy, ted);
  const tabule = useMemo(
    () => stavTabule({ udalosti: p.fronty, vystrahy: d.vystrahy, kraj: d.kraj?.nazev ?? null, uredni: d.uredni, sluzby: d.sluzby, nestanoveno: p.nestanoveno, stare: stari.stare, ted }),
    [p.fronty, p.nestanoveno, d.vystrahy, d.kraj, d.uredni, d.sluzby, stari.stare, ted],
  );
  const vystraha = d.vystrahy.moje.length > 0 || d.vystrahy.jinde.length > 0;
  const hlaseni = dlazdiceStavu(d.sluzby, d.uredni).filter((x) => x.druh === "sluzba" && (x.ton === "pozor" || x.ton === "vazne")).length;
  const nejnovejsi = [...p.udalosti.cesko, ...p.udalosti.evropa].filter((r) => jeDulezity(r) && jeKPrecteni(r)).map((r) => r.kdy ?? "").sort().at(-1) || null;
  const nove = stari.stare ? 0 : novychUdalosti(p.udalosti, ted);
  const zpravy = hlavniZpravy(p.udalosti, tabule.verdikt.udalost ? `/incident/${tabule.verdikt.udalost.slug}/` : null, 2);
  const mimoradne = Boolean(p.mimoradny && ted <= new Date(p.mimoradny.platiDo).getTime());
  const pokyny = <CoDelat kraj={d.klicKraje} onKraj={d.vyberKraj} dalsi={<DalsiDlazdice onNove={setVyberNovych} ted={ted} nove={nove} dulezite={stari.stare ? 0 : novychUdalosti(p.udalosti, ted, true)} sluzby={hlaseni} mapa={p.mapa} udalosti={p.fronty} />} />;
  const odMinula = <OdMinula radky={p.udalosti} ted={ted} stare={stari.stare} minule={minule} onNove={setVyberNovych} />;
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-4 pt-2.5 sm:px-6 sm:pt-5">
      <header className="mb-3 grid max-w-none items-center gap-x-6 gap-y-2.5 text-drobne text-tlum sm:mb-5 lg:grid-cols-12">
        <div className="lg:col-span-4"><h1 className="text-male font-bold text-inkoust">Přehled namísto paniky.</h1><p className="max-w-none"><span className="max-sm:hidden">{velkym(denSlovy(ted))}. </span>Soukromý web, ne státní. <Link href="/o-projektu/" data-mereni="Úvod: jak web vzniká" className="odkaz relative whitespace-nowrap after:absolute after:-inset-x-2 after:-inset-y-3">Jak vzniká</Link></p></div>
        <PraveTed ted={ted} tabule={tabule} sluzby={hlaseni} zpravy={nejnovejsi} />
      </header>
      <div className="max-lg:hidden">{odMinula}</div>

      <Pruhy d={d} stari={stari} mimoradny={p.mimoradny} />
      {/* Běžný den je první dění; když platí mimořádný signál, jdou první pokyny. */}
      {mimoradne && <div className="mb-14 sm:mb-[88px]">{pokyny}</div>}
      {/*
        Tři mezery a žádná jiná (24. 12. 2026, provozovatelka: „větší odsazení,
        když je sloupec či řádek za celou sekcí, stejně vyvážené“):
        12 px dlaždice v jedné skupině, 24/32 px skupiny v jedné části, 56/88 px
        mezi částmi. Sloupec vedle celé části má 32/64 px.
      */}
      <div className="space-y-14 sm:space-y-[88px]">
        {/* Na telefonu patří mapa, řádek se zprávou a pokyny k sobě; zprávy a odběr jsou až za nimi. */}
        <div className="max-lg:!mb-5">
          <Tabule nove={nove} onNove={setVyberNovych} zpravy={zpravy} d={d} stav={tabule} udalosti={p.fronty} mapa={p.mapa} stari={stari} />
          {p.souhrn.veta && <p className="mt-6 max-w-[90ch] sm:mt-8 max-lg:hidden text-male leading-relaxed text-inkoust">{p.souhrn.veta} <span className="text-drobne text-tlum">Shrnula AI z doložených záznamů{p.souhrn.aktualizovano ? `, ${kdyKratce(p.souhrn.aktualizovano, ted)}` : ""}.</span></p>}
          {/* Kotva vede ze sloupce ostatních stránek; bez výstrahy končí u počasí na tabuli. */}
          {!vystraha && <span id="vystrahy" className="block scroll-mt-[420px]" />}
        </div>
        <OtazkaZOkoli h={zOkoli} kraj={d.klicKraje} />
        {vystraha && <BoxVystrah v={d.vystrahy} kraj={d.kraj} ted={ted} />}
        {!mimoradne && pokyny}
        <div className="space-y-3 lg:hidden"><HlavniZpravy zpravy={zpravy} ted={ted} />{odMinula}</div>
        <VelkeKarty />
        {/* Důvod vrátit se zítra: jedna otázka denně a hlas z krajů bez psaní. Bez API zůstane kvíz sám. */}
        <div className={`grid gap-6 lg:gap-8 ${API_URL ? "lg:grid-cols-2" : ""}`}><KvizDenni ted={ted} /><JakJeUVas h={zOkoli} kraj={d.klicKraje} onKraj={d.vyberKraj} /></div>
        {/* Další, kvůli čemu web je: očištěné zprávy a vedle nich stav služeb a státu. */}
        <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0"><BoxUdalosti radky={p.udalosti} ted={ted} stari={stari} novych={nove} onNove={setVyberNovych} nove={vyberNovych && { nazev: NAZEV_NOVYCH[vyberNovych], radky: radkyNovych(p.udalosti, vyberNovych, ted, minule) }} /></div>
          <div className="min-w-0 space-y-14"><StavCeska d={d} /><BoxPodvodu internet={p.internet} manipulace={p.manipulace} ted={ted} /></div>
        </div>
        <Priprava priprava={p.priprava} celkem={p.veciDoma} ted={ted} />
        <KamDal />
      </div>
      <div className="mt-14 sm:mt-[88px] empty:hidden"><PartnerskyProstor umisteni="uvod" ted={ted} obal={false} /></div>
    </div>
  );
}
