import { datumPraha } from "../cas";
import type { NazevIkonySluzby } from "./typy-uvodu";
import type { KonfiguraceCerstvosti } from "../prehled/model";
import type { SnimekPrehledu } from "../prehled/typy";
import { cteniZdroju, kratceZdroj } from "./uredni";

/*
  Co funguje — pro box na úvodu (22. 12. 2026).

  Odpovídá na „jde mi proud, voda z kohoutku peněz a benzin?“ jen tím, co
  hlásí úřady a provozovatelé. Tři vstupy, jeden výsledek:
    1. data/provoz.json      — stav podle úřadů,
    2. data/vypadky-uradu.json — výpadky úřadů, plní člověk,
    3. pole `sluzby` u záznamu — událost, která se služby týká.

  Do 22. 12. stál řádek „Palivo — běžně“ na téže obrazovce jako zpráva
  o omezení velkoobchodu Orlenu v Česku. Vazbu dává člověk výslovným polem;
  z textu se nehádá, protože „palivo“ je i v titulku o Slovensku.

  Vycestování a hranice tu nejsou: patří do boxu Co úředně platí a dvakrát
  na jedné stránce se už jednou rozešly.
*/
export const SLUZBY_UVODU = ["elektrina", "plyn", "palivo", "banky", "komunikace", "doprava", "skoly", "urady"] as const;
export type KlicSluzby = (typeof SLUZBY_UVODU)[number];

export interface SluzbaVstup {
  klic: KlicSluzby;
  nazev: string;
  ikona: NazevIkonySluzby;
  /** Jak službu jmenovat ve větě („státní portály a palivo“). */
  veVete: string;
  stav: "bezny" | "sledujeme" | "narusen" | "bez-zdroje";
  /** Co u služby sledujeme. */
  detail: string;
  zdroje: string[];
  /** Kde si stav ověřit přímo u úřadu nebo provozovatele. */
  odkazy?: { nazev: string; url: string }[];
}

/** Čeho se hlášení týká, slovy člověka: „omezený velkoobchod“ a k tomu věta. Bez něj zbývá jen „hlášení“. */
export interface PopisSluzby { slovo: string; veta: string }

export interface VypadekVstup {
  aktualizovano: string;
  popis?: PopisSluzby;
  /** Celostátní služby, které člověk zapsal jako omezené nebo nefunkční. */
  omezene: string[];
}

export interface SouvislostVstup {
  sluzby: KlicSluzby[];
  titulek: string;
  kam: string;
  kdy: string;
  popis?: Partial<Record<KlicSluzby, PopisSluzby>>;
}

export interface SluzbaUvodu extends SluzbaVstup {
  ton: "vazne" | "pozor" | "klid" | "nevime";
  slovo: string;
  doplnek: string;
  /** Do dlaždice a do věty nad ní; jen když ho člověk zapsal. */
  popis: PopisSluzby | null;
  souvislosti: SouvislostVstup[];
  precteno: string[];
  nejde: string[];
}

export interface PrehledSluzeb {
  hlasene: SluzbaUvodu[];
  klidne: SluzbaUvodu[];
  neoverime: SluzbaUvodu[];
  cteno: string | null;
  odpoved: string;
  doplnek: string;
}

const vycet = (x: string[]) => (x.length <= 1 ? x.join("") : `${x.slice(0, -1).join(", ")} a ${x[x.length - 1]}`);
const POCET = ["nula", "jedné", "dvou", "tří", "čtyř", "pěti", "šesti", "sedmi", "osmi"];
/** „ze sedmi“, „z osmi“ — předložka se řídí slovem, ne číslem. */
const Z_POCTU = ["z nuly", "z jedné", "ze dvou", "ze tří", "ze čtyř", "z pěti", "ze šesti", "ze sedmi", "z osmi"];
const den = (iso: string) => datumPraha(iso).replace(/ \d{4}$/, "");

/** Událost se u služby ukazuje čtrnáct dní od poslední změny; pak je z ní archiv. */
const OKNO_SOUVISLOSTI = 14 * 86_400_000;

