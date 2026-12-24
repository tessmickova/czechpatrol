import { jeDulezity, jeKPrecteni, type RadkyUdalosti } from "./radky-typy";

const DEN = 24 * 3_600_000;

/**
 * Číslo v kolečku u mapy a u zpráv: události z posledních 24 hodin, které jdou
 * v seznamu přečíst. Každá jednou, i když je v Česku i u hranic. Není to počet
 * nepřečtených: web si nepamatuje, co kdo četl. `jenDulezite` pro Důležité zprávy.
 */
export function novychUdalosti(r: RadkyUdalosti, ted: number, jenDulezite = false): number {
  return pocet(r, ted - DEN, ted, jenDulezite);
}

/** Kolik událostí přibylo od dané chvíle; starší než měsíc web na úvodu nemá. */
export const udalostiOd = (r: RadkyUdalosti, od: number, ted: number): number => pocet(r, od, ted, false);

function pocet(r: RadkyUdalosti, od: number, ted: number, jenDulezite: boolean): number {
  const nove = [...r.cesko, ...r.evropa, ...r.hranice, ...r.more].filter((x) => {
    const kdy = x.kdy ? new Date(x.kdy).getTime() : NaN;
    return kdy <= ted && kdy >= od && jeKPrecteni(x) && (!jenDulezite || jeDulezity(x));
  });
  return new Set(nove.map((x) => x.klic)).size;
}

export const slovoNovych = (n: number): string => (n === 1 ? "nová událost" : n >= 2 && n <= 4 ? "nové události" : "nových událostí");
