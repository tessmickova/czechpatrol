import type { PrehledSluzeb } from "./sluzby-uvodu";
import { kratceOpatreni, type UredniPolozka, type UredniPrehled } from "./uredni";

/*
  Dlaždice „Služby v Česku“ a „Mimořádná opatření státu“ (22. 12. 2026) —
  čisté pravidlo.

  Fajfka = zdroje jsme přečetli a hlášení v nich není, vykřičník = hlášení je.
  Když zdroj přečíst nešel, dlaždice nemá světlo žádné a nabídne, kde si stav
  ověřit. Fajfka by tam byla lež, a to zrovna ve chvíli, kdy na tom záleží
  nejvíc; věta o nenačteném webu zas nikomu nepomůže (23. 12. 2026).

  Opatření státu fajfku nemají nikdy: „Mobilizace ✓“ se čte jako „mobilizace
  platí“. Proto stojí zvlášť a tiše:
  „bez vyhlášení“, nebo platí. Odkud to víme, říká věta nad nimi. Když něco
  platí, nese dlaždice jméno přesně té věci: válečný stav pod nápisem
  „Nouzový stav“ by byl nepravdivý údaj ve chvíli, kdy ho budou lidé posílat dál.

  Slovo „omezení“ smí zaznít, jen když ho nese zdroj. Zmínka na webu úřadu
  ani související událost omezení nejsou: „Omezení: palivo“ stálo na stránce
  v době, kdy čerpací stanice měly paliva dost, a takhle začínají nákupy do zásoby.
*/
export type TonStavu = "ok" | "pozor" | "vazne" | "nevime";
export type DruhStavu = "sluzba" | "opatreni";
export interface DlazdiceStavu { klic: string; druh: DruhStavu; nazev: string; ikona: string; ton: TonStavu; slovo: string; /** Jak to teď je, větou s podmětem a malým písmenem („doklady úřady vyřizují“). */ veta?: string }

/** Krátká jména do dlaždice; celá jsou v detailu. */
const JMENO: Record<string, string> = { elektrina: "Elektřina", plyn: "Plyn", palivo: "Palivo", banky: "Banky", komunikace: "Sítě", doprava: "Doprava", skoly: "Školy", urady: "Úřady" };
export const PORADI_SLUZEB = ["elektrina", "plyn", "palivo", "banky", "komunikace", "doprava", "skoly", "urady"];

/**
 * Stát po otázkách, ne po paragrafech: každá dlaždice drží položky, které
 * odpovídají na totéž. „Nevyhlášeno“ nepíšeme: úřední weby nejsou úplný
 * seznam vyhlášení, víme jen, že jsme hlášení nenašli.
 */
export const STAT: { klic: string; nazev: string; ikona: string; polozky: string[] }[] = [
  { klic: "nouze", nazev: "Nouzový stav", ikona: "sirena", polozky: ["nouzovy-stav", "stav-ohrozeni", "valecny-stav"] },
  { klic: "mobilizace", nazev: "Mobilizace", ikona: "uzivatel", polozky: ["mobilizace"] },
  { klic: "hranice", nazev: "Uzavření hranic", ikona: "pas", polozky: ["hranice", "vycestovani"] },
  { klic: "nato", nazev: "NATO, čl.\u00A04\u00A0a\u00A05", ikona: "vlajka", polozky: ["clanek-4", "clanek-5"] },
];

