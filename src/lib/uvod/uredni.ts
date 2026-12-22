import { datumPraha, kdyKratce } from "../cas";
import { stavZdroje, type KonfiguraceCerstvosti } from "../prehled/model";
import type { SnimekPrehledu, ZdrojVeSnimku } from "../prehled/typy";

/*
  Co úředně platí — pro box na úvodu (22. 12. 2026).

  Sběr u položky hlásí „nedostupné“, jakmile neodpoví JEDINÝ povinný zdroj
  (sber/rozhodovani.ts). Pro rozhodování je to správně přísné, pro čtenáře
  to ale znamenalo šestkrát „bez údaje“ jen proto, že od 20. 11. nejde číst
  web Senátu — a že vláda i Sněmovna odpověděly, se nedozvěděl.

  Tady se proto nesčítá do jednoho slova, ale vypíše se obojí: co se podařilo
  přečíst a co ne, odkdy. „Neověříme“ je položka teprve tehdy, když neodpověděl
  žádný z jejích úředních zdrojů. Zápor zůstává slabý („nenašli jsme“) i při
  plném pokrytí: žádný z těch webů není úplný seznam vyhlášení.
*/
export type SkupinaUredni = "vyhlaseni" | "omezeni" | "nato";

export interface UredniVstup {
  klic: string;
  nazev: string;
  skupina: SkupinaUredni;
  /** true jen se zápisem člověka a s úředním zdrojem. */
  plati: boolean | null;
  /** Co to je a kdo to vyhlašuje. */
  coToJe: string;
  pravniZaklad: string | null;
  /** Klíče úředních zdrojů, ve kterých by se vyhlášení objevilo. */
  zdroje: string[];
  odkaz: { nazev: string; url: string } | null;
}

export interface UredniPolozka extends UredniVstup {
  precteno: string[];
  nejde: { nazev: string; od: string | null }[];
}

export interface UredniPrehled {
  plati: UredniPolozka[];
  skupiny: { klic: SkupinaUredni; navesti: string; polozky: UredniPolozka[] }[];
  neoverime: UredniPolozka[];
  /** Nejnovější úspěšné čtení mezi použitými zdroji. */
  cteno: string | null;
  odpoved: string;
  doplnek: string;
}

/** Krátká jména úřadů do věty. Co tu není, použije název zdroje do pomlčky. */
const KRATCE: Record<string, string> = {
  vlada: "vláda", psp: "Sněmovna", senat: "Senát", hrad: "prezident", mvcr: "ministerstvo vnitra", mzv: "ministerstvo zahraničí",
  army: "ministerstvo obrany", md: "ministerstvo dopravy", mzd: "ministerstvo zdravotnictví", mpo: "ministerstvo průmyslu", policie: "policie",
  hzs: "hasiči", "celni-sprava": "celní správa", "letiste-praha": "letiště Praha", nato: "NATO", "e-sbirka": "e-Sbírka", ceps: "ČEPS",
  eru: "Energetický regulační úřad", ote: "OTE", cnb: "ČNB", ctu: "ČTÚ", nukib: "NÚKIB", sujb: "SÚJB", chmi: "ČHMÚ", "sprava-zeleznic": "Správa železnic",
  "bmi-at": "rakouské vnitro", "straz-graniczna": "polská pohraniční stráž", "minv-sk": "slovenské vnitro", bundespolizei: "německá policie",
};
export const kratceZdroj = (z: Pick<ZdrojVeSnimku, "klic" | "nazev">): string => KRATCE[z.klic] ?? z.nazev.split(" — ")[0];

const vycet = (x: string[]) => (x.length <= 1 ? x.join("") : `${x.slice(0, -1).join(", ")} a ${x[x.length - 1]}`);

/** „20. 11.“; rok jen u loňského a staršího. */
function odKdy(iso: string, ted: number): string {
  const [d, m, y] = datumPraha(iso).split(". ");
  return Number(y) === new Date(ted).getFullYear() ? `${d}. ${m}.` : `${d}. ${m}. ${y}`;
}

/**
 * Které z daných zdrojů se podařilo přečíst a které ne.
 * Zdroj, který automaty trvale odmítá (e-Sbírka, web prezidenta), se mezi
 * výpadky nepočítá: není to výpadek, ale známé omezení — viz box Jak to víme.
 */
