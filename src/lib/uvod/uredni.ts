import { stavZdroje, type KonfiguraceCerstvosti } from "../prehled/model";
import type { SnimekPrehledu, ZdrojVeSnimku } from "../prehled/typy";

/*
  Co úředně platí — pro box na úvodu (22. 12. 2026).

  Sběr u položky hlásí „nedostupné“, jakmile neodpoví JEDINÝ povinný zdroj
  (sber/rozhodovani.ts). Pro rozhodování je to správně přísné, pro čtenáře
  to ale znamenalo šestkrát „bez údaje“ jen proto, že od 20. 11. nejde číst
  web Senátu — a že vláda i Sněmovna odpověděly, se nedozvěděl.

  Položka je bez odpovědi teprve tehdy, když neodpověděl žádný z jejích
  úředních zdrojů. Zápor zůstává slabý („nenašli jsme“) i při plném pokrytí:
  žádný z těch webů není úplný seznam vyhlášení.

  Že se nějaký web nepodařilo přečíst, se čtenáři nepíše (23. 12. 2026,
  provozovatelka: „čtenáře to nezajímá“). Z nepřečteného zdroje ale ani
  neplyne klid: položka pak místo tvrzení řekne, kde si stav ověřit.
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

/**
 * Co platí, od nejvážnějšího. Mobilizace smí platit jen se stavem ohrožení
 * nebo válečným stavem, takže sama nahoře nikdy stát nemá. Článek 4 je
 * porada spojenců, ne opatření pro občana: patří až na konec.
 */
export const PORADI_PLATI = ["valecny-stav", "stav-ohrozeni", "mobilizace", "nouzovy-stav", "vycestovani", "hranice", "clanek-5", "clanek-4"];
const poradiPlati = (klic: string) => { const i = PORADI_PLATI.indexOf(klic); return i < 0 ? PORADI_PLATI.indexOf("clanek-5") : i; };
/** „Článek 4 NATO: společné porady“ → „článek 4 NATO“; do věty a do dlaždice. */
export const kratceOpatreni = (nazev: string): string => { const n = nazev.split(":")[0].trim(); return n.charAt(0).toLowerCase() + n.slice(1); };

/** Ve větě v boxu stojí jen úřady, které o stavu země rozhodují; zbytek je u položky. */
const DO_VETY = ["vlada", "psp", "senat", "mvcr", "army", "mzv", "policie"];

export function uredniPrehled(vstup: readonly UredniVstup[], s: SnimekPrehledu, k: KonfiguraceCerstvosti, ted: number): UredniPrehled {
  const polozky: UredniPolozka[] = vstup.map((p) => {
    const { precteno, nejde } = cteniZdroju(p.zdroje, s, k, ted);
    return { ...p, precteno: precteno.map(kratceZdroj), nejde: nejde.map((z) => ({ nazev: kratceZdroj(z), od: z.posledniUspech })) };
  });
  const plati = polozky.filter((p) => p.plati === true).sort((a, b) => poradiPlati(a.klic) - poradiPlati(b.klic));
  const zbytek = polozky.filter((p) => p.plati !== true);
  const neoverime = zbytek.filter((p) => p.precteno.length === 0);
  const klid = zbytek.filter((p) => p.precteno.length > 0);
  const skupiny = (["vyhlaseni", "omezeni", "nato"] as const)
    .map((klic) => ({ klic, navesti: NAVESTI[klic], polozky: klid.filter((p) => p.skupina === klic) }))
    .filter((g) => g.polozky.length > 0);

  const vsechny = [...new Set(vstup.flatMap((p) => p.zdroje))];
  const { precteno } = cteniZdroju(vsechny, s, k, ted);
  const casy = precteno.map((z) => z.posledniUspech!).sort();
  const cteno = casy[casy.length - 1] ?? null;

  const vetne = (zdroje: ZdrojVeSnimku[]) => DO_VETY.map((klic) => zdroje.find((z) => z.klic === klic)).filter((z): z is ZdrojVeSnimku => Boolean(z));
  const ano = vetne(precteno).map(kratceZdroj);
  const cteni = ano.length ? `Zkontrolováno: ${vycet(ano)}.` : "";

  if (plati.length) return { plati, skupiny, neoverime, cteno, odpoved: `Platí: ${vycet(plati.map((p) => kratceOpatreni(p.nazev)))}.`, doplnek: cteni };
  if (!klid.length) {
    return {
      plati, skupiny, neoverime, cteno,
      odpoved: "Vyhlášená opatření najdete na webu vlády.",
      doplnek: "Hlásí je i Česká televize a Český rozhlas.",
    };
  }
  return { plati, skupiny, neoverime, cteno, odpoved: "Žádné mimořádné opatření jsme na úředních webech nenašli.", doplnek: cteni };
}

/** Kratší odpověď do panelu Dnes v Česku. */
export function uredniKratce(u: UredniPrehled): { slovo: string; doplnek: string; pozor: boolean } {
  if (u.plati.length) return { slovo: `Platí: ${vycet(u.plati.map((p) => kratceOpatreni(p.nazev)))}`, doplnek: "podrobnosti a zdroj níž", pozor: true };
  if (!u.skupiny.length) return { slovo: "Na webu vlády", doplnek: "nouzový stav, mobilizace, hranice", pozor: false };
  return { slovo: "Nic vyhlášeného jsme nenašli", doplnek: "nouzový stav, mobilizace, hranice", pozor: false };
}
