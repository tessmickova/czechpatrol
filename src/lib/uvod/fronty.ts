import type { Otazka } from "../otazky";
import { frontyUdalosti, type KlicFronty } from "../../../nastroje/fronty.mjs";
import { UROVNE, zDeseti } from "../skala";
import type { Pasmo, PrubehVCesku, Uroven } from "../typy";
import { jeVyreseno, trvaVCesku } from "../zivotni-cyklus";

export { frontyUdalosti, type KlicFronty };

/*
  Fronty: co se kde děje a jak moc (22. 12. 2026).

  Zadání provozovatelky: „lidé by v jedné vteřině měli pochopit, co se na které
  frontě a ve které oblasti děje, do jaké míry, zda to představuje riziko“.
  Slovo „fronta“ zůstává jen v kódu; na webu jsou to oblasti (23. 12. 2026).

  Míra není předpověď ani odhad. Je to závažnost nejzávažnější DOLOŽENÉ
  události za posledních 14 dní, zvlášť pro Česko a zvlášť pro okolí. Vstupují
  jen záznamy, které smějí hýbat i celkovou úrovní (sber/hodnoceni.ts,
  vstupujeDoHodnoceni): neověřená zpráva měřák nikdy nepohne.

  Tenhle modul je lehký (stupnice a pár výrazů), počítá i v prohlížeči.
*/
export const OKNO_FRONT_DNI = 14;
const DEN = 86_400_000;

export interface PopisFronty {
  klic: KlicFronty;
  /** Jedno jméno všude: na dlaždici, v podrobnostech i v metodice. */
  nazev: string;
  ikona: "pocitac" | "vybuch" | "dron" | "hranice" | "elektrina";
  /** Co sem patří, jednou větou. */
  co: string;
  /** Téma na stránce Události. */
  tema: string;
  /** Kotva rady na stránce Typy útoků. */
  rada: { text: string; kam: string };
  /** Tlačítko na Události: jmenuje filtr, ne „všechny“. Stránka filtruje podle jediné kategorie a část událostí fronty v ní není. */
  udalosti: string;
  /**
   * Co z toho plyne pro člověka. Doslovná věta z data/typy-utoku.json nebo
   * z TIPY_KYBER, hlídá test: při zkrácení vypadlo „po úniku“ a z rady byla
   * nepravda („Zpráva, která žádá platbu, je podvod“).
   */
  proMe: string;
}

export const FRONTY: readonly PopisFronty[] = [
  { klic: "kyber", nazev: "Kyberútoky", ikona: "pocitac", co: "útoky na úřady, banky, firmy a jejich data", tema: "kyber", rada: { text: "Co dělat při kyberútoku", kam: "/typy-utoku/#kyber" }, udalosti: "Události: kybernetika", proMe: "Banka, policie ani úřad se vás nikdy nezeptají na heslo, PIN ani kód z SMS." },
  /* „Výbuchy“ na prvním místě (23. 12. 2026): výbuch v továrně, u kterého se příčina vyšetřuje, stál pod nápisem Sabotáže, jako by už byla známá. */
  { klic: "sabotaz", nazev: "Výbuchy a sabotáže", ikona: "vybuch", co: "výbuchy, žhářství a hrozby bombou, i když se příčina teprve vyšetřuje", tema: "sabotaz", rada: { text: "Co dělat, když něco najdu", kam: "/typy-utoku/#sabotaz" }, udalosti: "Události: sabotáže", proMe: "Podezřelého předmětu se nedotýkat, nepřibližovat se k němu; volat 158 nebo 112." },
  { klic: "drony", nazev: "Drony", ikona: "dron", co: "drony a narušení vzdušného prostoru", tema: "drony", rada: { text: "Co dělat při poplachu", kam: "/typy-utoku/#drony" }, udalosti: "Události: drony", proMe: "K troskám se nepřibližovat a nedotýkat se jich; volat 158 nebo 112." },
  /* Ikona hranice, ne tank: na mapě Evropy by tank četl každý jako útok. */
  { klic: "vojsko", nazev: "Vojsko a hranice", ikona: "hranice", co: "oznámené posilování armád, hranice NATO, mobilizace", tema: "hranice", rada: { text: "Než pojedete na východ Evropy", kam: "/typy-utoku/#hranice" }, udalosti: "Události: hranice", proMe: "Před cestou do Polska, Pobaltí, Finska nebo Rumunska registrace v DROZD a kontrola platných opatření země." },
  { klic: "energie", nazev: "Energie", ikona: "elektrina", co: "elektřina, plyn, palivo a jejich sítě", tema: "infrastruktura", rada: { text: "Co dělat při výpadku", kam: "/typy-utoku/#infrastruktura" }, udalosti: "Události: infrastruktura", proMe: "Hotovost na několik dní, nabitá powerbanka, rádio na baterie, baterka." },
];

