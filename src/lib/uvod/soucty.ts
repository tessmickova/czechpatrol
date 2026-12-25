/*
  Anonymní součty po krajích (api/src/soucty.ts). Číslo je podíl odpovědí
  z tohoto webu, ne stav sítě ani průzkum; web to u mapy říká.
*/
export type DruhSouctu = "priprava";
export type SouctyKraje = Record<string, Record<string, number>>;
export interface Soucty { priprava: SouctyKraje }

export const OTAZKY_SOUCTU = {
  priprava: { nazev: "Vydržíte tři dny?", veta: "Bez proudu, vody z kohoutku a obchodů.", okno: "za poslední rok", moznosti: [{ klic: "ano", nazev: "Ano, vydržíme" }, { klic: "skoro", nazev: "Skoro, něco chybí" }, { klic: "ne", nazev: "Ne" }] },
} as const;

/** Podíl, který mapu barví: kolik lidí tři dny vydrží. */
export function podilKraje(o: Record<string, number> | undefined): { procent: number; celkem: number } | null {
  if (!o) return null;
  const celkem = Object.values(o).reduce((a, b) => a + b, 0);
  if (!celkem) return null;
  return { celkem, procent: Math.round((100 * (o.ano ?? 0)) / celkem) };
}

/** Kdy smí tentýž prohlížeč odpovědět znovu. Skutečnou brzdu drží server. */
export const ZNOVU_ZA = 30 * 86_400_000;