export function dlazdiceStavu(sluzby: PrehledSluzeb, uredni: UredniPrehled): DlazdiceStavu[] {
  const vse = [...sluzby.hlasene, ...sluzby.klidne, ...sluzby.neoverime].sort((a, b) => PORADI_SLUZEB.indexOf(a.klic) - PORADI_SLUZEB.indexOf(b.klic));
  const stat = [...uredni.plati, ...uredni.neoverime, ...uredni.skupiny.flatMap((g) => g.polozky)];
  const znama = new Set(STAT.flatMap((x) => x.polozky));
  return [
    ...vse.map((p): DlazdiceStavu => ({
      klic: p.klic, druh: "sluzba", nazev: JMENO[p.klic] ?? p.nazev, ikona: p.klic === "doprava" ? "auto" : p.ikona,
      ton: p.ton === "klid" ? "ok" : p.ton,
      slovo: p.ton === "klid" ? "bez hlášení" : p.ton === "nevime" ? "kde ověřit" : p.ton === "vazne" ? "narušeno" : p.popis?.slovo ?? (p.slovo === "zčásti omezené" ? "omezení" : "hlášení"),
      ...(p.popis && p.ton === "pozor" ? { veta: p.popis.veta } : {}),
    })),
    ...STAT.flatMap((x): DlazdiceStavu[] => {
      const moje = stat.filter((p) => x.polozky.includes(p.klic));
      if (!moje.length) return [];
      const plati = moje.filter((p) => p.plati === true);
      /* Co ve skupině přečíst nešlo, dostane vlastní dlaždici: u nouzového stavu se nesmí ztratit, že o válečném nevíme (23. 12. 2026). */
      if (plati.length) return [...plati.map((p) => platna(p, x.ikona)), ...moje.filter((p) => p.plati !== true && !p.precteno.length).map((p): DlazdiceStavu => ({ klic: p.klic, druh: "opatreni", nazev: velkym(kratceOpatreni(p.nazev)), ikona: x.ikona, ton: "nevime", slovo: "kde ověřit" }))];
      /* Stačí jedna nepřečtená položka: „nenašli jsme“ smí stát jen u toho, co jsme přečetli celé. */
      const nevime = moje.some((p) => !p.precteno.length);
      return [{ klic: x.klic, druh: "opatreni", nazev: x.nazev, ikona: x.ikona, ton: nevime ? "nevime" : "ok", slovo: nevime ? "kde ověřit" : x.klic === "nato" ? "bez aktivace" : "bez vyhlášení" }];
    }),
    /* Vyhlášené opatření, které v seznamu nemá dlaždici, dostane vlastní: nesmí zůstat skryté. */
    ...uredni.plati.filter((p) => !znama.has(p.klic)).map((p) => platna(p, "vaha")),
  ];
}

const velkym = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Článek 4 je porada spojenců, ne ohrožení: žlutá, ne červená. */
const platna = (p: UredniPolozka, ikona: string): DlazdiceStavu => ({ klic: p.klic, druh: "opatreni", nazev: velkym(kratceOpatreni(p.nazev)), ikona, ton: p.klic === "clanek-4" ? "pozor" : "vazne", slovo: p.skupina === "nato" ? "aktivován" : "platí" });

const vycet = (x: string[]) => (x.length <= 1 ? x.join("") : `${x.slice(0, -1).join(", ")} a ${x[x.length - 1]}`);

const jmena = (d: readonly DlazdiceStavu[], t: TonStavu[]) => d.filter((x) => t.includes(x.ton)).map((x) => (/^NATO/.test(x.nazev) ? "články 4 a 5 NATO" : x.nazev.charAt(0).toLowerCase() + x.nazev.slice(1)));

/**
 * Shrnutí služeb. „U ostatních jsme hlášení nenašli“ smí zaznít, jen když jsou
 * ostatní opravdu přečtené; jinak se vyjmenují ty, u kterých to víme.
 */
export function vetaSluzeb(d: readonly DlazdiceStavu[]): { hlaseni: string; zbytek: string } {
  const s = d.filter((x) => x.druh === "sluzba");
  const pozor = jmena(s, ["vazne", "pozor"]), nevime = jmena(s, ["nevime"]), ok = jmena(s, ["ok"]);
  /* „Hlášení: palivo“ samo jen znepokojí. Kde víme, jak to teď je, stojí to hned za tím. */
  const vety = s.flatMap((x) => x.veta ?? []);
  const hlaseni = pozor.length ? [`Hlášení: ${vycet(pozor)}.`, ...(vety.length ? [`${velkym(vety.join(", "))}.`] : [])].join(" ") : "";
  if (!ok.length) return { hlaseni, zbytek: "" };
  if (nevime.length) return { hlaseni, zbytek: `Bez hlášení: ${vycet(ok)}.` };
  return { hlaseni, zbytek: pozor.length ? "U ostatních jsme hlášení nenašli." : "Žádné hlášení jsme nenašli." };
}

/** Shrnutí opatření státu; věta o celostátních omezeních je od copywriterky (22. 12. 2026). */
export function vetaOpatreni(d: readonly DlazdiceStavu[]): string {
  const s = d.filter((x) => x.druh === "opatreni");
  const plati = jmena(s, ["vazne", "pozor"]), nevime = jmena(s, ["nevime"]), ok = jmena(s, ["ok"]);
  if (plati.length) return `Platí: ${vycet(plati)}.${ok.length && !nevime.length ? " Další jsme nenašli." : ""}`;
  if (!nevime.length) return "V kontrolovaných zdrojích nejsou žádná celostátní omezení. Místní situace se může lišit.";
  return ok.length ? `Vyhlášení jsme nenašli: ${vycet(ok)}.` : "Vyhlášená opatření najdete na webu vlády.";
}
