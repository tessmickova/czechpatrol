import data from "../../data/vypadky-uradu.json";
import { KRAJE } from "@/config/web";

/*
  Výpadky úřadů (11. 12. 2026, provozovatelka: „kraje a počty zasažených
  měst a úřadů, kompletní seznam, přehledně, s řešením, které úřad nabízí,
  nebo krizovým kontaktem — služba občanům“).

  Data plní člověk (data/vypadky-uradu.json): každý úřad jen s odkazem na
  vlastní oznámení nebo na zprávu, která ho jmenuje. Seznam úřadů je výčet
  těch, které výpadek ohlásily — ne úplný: celostátní výpadek platí všude
  a stránka to říká nahlas.
*/
export type StavVypadku = "nefunguje" | "omezeno" | "obnoveno" | "nejasne";
export interface ZdrojVypadku { nazev: string; url: string; uredni?: boolean }
export interface CelostatniVypadek { klic: string; nazev: string; stav: StavVypadku; kde: string; coDelat: string; zdroje: ZdrojVypadku[] }
export interface UradVypadek { obec: string; urad: string; kraj: string; stav: StavVypadku; coNejde: string; kontakt: string | null; ohlaseno: string; zdroj: ZdrojVypadku }
export interface KontaktVypadku { nazev: string; telefon: string; doba?: string; zdroj: ZdrojVypadku }
export interface UdalostVypadku {
  klic: string;
  nazev: string;
  /** Jedna věta do boxu na úvodu. */
  kratce: string;
  /** Do dlaždice Úřady na úvodu: co je omezené, dvěma slovy a jednou větou. */
  popis?: { slovo: string; veta: string };
  od: string;
  stav: "probiha" | "skoncila";
  aktualizovano: string;
  shrnuti: string;
  kontakt: KontaktVypadku | null;
  celostatni: CelostatniVypadek[];
  urady: UradVypadek[];
  zdroje: ZdrojVypadku[];
}

export const NAZVY_STAVU: Record<StavVypadku, string> = {
  nefunguje: "nefunguje",
  omezeno: "omezeno",
  obnoveno: "obnoveno",
  nejasne: "ověřte u úřadu",
};

export function udalostiVypadku(): UdalostVypadku[] {
  return (data as unknown as { udalosti: UdalostVypadku[] }).udalosti;
}

/** Probíhající výpadek, nejnovější první. Bez něj se box na úvodu neukazuje. */
export function aktivniVypadek(): UdalostVypadku | null {
  return udalostiVypadku().filter((u) => u.stav === "probiha").sort((a, b) => b.od.localeCompare(a.od))[0] ?? null;
}

/** Bez aktualizace déle než 14 dní: pořád poslední známý stav, ale ne „teď“. Stejná lhůta jako na úvodu (sluzby-uvodu.ts). */
export const jeStaryVypadek = (u: Pick<UdalostVypadku, "aktualizovano">, ted = Date.now()): boolean => ted - new Date(u.aktualizovano).getTime() > 14 * 86_400_000;

/** Všech 14 krajů v obvyklém pořadí, ke každému úřady, které výpadek ohlásily. */
export function podleKraju(u: UdalostVypadku): { kraj: string; urady: UradVypadek[] }[] {
  return KRAJE.map((kraj) => ({ kraj, urady: u.urady.filter((x) => x.kraj === kraj).sort((a, b) => a.obec.localeCompare(b.obec, "cs")) }));
}

/** Co nejde, první; co už zase funguje, na konec. */
const PORADI_STAVU: StavVypadku[] = ["nefunguje", "omezeno", "nejasne", "obnoveno"];
export const podleStavu = (c: readonly CelostatniVypadek[]): CelostatniVypadek[] => [...c].sort((a, b) => PORADI_STAVU.indexOf(a.stav) - PORADI_STAVU.indexOf(b.stav));

export function pocetKraju(u: UdalostVypadku): number {
  return new Set(u.urady.map((x) => x.kraj)).size;
}
