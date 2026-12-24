/*
  Anonymní součty po krajích (api/src/soucty.ts). Číslo je podíl odpovědí
  z tohoto webu, ne stav sítě ani průzkum; web to u mapy říká.
*/
export type DruhSouctu = "stav" | "priprava";
export type SouctyKraje = Record<string, Record<string, number>>;
export interface Soucty { stav: SouctyKraje; priprava: SouctyKraje }

export const OTAZKY_SOUCTU = {
  stav: { nazev: "Jak je u vás?", veta: "Co teď hlásí lidé z jednotlivých krajů.", okno: "za poslední 3 hodiny", moznosti: [{ klic: "klid", nazev: "Všechno funguje" }, { klic: "proud", nazev: "Nejde proud" }, { klic: "sit", nazev: "Nejde signál nebo internet" }, { klic: "voda", nazev: "Neteče voda" }] },
  priprava: { nazev: "Vydržíte tři dny?", veta: "Bez proudu, vody z kohoutku a obchodů.", okno: "za poslední rok", moznosti: [{ klic: "ano", nazev: "Ano, vydržíme" }, { klic: "skoro", nazev: "Skoro, něco chybí" }, { klic: "ne", nazev: "Ne" }] },
} as const;

/** Podíl, který mapu barví: u stavu kolik lidí hlásí potíž, u přípravy kolik jich tři dny vydrží. */
export function podilKraje(druh: DruhSouctu, o: Record<string, number> | undefined): { procent: number; celkem: number } | null {
  if (!o) return null;
  const celkem = Object.values(o).reduce((a, b) => a + b, 0);
  if (!celkem) return null;
  return { celkem, procent: Math.round((100 * (druh === "stav" ? celkem - (o.klid ?? 0) : (o.ano ?? 0))) / celkem) };
}

/** Kdy smí tentýž prohlížeč odpovědět znovu. Skutečnou brzdu drží server. */
export const ZNOVU_ZA: Record<DruhSouctu, number> = { stav: 3 * 3_600_000, priprava: 30 * 86_400_000 };