export function prehledSluzeb(v: {
  sluzby: readonly SluzbaVstup[];
  vypadek: VypadekVstup | null;
  souvislosti: readonly SouvislostVstup[];
  /** Služby, ke kterým hlásí výpadek sám provozovatel (stavové stránky): klíč → jména. */
  signaly?: Partial<Record<KlicSluzby, string[]>>;
}, s: SnimekPrehledu, k: KonfiguraceCerstvosti, ted: number): PrehledSluzeb {
  const polozky: SluzbaUvodu[] = v.sluzby.map((p) => {
    const { precteno, nejde } = cteniZdroju(p.zdroje, s, k, ted);
    const souvislosti = v.souvislosti
      .filter((x) => x.sluzby.includes(p.klic) && ted - new Date(x.kdy).getTime() <= OKNO_SOUVISLOSTI)
      .sort((a, b) => b.kdy.localeCompare(a.kdy));
    const zaklad = { ...p, popis: null, souvislosti, precteno: precteno.map(kratceZdroj), nejde: nejde.map(kratceZdroj) };
    if (p.stav === "narusen") return { ...zaklad, ton: "vazne", slovo: "narušeno", doplnek: souvislosti[0]?.titulek ?? "podle úředního zdroje" };
    if (p.stav === "sledujeme") return { ...zaklad, ton: "pozor", slovo: "ověřujeme hlášení", doplnek: souvislosti[0]?.titulek ?? "zmínka na webu úřadu" };
    /* Přehled výpadků vede člověk. Po čtrnácti dnech bez změny z něj neplyne, že něco nejde, ale ani že už jde: dlaždice pošle ověřit. */
    if (p.klic === "urady" && v.vypadek?.omezene.length && ted - new Date(v.vypadek.aktualizovano).getTime() > OKNO_SOUVISLOSTI && !souvislosti.length) return { ...zaklad, ton: "nevime", slovo: "kde ověřit", doplnek: "" };
    if (p.klic === "urady" && v.vypadek?.omezene.length && ted - new Date(v.vypadek.aktualizovano).getTime() <= OKNO_SOUVISLOSTI) return { ...zaklad, popis: v.vypadek.popis ?? null, ton: "pozor", slovo: "zčásti omezené", doplnek: `${v.vypadek.omezene.join(", ")}. Stav k ${den(v.vypadek.aktualizovano)}` };
    const signal = v.signaly?.[p.klic] ?? [];
    if (signal.length) return { ...zaklad, ton: "pozor", slovo: "výpadek u provozovatele", doplnek: `hlásí ${vycet(signal)}` };
    if (souvislosti.length) return { ...zaklad, popis: souvislosti[0].popis?.[p.klic] ?? null, ton: "pozor", slovo: "související událost", doplnek: `${souvislosti[0].titulek} · ${den(souvislosti[0].kdy)}` };
    // Úřady nemají vlastní stavový zdroj: bez výpadku se o nich nic netvrdí, řádek se neukáže.
    if (p.klic !== "urady" && !precteno.length) return { ...zaklad, ton: "nevime", slovo: "kde ověřit", doplnek: "" };
    return { ...zaklad, ton: "klid", slovo: "bez hlášení", doplnek: "" };
  });

  const videt = polozky.filter((p) => p.klic !== "urady" || p.ton !== "klid");
  const poradi = { vazne: 0, pozor: 1, nevime: 2, klid: 3 };
  const hlasene = videt.filter((p) => p.ton === "vazne" || p.ton === "pozor").sort((a, b) => poradi[a.ton] - poradi[b.ton]);
  const klidne = videt.filter((p) => p.ton === "klid");
  const neoverime = videt.filter((p) => p.ton === "nevime");

  const { precteno } = cteniZdroju([...new Set(v.sluzby.flatMap((p) => p.zdroje))], s, k, ted);
  const casy = precteno.map((z) => z.posledniUspech!).sort();
  const cteno = casy[casy.length - 1] ?? null;

  if (!precteno.length && !hlasene.length) {
    return { hlasene, klidne, neoverime, cteno, odpoved: "Stav služeb ověříte u jejich provozovatelů.", doplnek: "Odkazy jsou u každé z nich." };
  }
  const n = videt.length;
  return {
    hlasene, klidne, neoverime, cteno,
    odpoved: hlasene.length
      ? `Hlášení máme u ${POCET[hlasene.length] ?? hlasene.length} ${Z_POCTU[n] ?? `z ${n}`} oblastí: ${vycet(hlasene.map((p) => p.veVete))}.`
      : `U žádné ${Z_POCTU[n] ?? `z ${n}`} oblastí nemáme hlášené omezení.`,
    doplnek: "Podle webů úřadů a provozovatelů. Místní výpadek u vás tu vidět nemusí být.",
  };
}

/** Kratší odpověď do panelu Dnes v Česku. */
export function sluzbyKratce(p: PrehledSluzeb): { slovo: string; doplnek: string; pozor: boolean } {
  const klid = p.klidne.map((x) => x.veVete), vety = p.hlasene.flatMap((x) => x.popis?.veta ?? []);
  if (p.hlasene.length) return { slovo: `Hlášení: ${vycet(p.hlasene.map((x) => x.veVete))}`, doplnek: vety.length ? vety.join(", ") : klid.length ? `${vycet(klid.slice(0, 3))} bez hlášení` : "podrobnosti níž", pozor: true };
  if (!klid.length) return { slovo: "U provozovatelů", doplnek: "elektřina, plyn, banky, sítě", pozor: false };
  return { slovo: "Bez hlášeného omezení", doplnek: vycet(klid.slice(0, 4)), pozor: false };
}
