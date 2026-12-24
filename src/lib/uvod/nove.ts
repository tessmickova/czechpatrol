import { jeDulezity, jeKPrecteni, type Radek, type RadkyUdalosti } from "./radky-typy";

const DEN = 24 * 3_600_000;

/** Co číslo počítá: poslední den, jen důležité z něj, nebo dobu od minulé návštěvy. */
export type VyberNovych = "den" | "dulezite" | "minule";
export const NAZEV_NOVYCH: Record<VyberNovych, string> = { den: "Nové za 24 hodin", dulezite: "Důležité za 24 hodin", minule: "Od vaší poslední návštěvy" };

/** Přesně ty zprávy, které číslo počítá, od nejnovější: klepnutí na číslo musí ukázat totéž (24. 12. 2026). */
export function radkyNovych(r: RadkyUdalosti, v: VyberNovych, ted: number, minule: number | null): Radek[] {
  return vyber(r, v === "minule" ? minule ?? ted - DEN : ted - DEN, ted, v === "dulezite");
}

/**
 * Číslo v kolečku u mapy a u zpráv: události z posledních 24 hodin, které jdou
 * v seznamu přečíst. Každá jednou, i když je v Česku i u hranic. Není to počet
 * nepřečtených: web si nepamatuje, co kdo četl. `jenDulezite` pro Důležité zprávy.
 */
export function novychUdalosti(r: RadkyUdalosti, ted: number, jenDulezite = false): number {
  return vyber(r, ted - DEN, ted, jenDulezite).length;
}

/** Kolik událostí přibylo od dané chvíle; starší než měsíc web na úvodu nemá. */
export const udalostiOd = (r: RadkyUdalosti, od: number, ted: number): number => vyber(r, od, ted, false).length;

function vyber(r: RadkyUdalosti, od: number, ted: number, jenDulezite: boolean): Radek[] {
  const nove = [...r.cesko, ...r.evropa, ...r.hranice, ...r.more].filter((x) => {
    const kdy = x.kdy ? new Date(x.kdy).getTime() : NaN;
    return kdy <= ted && kdy >= od && jeKPrecteni(x) && (!jenDulezite || jeDulezity(x));
  });
  return [...new Map(nove.map((x) => [x.klic, x])).values()].sort((a, b) => (b.kdy ?? "").localeCompare(a.kdy ?? ""));
}

export const slovoNovych = (n: number): string => (n === 1 ? "nová událost" : n >= 2 && n <= 4 ? "nové události" : "nových událostí");
