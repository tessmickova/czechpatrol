import { vstupujeDoHodnoceni } from "../vstup-hodnoceni";
import { ZDROJE } from "../../../sber/zdroje";
import { kdyZjisteno } from "../agregace";
import { incidenty, nato, pravniStav, provoz } from "../data";
import { aktivniVypadek } from "../vypadky-uradu";
import type { NatoPolozka, PravniPolozka, Zdroj } from "../typy";
import { KONFIGURACE_CERSTVOSTI, snimekPrehledu } from "../prehled/data";
import { jeZadrzeni, morePodleTextu, neovereneNaMape, type NeoverenaZnacka } from "./mapa-neoverene";
import type { RadkyUdalosti } from "./radky-typy";
import { frontyUdalosti, vOkneFront, zemeNaMape, type UdalostFronty } from "./fronty";
import mapaEvropy from "./mapa-evropy.json";
import type { VstupyPrehledu } from "./klient";
import { jeVyreseno, trvaVCesku } from "../zivotni-cyklus";
import { otazkyUdalosti, vCeskuDopadlo } from "../otazky";
import type { KlicSluzby, SluzbaVstup, SouvislostVstup, VypadekVstup } from "./sluzby-uvodu";
import type { SkupinaUredni, UredniVstup } from "./uredni";

/*
  Vstupy úvodu z dat — jen na serveru (při sestavení). Do prohlížeče jde
  hotový malý výtah; závěry se počítají až tam se skutečným časem
  (uredni.ts, sluzby-uvodu.ts), aby stránka z mezipaměti netvrdila staré.
*/
const zdrojePolozky = (klic: string): string[] => ZDROJE.filter((z) => (z.tyka as readonly string[] | undefined)?.includes(klic)).map((z) => z.klic);

/*
  Jen to, na co se lidé ptají, v pořadí, v jakém se ptají. Mimořádná schůze
  Parlamentu, pohotovost NATO, evakuace a východní křídlo jsou ukazatele pro
  hodnocení, ne odpověď pro občana; zůstávají v datech a v Analýzách.
*/
const PRAVNI: { klic: string; nazev: string; skupina: SkupinaUredni }[] = [
  { klic: "nouzovy-stav", nazev: "Nouzový stav", skupina: "vyhlaseni" },
  { klic: "mobilizace", nazev: "Mobilizace", skupina: "vyhlaseni" },
  { klic: "stav-ohrozeni", nazev: "Stav ohrožení státu", skupina: "vyhlaseni" },
  { klic: "valecny-stav", nazev: "Válečný stav", skupina: "vyhlaseni" },
  { klic: "vycestovani", nazev: "Omezení vycestování z Česka", skupina: "omezeni" },
  { klic: "hranice", nazev: "Uzavření hranic", skupina: "omezeni" },
];
const NATO: { klic: string; nazev: string }[] = [
  { klic: "clanek-4", nazev: "Článek 4 NATO: společné porady" },
  { klic: "clanek-5", nazev: "Článek 5 NATO: společná obrana" },
];

const odkazNa = (zdroje: Zdroj[] | undefined) => {
  const z = zdroje?.find((x) => x.primarni) ?? zdroje?.[0];
  return z ? { nazev: z.nazev, url: z.url } : null;
};

