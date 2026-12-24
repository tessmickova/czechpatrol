"use client";

import { useMemo } from "react";
import { dlazdiceStavu } from "@/lib/uvod/stav-ceska";
import { Piktogram, type NazevPiktogramu } from "../piktogram";
import s from "./tabule.module.css";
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

/**
 * Živý stav hned nahoře (24. 12. 2026, provozovatelka: „nesmí zapadnout další
 * funkce webu, mapa, monitoring a zprávy“). Čtyři odkazy na části stránky,
 * každý rovnou řekne, jak na tom je. Nic nového netvrdí, jen opakuje stav části.
 */
function PraveTed({ ted, tabule, sluzby, zpravy }: { ted: number; tabule: ReturnType<typeof stavTabule>; sluzby: number; zpravy: string | null }) {
  const { verdikt, pocasi } = tabule;
  const cile: { kam: string; pikto: NazevPiktogramu; nazev: string; stav: string; barva: string }[] = [
    { kam: "#dnes", pikto: "globus", nazev: "Mapa", stav: verdikt.mira ? `Česko: ${verdikt.mira.slovo}` : "situace v Evropě", barva: verdikt.pasmo ? s[verdikt.pasmo] : s.zadna },
    { kam: "#udalosti", pikto: "bublina", nazev: "Zprávy", stav: zpravy ? kdyKratce(zpravy, ted) : "bez politiky", barva: s.zadna },
    { kam: "#sluzby", pikto: "blesk", nazev: "Služby", stav: sluzby ? `${sluzby} hlášení` : "bez hlášení", barva: sluzby ? s.zluta : s.zadna },
    { kam: tabule.pocasi.bod ? "#vystrahy" : "#dnes", pikto: "mrak", nazev: "Počasí", stav: pocasi.slovo, barva: pocasi.pasmo ? s[pocasi.pasmo] : s.zadna },
  ];
  return (
    <nav aria-label="Právě teď" className="lg:col-span-8">
      <ul className="bez-stropu grid grid-cols-2 gap-2 sm:grid-cols-4">
        {cile.map((c) => (
          <li key={c.nazev}>
            <a href={c.kam} data-mereni={`Právě teď: ${c.nazev}`} className={`${s.app} ${s.radek} ${s.zivy} ${c.barva} ${c.barva === s.zadna ? s.klidna : s.hlasi}`}>
              <Piktogram nazev={c.pikto} trida="h-7 w-7 shrink-0" />
              <span className="min-w-0"><span className="block text-male font-bold leading-tight text-inkoust">{c.nazev}</span><span className={`block truncate text-[13px] leading-tight ${c.barva === s.zadna ? "text-tlum" : `font-semibold ${s.slovo}`}`}>{c.stav}</span></span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Uvod(p: PropsUvodu) {
  const d = usePrehledDne(p.prehled);
  const { ted } = d;
  const stari = stariPrehledu(p.prehled.snimek.beh.kdy, d.snimek.beh.kdy, ted);
  const tabule = useMemo(
    () => stavTabule({ udalosti: p.fronty, vystrahy: d.vystrahy, kraj: d.kraj?.nazev ?? null, uredni: d.uredni, sluzby: d.sluzby, nestanoveno: p.nestanoveno, stare: stari.stare, ted }),
    [p.fronty, p.nestanoveno, d.vystrahy, d.kraj, d.uredni, d.sluzby, stari.stare, ted],
  );
  const vystraha = d.vystrahy.moje.length > 0 || d.vystrahy.jinde.length > 0;
  const hlaseni = dlazdiceStavu(d.sluzby, d.uredni).filter((x) => x.druh === "sluzba" && (x.ton === "pozor" || x.ton === "vazne")).length;
  const nejnovejsi = [...p.udalosti.cesko, ...p.udalosti.evropa].map((r) => r.kdy ?? "").sort().at(-1) || null;
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-4 pt-2.5 sm:px-6 sm:pt-5">
      <header className="mb-4 grid max-w-none items-center gap-x-6 gap-y-2.5 text-drobne text-tlum sm:mb-5 lg:grid-cols-12">
        <div className="lg:col-span-4"><h1 className="text-male font-bold text-inkoust">Přehled namísto paniky.</h1><p className="max-w-none max-sm:hidden">{velkym(denSlovy(ted))}. Nezávislý web, ne státní.</p></div>
        <PraveTed ted={ted} tabule={tabule} sluzby={hlaseni} zpravy={nejnovejsi} />
      </header>

      <Pruhy d={d} stari={stari} mimoradny={p.mimoradny} />
      <CoDelat kraj={d.klicKraje} onKraj={d.vyberKraj} />
      {/* Všechny části mají stejný rozestup i stejné dlaždice (sekce.tsx). */}
      <div className="mt-8 space-y-9 sm:mt-10 sm:space-y-12">
        <div>
          <Tabule d={d} stav={tabule} udalosti={p.fronty} mapa={p.mapa} stari={stari} />
          {p.souhrn.veta && <p className="mt-5 max-w-[90ch] text-male leading-relaxed text-inkoust">{p.souhrn.veta} <span className="text-drobne text-tlum">Shrnula AI z doložených záznamů{p.souhrn.aktualizovano ? `, ${kdyKratce(p.souhrn.aktualizovano, ted)}` : ""}.</span></p>}
          {/* Kotva vede ze sloupce ostatních stránek; bez výstrahy končí u počasí na tabuli. */}
          {!vystraha && <span id="vystrahy" className="block scroll-mt-[420px]" />}
        </div>
        {vystraha && <BoxVystrah v={d.vystrahy} kraj={d.kraj} ted={ted} />}
        {/* Hned pod mapou to, kvůli čemu web je: očištěné zprávy a vedle nich stav služeb a státu. */}
        <div className="grid items-start gap-x-4 gap-y-9 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8 lg:pr-8"><BoxUdalosti radky={p.udalosti} ted={ted} stari={stari} /></div>
          <div className="min-w-0 space-y-8 lg:col-span-4"><StavCeska d={d} /><BoxPodvodu internet={p.internet} manipulace={p.manipulace} ted={ted} /></div>
        </div>
        <Priprava priprava={p.priprava} ted={ted} />
        <KamDal />
      </div>
      <div className="mt-10 empty:hidden"><PartnerskyProstor umisteni="uvod" ted={ted} obal={false} /></div>
    </div>
  );
}
