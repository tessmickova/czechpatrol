import { jeDulezity, jeKPrecteni, type RadkyUdalosti } from "./radky-typy";

const DEN = 24 * 3_600_000;

/**
 * Číslo v kolečku u mapy a u zpráv: události z posledních 24 hodin, které jdou
 * v seznamu přečíst. Každá jednou, i když je v Česku i u hranic. Není to počet
 * nepřečtených: web si nepamatuje, co kdo četl. `jenDulezite` pro Důležité zprávy.
 */
export function novychUdalosti(r: RadkyUdalosti, ted: number, jenDulezite = false): number {
  const nove = [...r.cesko, ...r.evropa, ...r.hranice, ...r.more].filter((x) => {
    const stari = x.kdy ? ted - new Date(x.kdy).getTime() : -1;
    return stari >= 0 && stari <= DEN && jeKPrecteni(x) && (!jenDulezite || jeDulezity(x));
  });
  return new Set(nove.map((x) => x.klic)).size;
}

export const slovoNovych = (n: number): string => (n === 1 ? "nová událost" : n >= 2 && n <= 4 ? "nové události" : "nových událostí");