/** Výtah záznamu pro prohlížeč. */
export interface UdalostFronty {
  /** První otázka k události v Česku; stojí u verdiktu. */
  otazka?: Otazka;
  slug: string;
  titulek: string;
  kodZeme: string;
  zeme: string;
  /** Kdy se to zjistilo (ISO): podle toho se počítá okno 14 dní. */
  kdy: string;
  /** Kdy se to stalo; do vět „Stalo se 10. 12.“ */
  stalo: string;
  uroven: Uroven;
  fronty: KlicFronty[];
  /** Stalo se v Česku, nebo na Česko doloženě dopadlo. */
  vCesku: boolean;
  /** Všechny zasažené země včetně té, kde se to stalo. */
  zasahlo: string[];
  zadrzeni?: boolean;
  /** Místo na mapě, když se neshoduje se zemí (Kaliningrad, Černé moře). Nikdy ne souřadnice. */
  misto?: string;
  /** Jestli se Česka ještě dotýká (zivotni-cyklus.ts). Bez zápisu nevíme a neodhadujeme. */
  prubeh?: PrubehVCesku;
  /** Doložený fakt o Česku u události odjinud („V Česku Orlen Unipetrol dočasně omezil…“). */
  dopad?: string;
}

export interface Mira { uroven: Uroven; bod: number; slovo: string; pasmo: Pasmo; udalosti: number }

/**
 * Tabule má čtyři stupně, protože čtyři stupně má legenda. Od
 * metodiky v3 (25. 12. 2026) je to jediná veřejná stupnice na celém webu.
 */
export const SLOVO_PASMA: Record<Pasmo, string> = { zelena: "nízká", zluta: "střední", prechod: "střední", oranzova: "vysoká", cervena: "vážná" };
/** „Přechod“ je na tabuli žlutá: barva a slovo musí říkat totéž. */
export const pasmoTabule = (p: Pasmo): Pasmo => (p === "prechod" ? "zluta" : p);
/** Stupnice 0–10 po pásmech: měřák je zároveň legenda k mapě. Že sedí se skala.ts, hlídá test. */
export const STUPNICE: { pasmo: Pasmo; slovo: string; od: number; do: number }[] = [
  { pasmo: "zelena", slovo: SLOVO_PASMA.zelena, od: 1, do: 3 },
  { pasmo: "zluta", slovo: SLOVO_PASMA.zluta, od: 4, do: 6 },
  { pasmo: "oranzova", slovo: SLOVO_PASMA.oranzova, od: 7, do: 8 },
  { pasmo: "cervena", slovo: SLOVO_PASMA.cervena, od: 9, do: 10 },
];

/** Co se na tabuli počítá jako „Evropa“. Útok v USA nebo v Saúdské Arábii do ní nepatří, i když ho v Událostech máme. */
const EVROPA = new Set("AL AM AT AZ BA BE BG BY CH CY DE DK EE ES EU FI FR GB GE GR HR HU IE IS IT KGD LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM TR UA VA XB XC XK XN XZ".split(" "));

export const jeEvropa = (kod: string | null): boolean => kod !== null && EVROPA.has(kod);

export interface StavFronty extends PopisFronty {
  cesko: Mira | null;
  okoli: Mira | null;
  /** Všechny zasažené evropské země, od nejzávažnější. */
  zeme: string[];
  /** Z nich ty, které mají závažnost `okoli`: „Srbsko, Polsko: střední“ nesmí přibrat Slovensko s nízkou (23. 12. 2026). */
  zemeMiry: string[];
  /** Nejzávažnější událost; při shodě ta z Česka, pak novější. */
  hlavni: UdalostFronty | null;
  /** Nejzávažnější událost s dopadem v Česku, když není hlavní. */
  vCesku: UdalostFronty | null;
  pocet: number;
  /** Nejzávažnější událost v Česku, o které nemáme zapsáno, že skončila. */
  nevyresena: UdalostFronty | null;
  /** V Česku tu událost byla, ale všechny už skončily. */
  vseVyreseno: boolean;
}

export interface ZemeNaMape { kod: string; bod: number; pasmo: Pasmo; fronty: KlicFronty[]; udalosti: number; /** Úřad tu v okně oznámil zadržení nebo obvinění. */ zadrzeni?: boolean }