export function uredniVstup(): UredniVstup[] {
  const pravni = new Map(pravniStav().polozky.map((p: PravniPolozka) => [p.klic, p]));
  const aliance = new Map(nato().polozky.map((p: NatoPolozka) => [p.klic, p]));
  return [
    ...PRAVNI.flatMap((d) => {
      const p = pravni.get(d.klic);
      /* Co platí, může být i to, co v seznamu běžně nestojí — viz níž. */
      return p ? [{ klic: d.klic, nazev: d.nazev, skupina: d.skupina, plati: p.plati, coToJe: p.vysvetleni, pravniZaklad: p.pravniZaklad ?? null, zdroje: zdrojePolozky(d.klic), odkaz: odkazNa(p.zdroje) }] : [];
    }),
    ...NATO.flatMap((d) => {
      const p = aliance.get(d.klic);
      return p ? [{ klic: d.klic, nazev: d.nazev, skupina: "nato" as const, plati: p.aktivni, coToJe: p.vysvetleni, pravniZaklad: null, zdroje: zdrojePolozky(d.klic), odkaz: odkazNa(p.zdroje) }] : [];
    }),
    /* Ukazatel mimo seznam se objeví, jakmile začne platit: vyhlášené nesmí zůstat skryté. */
    ...pravniStav().polozky.filter((p) => p.plati === true && !PRAVNI.some((d) => d.klic === p.klic)).map((p) => ({ klic: p.klic, nazev: p.nazev, skupina: "vyhlaseni" as const, plati: p.plati, coToJe: p.vysvetleni, pravniZaklad: p.pravniZaklad ?? null, zdroje: zdrojePolozky(p.klic), odkaz: odkazNa(p.zdroje) })),
    ...nato().polozky.filter((p) => p.aktivni === true && !NATO.some((d) => d.klic === p.klic)).map((p) => ({ klic: p.klic, nazev: p.nazev, skupina: "nato" as const, plati: p.aktivni, coToJe: p.vysvetleni, pravniZaklad: null, zdroje: zdrojePolozky(p.klic), odkaz: odkazNa(p.zdroje) })),
  ];
}

const SLUZBY: { klic: KlicSluzby; provoz: string | null; nazev: string; veVete: string; ikona: SluzbaVstup["ikona"] }[] = [
  { klic: "elektrina", provoz: "elektrina", nazev: "Elektřina", veVete: "elektřina", ikona: "elektrina" },
  { klic: "plyn", provoz: "plyn", nazev: "Plyn", veVete: "plyn", ikona: "plyn" },
  { klic: "banky", provoz: "banky", nazev: "Banky a hotovost", veVete: "banky", ikona: "banky" },
  { klic: "komunikace", provoz: "komunikace", nazev: "Mobilní síť a internet", veVete: "mobilní sítě", ikona: "komunikace" },
  { klic: "palivo", provoz: "palivo", nazev: "Palivo", veVete: "palivo", ikona: "palivo" },
  { klic: "doprava", provoz: "hranice", nazev: "Doprava", veVete: "doprava", ikona: "hranice" },
  { klic: "skoly", provoz: "bezny-zivot", nazev: "Školy a běžný provoz", veVete: "školy", ikona: "skoly" },
  { klic: "urady", provoz: null, nazev: "Úřady a státní portály", veVete: "úřady", ikona: "dokument" },
];

export function sluzbyVstup(): SluzbaVstup[] {
  const podle = new Map(provoz().polozky.map((p) => [p.klic, p]));
  return SLUZBY.map((d) => {
    const p = d.provoz ? podle.get(d.provoz) : undefined;
    return {
      klic: d.klic, nazev: d.nazev, veVete: d.veVete, ikona: d.ikona,
      stav: d.provoz ? p?.stav ?? "bez-zdroje" : "bezny",
      detail: d.klic === "doprava"
        ? "Sledujeme mimořádná dopravní omezení celostátního rozsahu. Dopravní nehody a uzavírky tu nejsou."
        : p?.detail ?? "Výpadky úřadů a státních portálů, které úřady samy ohlásily.",
      zdroje: d.provoz ? zdrojePolozky(d.provoz) : [],
      odkazy: (p?.zdroje ?? []).filter((z) => z.url.startsWith("https://")).slice(0, 2).map((z) => ({ nazev: z.nazev, url: z.url })),
    };
  });
}

export function vypadekVstup(): VypadekVstup | null {
  const u = aktivniVypadek();
  return u ? { aktualizovano: u.aktualizovano, popis: u.popis, omezene: u.celostatni.filter((c) => c.stav === "omezeno" || c.stav === "nefunguje").map((c) => c.nazev) } : null;
}

/** Zveřejněné záznamy, které člověk výslovně navázal na službu. Vyřešená událost službu neomezuje, i když se dál vyšetřuje. */
export function souvislostiVstup(): SouvislostVstup[] {
  return incidenty()
    .filter((i) => i.sluzby?.length && i.stav !== "uzavreno" && !jeVyreseno(i.prubehVCesku) && i.overeni !== "neovereno")
    .map((i) => ({ sluzby: i.sluzby as KlicSluzby[], titulek: i.kratkyTitulek || i.titulek, kam: `/incident/${i.slug}/`, kdy: i.aktualizovano ?? i.datumZjisteni ?? i.datumUdalosti, popis: i.sluzbyPopis }));
}

