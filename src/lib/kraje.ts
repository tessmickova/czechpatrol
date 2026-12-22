import type { Kraj, Lokalita } from "./prehled/typy";

/*
  Kraje na jednom místě (22. 12. 2026).

  Web měl tři výběry kraje s vlastním úložištěm: Rychlý přehled
  („cp:lokalita“, celé názvy), co naladit („czechpatrol.kraj“, klíče)
  a výpadky úřadů (bez výběru). Kdo si kraj zvolil u rozhlasu, musel ho pro
  výstrahy volit znovu. Teď je kraj jeden: klíč je z krizového vysílání,
  protože ten už lidé v prohlížeči uložený mají.
*/
export interface KrajWebu {
  /** Klíč v data/krizove-vysilani.json a v úložišti prohlížeče. */
  klic: string;
  /** Název v datech (výstrahy, výpadky úřadů, zprávy IZS). */
  nazev: Kraj;
  /** Celým názvem do nadpisů a vět v 1. pádě. */
  vNabidce: string;
}

export const KRAJE_WEBU: readonly KrajWebu[] = [
  { klic: "praha", nazev: "Hlavní město Praha", vNabidce: "Praha" },
  { klic: "stredocesky", nazev: "Středočeský", vNabidce: "Středočeský kraj" },
  { klic: "jihocesky", nazev: "Jihočeský", vNabidce: "Jihočeský kraj" },
  { klic: "plzensky", nazev: "Plzeňský", vNabidce: "Plzeňský kraj" },
  { klic: "karlovarsky", nazev: "Karlovarský", vNabidce: "Karlovarský kraj" },
  { klic: "ustecky", nazev: "Ústecký", vNabidce: "Ústecký kraj" },
  { klic: "liberecky", nazev: "Liberecký", vNabidce: "Liberecký kraj" },
  { klic: "kralovehradecky", nazev: "Královéhradecký", vNabidce: "Královéhradecký kraj" },
  { klic: "pardubicky", nazev: "Pardubický", vNabidce: "Pardubický kraj" },
  { klic: "vysocina", nazev: "Vysočina", vNabidce: "Kraj Vysočina" },
  { klic: "jihomoravsky", nazev: "Jihomoravský", vNabidce: "Jihomoravský kraj" },
  { klic: "olomoucky", nazev: "Olomoucký", vNabidce: "Olomoucký kraj" },
  { klic: "zlinsky", nazev: "Zlínský", vNabidce: "Zlínský kraj" },
  { klic: "moravskoslezsky", nazev: "Moravskoslezský", vNabidce: "Moravskoslezský kraj" },
];

/** Do rozbalovací nabídky vedle slova „Kraj“: „Středočeský“, „Praha“. */
export const kratceKraj = (k: KrajWebu): string => (k.klic === "praha" ? "Praha" : k.nazev);

export const krajPodleKlice = (klic: string | null | undefined): KrajWebu | null =>
  KRAJE_WEBU.find((k) => k.klic === klic) ?? null;

export const krajPodleNazvu = (nazev: string | null | undefined): KrajWebu | null =>
  KRAJE_WEBU.find((k) => k.nazev === nazev) ?? null;

/** Lokalita pro model výstrah. Bez volby „nenastaveno“ — kraj se nikdy nedomýšlí. */
export const lokalitaKraje = (k: KrajWebu | null): Lokalita => (k ? { druh: "kraj", kraj: k.nazev } : { druh: "nenastaveno" });

/** „v Jihomoravském kraji“, „ve Zlínském kraji“, „v Praze“, „v kraji Vysočina“. */
export function vKraji(k: KrajWebu): string {
  if (k.klic === "praha") return "v Praze";
  if (k.klic === "vysocina") return "v kraji Vysočina";
  return `${k.klic === "stredocesky" || k.klic === "zlinsky" ? "ve" : "v"} ${k.nazev.replace(/ý$/, "ém")} kraji`;
}

/* ---------- úložiště v prohlížeči ---------- */

export const KLIC_KRAJE = "czechpatrol.kraj";
/** Dřívější úložiště Rychlého přehledu: celý název kraje nebo „cr“. */
const KLIC_DRIVE = "cp:lokalita";

/** Zvolený kraj; bez úložiště nebo volby null. Volbu z Rychlého přehledu převezme jednou. */
export function nactiKraj(): string | null {
  try {
    const k = localStorage.getItem(KLIC_KRAJE);
    if (k) return krajPodleKlice(k)?.klic ?? null;
    return krajPodleNazvu(localStorage.getItem(KLIC_DRIVE))?.klic ?? null;
  } catch {
    return null; // soukromé okno nebo zakázané úložiště
  }
}

export function ulozKraj(klic: string | null): void {
  try {
    if (klic) localStorage.setItem(KLIC_KRAJE, klic);
    else localStorage.removeItem(KLIC_KRAJE);
    localStorage.removeItem(KLIC_DRIVE);
  } catch { /* volba pak platí jen do zavření stránky */ }
}