/** Od nejzávažnější; při shodě ta z Česka, pak novější. */
export const podleVahy = (a: UdalostFronty, b: UdalostFronty) =>
  UROVNE[b.uroven].poradi - UROVNE[a.uroven].poradi || Number(b.vCesku) - Number(a.vCesku) || b.kdy.localeCompare(a.kdy);

function mira(x: readonly UdalostFronty[]): Mira | null {
  if (!x.length) return null;
  const u = [...x].sort(podleVahy)[0].uroven;
  const pasmo = pasmoTabule(UROVNE[u].pasmo);
  return { uroven: u, bod: zDeseti(u), slovo: SLOVO_PASMA[pasmo], pasmo, udalosti: x.length };
}

export const vOkneFront = (kdy: string, ted: number): boolean => {
  const t = new Date(kdy).getTime();
  return t > ted - OKNO_FRONT_DNI * DEN && t <= ted + DEN;
};

/** Co je na mapě: posledních 14 dní a k tomu starší, co v Česku doloženě trvá. Jinak by mapa ukazovala mírnější stav než tabule vedle ní. */
const jeNaMape = (u: UdalostFronty, ted: number): boolean => vOkneFront(u.kdy, ted) || (u.vCesku && trvaVCesku(u.prubeh, ted));

/** Stav všech front k danému času. Fronta bez doložené události zůstává v seznamu: prázdno je taky odpověď. */
export function stavFront(udalosti: readonly UdalostFronty[], ted: number): StavFronty[] {
  const platne = udalosti.filter((u) => vOkneFront(u.kdy, ted)).sort(podleVahy);
  return FRONTY.map((f) => {
    const moje = platne.filter((u) => u.fronty.includes(f.klic));
    const doma = moje.filter((u) => u.vCesku);
    const venku = moje.filter((u) => u.zasahlo.some((k) => EVROPA.has(k)));
    const hlavni = moje[0] ?? null;
    const okoli = mira(venku);
    const zemeUdalosti = (x: readonly UdalostFronty[]) => [...new Set(x.flatMap((u) => [u.misto ?? u.kodZeme, ...u.zasahlo.filter((k) => k !== u.kodZeme)]))].filter((k) => EVROPA.has(k));
    return {
      ...f,
      cesko: mira(doma),
      okoli,
      zeme: zemeUdalosti(venku),
      zemeMiry: zemeUdalosti(venku.filter((u) => pasmoTabule(UROVNE[u.uroven].pasmo) === okoli?.pasmo)),
      hlavni,
      vCesku: doma[0] && doma[0].slug !== hlavni?.slug ? doma[0] : null,
      pocet: moje.length,
      nevyresena: doma.find((u) => !jeVyreseno(u.prubeh)) ?? null,
      vseVyreseno: doma.length > 0 && doma.every((u) => jeVyreseno(u.prubeh)),
    };
  });
}

/**
 * Země pro mapu: nejvyšší závažnost a fronty, které ji zasáhly. Kde se událost
 * stala, svítí naplno; země, na kterou jen dopadla, dostane tutéž úroveň —
 * dopad v Česku je pro čtenáře stejně důležitý jako místo útoku.
 */
export function zemeNaMape(udalosti: readonly UdalostFronty[], ted: number): ZemeNaMape[] {
  const mapa = new Map<string, ZemeNaMape>();
  for (const u of udalosti.filter((x) => jeNaMape(x, ted)).sort(podleVahy)) {
    for (const kod of new Set([u.misto ?? u.kodZeme, ...u.zasahlo.filter((k) => k !== u.kodZeme)])) {
      const z = mapa.get(kod) ?? { kod, bod: 0, pasmo: "zelena" as Pasmo, fronty: [], udalosti: 0 };
      if (zDeseti(u.uroven) > z.bod) { z.bod = zDeseti(u.uroven); z.pasmo = pasmoTabule(UROVNE[u.uroven].pasmo); }
      for (const f of u.fronty) if (!z.fronty.includes(f)) z.fronty.push(f);
      z.udalosti += 1;
      if (u.zadrzeni && kod === (u.misto ?? u.kodZeme)) z.zadrzeni = true;
      mapa.set(kod, z);
    }
  }
  return [...mapa.values()].sort((a, b) => b.bod - a.bod || a.kod.localeCompare(b.kod));
}

/**
 * Titulek na jeden pohled: první věcná část před čárkou nebo středníkem.
 * Celý je v podrobnostech; uříznutý třemi tečkami vypadal jako chyba.
 */
