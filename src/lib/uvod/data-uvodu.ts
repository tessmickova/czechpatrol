import { ZDROJE } from "../../../sber/zdroje";
import { incidenty, nato, pravniStav, provoz } from "../data";
import { aktivniVypadek } from "../vypadky-uradu";
import type { NatoPolozka, PravniPolozka, Zdroj } from "../typy";
import { KONFIGURACE_CERSTVOSTI, snimekPrehledu } from "../prehled/data";
import type { VstupyPrehledu } from "./klient";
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
  { klic: "vycestovani", nazev: "Vycestování z Česka", skupina: "omezeni" },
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
  { klic: "urady", provoz: null, nazev: "Úřady a státní portály", veVete: "státní portály", ikona: "dokument" },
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
    };
  });
}

export function vypadekVstup(): VypadekVstup | null {
  const u = aktivniVypadek();
  return u ? { aktualizovano: u.aktualizovano, omezene: u.celostatni.filter((c) => c.stav === "omezeno" || c.stav === "nefunguje").map((c) => c.nazev) } : null;
}

/** Zveřejněné záznamy, které člověk výslovně navázal na službu. */
export function souvislostiVstup(): SouvislostVstup[] {
  return incidenty()
    .filter((i) => i.sluzby?.length && i.stav !== "uzavreno" && i.overeni !== "neovereno")
    .map((i) => ({ sluzby: i.sluzby as KlicSluzby[], titulek: i.kratkyTitulek || i.titulek, kam: `/incident/${i.slug}/`, kdy: i.aktualizovano ?? i.datumZjisteni ?? i.datumUdalosti }));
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
