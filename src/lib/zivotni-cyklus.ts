import type { Incident, PrubehVCesku } from "./typy";

/*
  Průběh události (25. 12. 2026).

  Úvod ukazoval jako hlavní zprávu kyberútok na Orlen, i když se výdej paliv
  v Česku obnovil už druhý den. Chyběl údaj, jestli věc ještě trvá: pole
  `stav` říká, jak je na tom VYŠETŘOVÁNÍ, ne jestli se událost někoho dotýká.
  Vyšetřovat se může roky poté, co dopady skončily.

  Tři pravidla:
  - Průběh v Česku zapisuje člověk z faktů záznamu a s datem, kdy to ověřil.
    Z textu se nehádá; bez zápisu je událost jen „doložená“.
  - „Trvá“ má prošlou lhůtu. Co nikdo 14 dní znovu neověřil, o tom už netvrdíme,
    že trvá, ani že skončilo.
  - Vyřešená událost nikdy není hlavní zpráva dne, ať byla jakkoli závažná.
*/
export const LHUTA_OVERENI_DNI = 14;
/** Uzavřená událost starší než tohle je archiv: patří do vývoje, ne do přehledu. */
export const ARCHIV_PO_DNECH = 90;
const DEN = 86_400_000;

/** Všech devět stavů, které web veřejně rozlišuje. Popis je na /metodika/#prubeh. */
export const STAVY_CYKLU = {
  zachyceno: { nazev: "Zachyceno", popis: "Zprávu našel sběr. Nikdo ji zatím neposoudil." },
  ceka: { nazev: "Čeká na ověření", popis: "Zpráva je zpracovaná, ale chybí jí dost nezávislých zdrojů nebo úřad." },
  dolozeno: { nazev: "Doloženo", popis: "Událost se stala a je doložená zdroji. Jak je to s dopady teď, zatím zapsané nemáme." },
  probiha: { nazev: "Probíhá", popis: "Událost ještě trvá." },
  dopady: { nazev: "Dopady přetrvávají", popis: "Událost skončila, některá omezení ještě ne." },
  stabilni: { nazev: "Stabilizováno", popis: "Dopady se dál nešíří, úplný návrat k normálu ještě potvrzený není." },
  vyreseno: { nazev: "Vyřešeno", popis: "Dopady skončily. Vyšetřování může pokračovat." },
  vyvraceno: { nazev: "Vyvráceno", popis: "Ukázalo se, že se to nestalo. Zpráva zůstává dohledatelná i s důvodem." },
  archiv: { nazev: "Archivováno", popis: "Starší uzavřená událost, vedeme ji kvůli vývoji v čase." },
} as const;
export type StavCyklu = keyof typeof STAVY_CYKLU;

type VstupCyklu = Pick<Incident, "datumUdalosti"> & Partial<Pick<Incident, "aktualizovano" | "prubehVCesku" | "historicky" | "overeni">>;

/** Zápis průběhu, kterému se ještě dá věřit. Konečný stav nestárne, trvající ano. */
export function platnyPrubeh(p: PrubehVCesku | null | undefined, ted: number): PrubehVCesku | null {
  if (!p) return null;
  if (p.stav === "vyreseno") return p;
  const stari = ted - new Date(p.overeno).getTime();
  return stari <= LHUTA_OVERENI_DNI * DEN ? p : null;
}

/** Stav zveřejněného záznamu k danému času. Zachycené, čekající a vyvrácené zprávy mají vlastní seznamy. */
export function stavCyklu(i: VstupCyklu, ted: number): StavCyklu {
  const posledni = Math.max(Date.parse(i.aktualizovano ?? "") || 0, Date.parse(i.datumUdalosti) || 0);
  const p = platnyPrubeh(i.prubehVCesku, ted);
  const trva = p && p.stav !== "vyreseno";
  if (i.historicky || (!trva && ted - posledni > ARCHIV_PO_DNECH * DEN)) return "archiv";
  if (p) return p.stav;
  return i.overeni === "neovereno" ? "ceka" : "dolozeno";
}

export const jeVyreseno = (p: PrubehVCesku | null | undefined): boolean => p?.stav === "vyreseno";
/** Doložené dopady, které ještě trvají, a ověření není prošlé. */
export const trvaVCesku = (p: PrubehVCesku | null | undefined, ted: number): boolean => {
  const x = platnyPrubeh(p, ted);
  return x !== null && x.stav !== "vyreseno" && x.stav !== "stabilni";
};