export function strucne(titulek: string, nejmene = 22, nejvyse = 58): string {
  /* Čárka v čísle („1,5 milionu“) větu nedělí. */
  for (const m of titulek.matchAll(/,(?!\d)|;/g)) if (m.index >= nejmene) return titulek.slice(0, m.index).length <= nejvyse ? titulek.slice(0, m.index) : zkratSlovem(titulek.slice(0, m.index), nejvyse);
  return zkratSlovem(titulek, nejvyse);
}
function zkratSlovem(t: string, n: number): string {
  if (t.length <= n) return t;
  /* Neskončit předložkou nebo spojkou: „…na výbušniny u“ se čte jako utržené. */
  return t.slice(0, t.lastIndexOf(" ", n)).replace(/\s+(?:[aikosuvz]|na|do|od|po|pro|při|za|ze|ve|ke|nad|pod)$/i, "");
}

const NBSP = "\u00A0";
/** „10. 12.“ v českém čase; nesmí se rozlomit do dvou řádků. */
export function denUdalosti(iso: string): string {
  const c = new Intl.DateTimeFormat("cs-CZ", { timeZone: "Europe/Prague", day: "numeric", month: "numeric" }).formatToParts(new Date(iso));
  const x = (t: string) => c.find((p) => p.type === t)!.value;
  return `${x("day")}.${NBSP}${x("month")}.`;
}
/** „ze třetího“, „ze čtrnáctého“: předložka se řídí tím, jak se číslo čte. */
const ZE = new Set(["3", "4", "6", "7", "14", "16", "17"]);
const zeDne = (den: string) => `${ZE.has(den.split(".")[0]) ? "ze" : "z"} ${den}`;

/** Co se stalo, ne kde: „České Budějovice“ ani „Praha 4“ před dvojtečkou událost nejsou. */
const SKUTEK = /útok|výbuch|exploz|požár|žhář|sabotáž|výpadek|evakuac|dron|únik|hrozb|zásah|zadrž/i;
/**
 * Titulek „Kyberútok na vnitro: doklady znovu fungují“ se dá rozdělit na to,
 * co se stalo, a jak to je teď. „Brno: evakuace…“ ne — před dvojtečkou je místo.
 */
export function rozdelTitulek(u: Pick<UdalostFronty, "titulek" | "zeme">): { co: string; jak: string } | null {
  const i = u.titulek.indexOf(": ");
  const co = u.titulek.slice(0, Math.max(i, 0)).trim(), jak = u.titulek.slice(i + 2).trim();
  return i > 0 && jak && co.length <= 32 && co !== u.zeme && SKUTEK.test(co) ? { co, jak } : null;
}

/** Událost jednou větou i s datem: „Kyberútok na vnitro z 10. 12.: doklady znovu fungují“. */
export function udalostKratce(u: Pick<UdalostFronty, "titulek" | "zeme" | "stalo">): string {
  const r = rozdelTitulek(u), den = denUdalosti(u.stalo);
  return r ? `${r.co} ${zeDne(den)}: ${strucne(r.jak, 12)}` : `${strucne(u.titulek)}, ${den}`;
}

/** Událost, podle které má oblast v Česku svou závažnost. */
export const udalostVCesku = (f: Pick<StavFronty, "hlavni" | "vCesku"> | null): UdalostFronty | null => (f?.hlavni?.vCesku ? f.hlavni : f?.vCesku) ?? null;

/**
 * Oblast s nejzávažnější událostí v Česku, která podle nás ještě neskončila.
 * Vyřešená se nepočítá: na úvodu stála jako hlavní zpráva i týden po obnovení.
 */
export function nejvicVCesku(f: readonly StavFronty[]): StavFronty | null {
  return [...f].filter((x) => x.nevyresena).sort((a, b) => zDeseti(b.nevyresena!.uroven) - zDeseti(a.nevyresena!.uroven) || b.cesko!.udalosti - a.cesko!.udalosti)[0] ?? null;
}

/**
 * Starší události, jejichž dopady v Česku doloženě trvají. Zamlčet
 * je by bylo stejně špatně jako ukazovat vyřešené.
 */
export function pretrvavajici(udalosti: readonly UdalostFronty[], ted: number): UdalostFronty | null {
  return udalosti.filter((u) => u.vCesku && trvaVCesku(u.prubeh, ted)).sort(podleVahy)[0] ?? null;
}

/** Poslední doložená událost v Česku, která už skončila. */
export function posledniVyresena(udalosti: readonly UdalostFronty[], ted: number): UdalostFronty | null {
  return udalosti.filter((u) => u.vCesku && jeVyreseno(u.prubeh) && vOkneFront(u.kdy, ted)).sort((a, b) => b.stalo.localeCompare(a.stalo))[0] ?? null;
}