/**
 * Doložené události pro fronty a mapu. Tatáž množina, ze které se počítá
 * celková úroveň; do prohlížeče jde jen výtah, okno 14 dní hlídá i on.
 */
export function udalostiFront(ted: number): UdalostFronty[] {
  return incidenty()
    /* Starší událost jde do prohlížeče jen tehdy, když její dopady v Česku doloženě trvají; míru ani mapu nezvedne. */
    .filter((i) => vstupujeDoHodnoceni(i) && (vOkneFront(kdyZjisteno(i), ted) || trvaVCesku(i.prubehVCesku, ted)))
    .map((i) => {
      const zasahlo = i.zasazeneZeme ?? [];
      const titulek = i.kratkyTitulek || i.titulek;
      return {
        slug: i.slug, titulek, kodZeme: i.kodZeme, zeme: i.zeme, kdy: kdyZjisteno(i), stalo: i.datumUdalosti, uroven: i.zavaznost,
        fronty: frontyUdalosti({ kategorie: i.kategorie, titulek, sluzby: i.sluzby }),
        vCesku: vCeskuDopadlo(i),
        ...(jeZadrzeni(titulek) ? { zadrzeni: true } : {}),
        ...(vCeskuDopadlo(i) ? { otazka: otazkyUdalosti(i)[0] } : {}),
        ...(i.prubehVCesku ? { prubeh: i.prubehVCesku } : {}),
        zasahlo: [...new Set([i.kodZeme, ...zasahlo])],
        ...(i.kodZeme === "RU" && /kaliningrad/i.test(i.zeme) ? { misto: "KGD" } : {}),
        /* Lodě zasažené v Černém moři nejsou událost na území země, která je hlásí. */
        ...(moreUdalosti(i) ? { misto: moreUdalosti(i)! } : {}),
        ...(i.kodZeme !== "CZ" && zasahlo.includes("CZ") ? { dopad: i.fakta.find((f) => /^V Česku\b/.test(f)) } : {}),
      };
    })
    .filter((u) => u.fronty.length > 0);
}

const moreUdalosti = (i: { titulek: string; zeme: string }) => morePodleTextu(`${i.titulek} ${i.zeme}`);

export interface MapaUvodu { sirka: number; vyska: number; zeme: Record<string, { d?: string; znacka?: number[] }>; neoverene: NeoverenaZnacka[] }

/**
 * Z mapy jen země, které mají co rozsvítit; podklad je samostatný obrázek
 * (public/mapa-evropy.svg). Ukrajina jde vždycky: je na ní válka, a i když
 * v okně nemáme její událost, prázdná mapa vedle Česka by to zamlčela.
 */
export function mapaUvodu(udalosti: readonly UdalostFronty[], radky: RadkyUdalosti, ted: number): MapaUvodu {
  const vse = { ...mapaEvropy.zeme, ...mapaEvropy.mista } as Record<string, { d?: string; znacka?: number[] }>;
  const kody = new Set(["CZ", "UA", "VALKA", ...zemeNaMape(udalosti, ted).map((z) => z.kod)]);
  const neoverene = neovereneNaMape(radky, kody, (k) => Boolean(vse[k]?.znacka), ted);
  return { sirka: mapaEvropy.sirka, vyska: mapaEvropy.vyska, zeme: { ...Object.fromEntries([...kody].filter((k) => vse[k]).map((k) => [k, vse[k]])), ...Object.fromEntries(neoverene.map((n) => [n.kod, { znacka: vse[n.kod].znacka }])) }, neoverene };
}

/** Všechno, co potřebuje usePrehledDne: úvod i postranní sloupec ostatních stránek. */
export function vstupyPrehledu(ted: number): VstupyPrehledu {
  return {
    ted,
    snimek: snimekPrehledu(new Date(ted).toISOString()),
    konfigurace: KONFIGURACE_CERSTVOSTI,
    uredni: uredniVstup(),
    sluzby: sluzbyVstup(),
    vypadek: vypadekVstup(),
    souvislosti: souvislostiVstup(),
  };
}
