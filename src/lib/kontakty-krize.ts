import type { NazevPiktogramu } from "@/components/piktogram";
import type { Zdroj } from "./letaky";

/*
  Kontakty v krizi na plakátu s pokyny (24. 12. 2026, provozovatelka: „druhé
  CTA může být kontakty v krizi“). Schválně tu nejsou 112, 150, 155 a 158: ty
  stojí pod pokyny a mají zůstat volné. Tohle jsou linky, které je odlehčí.

  Čísla ověřená 24. 12. 2026 přes vyhledávač z uvedených stránek. Číslo banky
  tu není: podvodníci čísla bank napodobují, správné je na kartě.
*/
export interface KontaktKrize { klic: string; nazev: string; kdy: string; cislo: string; pikto: NazevPiktogramu; zdroj: Zdroj; /** Situace, ve kterých jde nahoru. */ hlavne: readonly string[] }

const PORUCHY: Zdroj = { nazev: "ČEZ, Hlášení poruch", url: "https://www.cez.cz/cs/podnikatele/podpora/hlaseni-poruch" };
export const KONTAKTY_KRIZE: readonly KontaktKrize[] = [
  { klic: "cez", nazev: "ČEZ Distribuce", kdy: "porucha elektřiny", cislo: "800 850 860", pikto: "blesk", zdroj: PORUCHY, hlavne: ["elektrina"] },
  { klic: "egd", nazev: "EG.D", kdy: "porucha elektřiny", cislo: "800 225 577", pikto: "blesk", zdroj: PORUCHY, hlavne: ["elektrina"] },
  { klic: "pre", nazev: "PREdistribuce", kdy: "porucha elektřiny, Praha", cislo: "800 823 823", pikto: "blesk", zdroj: PORUCHY, hlavne: ["elektrina"] },
  { klic: "plyn", nazev: "Pohotovost plyn", kdy: "cítíte plyn, celé Česko", cislo: "1239", pikto: "plamen", zdroj: { nazev: "GasNet", url: "https://gasnet.cz/en/contacts/emergency-hotline" }, hlavne: ["latka", "evakuace", "povoden"] },
  { klic: "otrava", nazev: "Otravy", kdy: "toxikologické středisko", cislo: "224 919 293", pikto: "latka", zdroj: { nazev: "VFN Praha", url: "https://vfn.cz/en/?p=5427" }, hlavne: ["latka", "radiace"] },
  { klic: "psychika", nazev: "Psychická pomoc", kdy: "nonstop a zdarma", cislo: "116 123", pikto: "srdce", zdroj: { nazev: "Linka první psychické pomoci", url: "https://linkapsychickepomoci.cz/" }, hlavne: ["sirena", "vzduch", "utocnik", "nalez", "zpravy", "podvody"] },
];

export function kontaktyPro(situace: string): KontaktKrize[] {
  return [...KONTAKTY_KRIZE].sort((a, b) => Number(b.hlavne.includes(situace)) - Number(a.hlavne.includes(situace)));
}

/*
  Nákup: provozovatelka ho chtěla jen u situací, kde jde elektřina. Výrazné
  tlačítko má jen ta, ve které úřady neříkají zůstat uvnitř nebo odejít; jinde
  by web posílal člověka ke dveřím a kurýra do nebezpečí. Tam stojí nákup až
  mezi dalšími kroky a s poznámkou. Kde nejde proud, síť, nebo nákup nedává
  smysl, není vůbec.
*/
export const NAKUP: Record<string, "hned" | "potom"> = { zpravy: "hned", sirena: "potom", vzduch: "potom", latka: "potom", radiace: "potom", povoden: "potom" };
export const NAKUP_URL = "https://www.rohlik.cz/";