export function cteniZdroju(klice: readonly string[], s: SnimekPrehledu, k: KonfiguraceCerstvosti, ted: number): { precteno: ZdrojVeSnimku[]; nejde: ZdrojVeSnimku[] } {
  const precteno: ZdrojVeSnimku[] = [], nejde: ZdrojVeSnimku[] = [];
  for (const klic of klice) {
    const z = s.zdroje.find((x) => x.klic === klic);
    if (!z || z.blokovany) continue;
    const meze = k.skupiny.find((x) => x.zdroje.includes(klic)) ?? { zpozdenoPoMin: 360, nedostupnePoMin: 1440 };
    const st = stavZdroje(z, meze, ted);
    (st === "aktualni" || st === "zpozdeny" ? precteno : nejde).push(z);
  }
  return { precteno, nejde };
}

const NAVESTI: Record<SkupinaUredni, string> = {
  vyhlaseni: "Vyhlášení jsme nenašli",
  omezeni: "Omezení jsme nenašli",
  nato: "Aktivaci jsme nenašli",
};

/** Ve větě v boxu stojí jen úřady, které o stavu země rozhodují; zbytek je u položky. */
const DO_VETY = ["vlada", "psp", "senat", "mvcr", "army", "mzv", "policie"];

export function uredniPrehled(vstup: readonly UredniVstup[], s: SnimekPrehledu, k: KonfiguraceCerstvosti, ted: number): UredniPrehled {
  const polozky: UredniPolozka[] = vstup.map((p) => {
    const { precteno, nejde } = cteniZdroju(p.zdroje, s, k, ted);
    return { ...p, precteno: precteno.map(kratceZdroj), nejde: nejde.map((z) => ({ nazev: kratceZdroj(z), od: z.posledniUspech })) };
  });
  const plati = polozky.filter((p) => p.plati === true);
  const zbytek = polozky.filter((p) => p.plati !== true);
  const neoverime = zbytek.filter((p) => p.precteno.length === 0);
  const klid = zbytek.filter((p) => p.precteno.length > 0);
  const skupiny = (["vyhlaseni", "omezeni", "nato"] as const)
    .map((klic) => ({ klic, navesti: NAVESTI[klic], polozky: klid.filter((p) => p.skupina === klic) }))
    .filter((g) => g.polozky.length > 0);

  const vsechny = [...new Set(vstup.flatMap((p) => p.zdroje))];
  const { precteno, nejde } = cteniZdroju(vsechny, s, k, ted);
  const casy = precteno.map((z) => z.posledniUspech!).sort();
  const cteno = casy[casy.length - 1] ?? null;

  const vetne = (zdroje: ZdrojVeSnimku[]) => DO_VETY.map((klic) => zdroje.find((z) => z.klic === klic)).filter((z): z is ZdrojVeSnimku => Boolean(z));
  const ano = vetne(precteno).map(kratceZdroj);
  const ne = vetne(nejde).map((z) => `${kratceZdroj(z)}${z.posledniUspech ? ` (od ${odKdy(z.posledniUspech, ted)})` : ""}`);
  const cteni = `${ano.length ? `Přečteno: ${vycet(ano)}.` : ""}${ne.length ? ` Nejde načíst: ${vycet(ne)}.` : ""}`.trim();

  if (plati.length) return { plati, skupiny, neoverime, cteno, odpoved: `Platí: ${vycet(plati.map((p) => p.nazev.charAt(0).toLowerCase() + p.nazev.slice(1)))}.`, doplnek: cteni };
  if (!klid.length) {
    return {
      plati, skupiny, neoverime, cteno,
      odpoved: "Úřední stav teď neověříme.",
      doplnek: `Weby úřadů se nám nedaří načíst${cteno ? `, naposledy ${kdyKratce(cteno, ted)}` : ""}. Vyhlášení hledejte na webu vlády nebo v České televizi a Českém rozhlasu.`,
    };
  }
  return { plati, skupiny, neoverime, cteno, odpoved: "Žádné mimořádné opatření jsme na úředních webech nenašli.", doplnek: cteni };
}

/** Kratší odpověď do panelu Dnes v Česku. */
export function uredniKratce(u: UredniPrehled, ted: number): { slovo: string; doplnek: string; pozor: boolean } {
  if (u.plati.length) return { slovo: `Platí: ${vycet(u.plati.map((p) => p.nazev.charAt(0).toLowerCase() + p.nazev.slice(1)))}`, doplnek: "podrobnosti a zdroj níž", pozor: true };
  if (!u.skupiny.length) return { slovo: "Teď ho neověříme", doplnek: u.cteno ? `naposledy čteno ${kdyKratce(u.cteno, ted)}` : "úřední weby nejdou načíst", pozor: true };
  return { slovo: "Nic vyhlášeného jsme nenašli", doplnek: "nouzový stav, mobilizace, hranice", pozor: false };
}
