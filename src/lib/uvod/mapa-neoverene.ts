import { jeEvropa, OKNO_FRONT_DNI, type KlicFronty } from "./fronty";
import { jeDulezity, type Radek, type RadkyUdalosti } from "./radky-typy";

/*
  Co na mapě ještě chybí (29. 12. 2026, provozovatelka: „Finsko a mezinárodní
  vody chybí na mapě“). Mapa barví jen doložené události, takže pád střely ve
  Finsku, o kterém psaly desítky redakcí, na ní nebyl vůbec. Mlčet o něm vypadá
  jako klid. Neověřená zpráva proto dostane značku bez barvy závažnosti a se
  slovem „neověřeno“: mapa řekne, že se o místě píše, ne že to platí.
*/
export interface NeoverenaZnacka { kod: string; fronta: KlicFronty; zprav: number; zadrzeni?: boolean; /** Vlastní záznam na webu, když o místě nic dalšího není. */ kam?: string }

/* Stejně dlouho jako doložené události. */
const OKNO = OKNO_FRONT_DNI * 86_400_000;
const MORE: [RegExp, string][] = [
  [/čern(?:ém|ým|ého|é) moř/i, "XC"],
  [/baltsk(?:ém|ým|ého|é) moř|baltu(?![a-zá-ž])|finsk(?:ém|ý|ého) záliv/i, "XB"],
  [/severní(?:m|ho)? moř/i, "XN"],
];
/** Moře, kde se to podle titulku nebo místa stalo. Bez jména moře nic: z pobřežní země se neodhaduje. */
export const morePodleTextu = (text: string): string | null => MORE.find(([re]) => re.test(text))?.[1] ?? null;

/*
  Západ Evropy (31. 12. 2026, provozovatelka: na mapě chybí zadržení a další
  operace „nejen na východě“). Do té doby odsud prošlo jen naléhavé, tedy skoro
  nic. Titulek musí říkat, co se stalo; úvaha ani zřícený dům na mapu nepatří.
*/
const ZADRZENI = /zadrže|zatče|zatkl|ve vazbě|obvině|obvinil|odsou(?:zen|dil)|vyhosti/i;
const SKUTEK: Record<KlicFronty, RegExp> = {
  kyber: /kyber|hacker/i, sabotaz: /žhář|sabotáž|výbušnin|bombov/i, drony: /dron|střel|vzdušn/i, vojsko: /vojsk|vojensk|armád/i, energie: /gps|kabel|plynovod|rozvodn|signál/i,
};
const UVAHA = /zvažuj|plánuj|navrhuj|chce |chtějí|varuj|mohl[aoi]? by|podpoř|vyzv|\?$/i;
export const jeZadrzeni = (titulek: string): boolean => ZADRZENI.test(titulek) && !UVAHA.test(titulek);
export const jeSkutek = (titulek: string, fronta: KlicFronty): boolean => SKUTEK[fronta].test(titulek) && !UVAHA.test(titulek);

/* Rusko, Ukrajina a Bělorusko mají na mapě vlastní pravidla (válka), Česko je na ní vždycky. */
const BEZ = new Set(["CZ", "RU", "UA", "BY"]);

export function neovereneNaMape(r: RadkyUdalosti, uzNaMape: ReadonlySet<string>, maMisto: (kod: string) => boolean, ted: number): NeoverenaZnacka[] {
  const ven = new Map<string, NeoverenaZnacka>();
  const vse = new Map<string, Radek>([...r.evropa, ...r.hranice, ...r.more].map((x) => [x.klic, x]));
  const hranice = new Set([...r.hranice, ...r.more].map((x) => x.klic));
  for (const x of vse.values()) {
    const fronta = x.fronty?.[0];
    if (x.stitek === "doloženo" || !fronta || !x.kdy || ted - Date.parse(x.kdy) > OKNO) continue;
    /* Hranice a moře stačí důležité; jinde musí být z titulku jasný skutek a psát o něm víc redakcí, nebo být důležitý. */
    if (!(hranice.has(x.klic) && jeDulezity(x)) && !(jeSkutek(x.titulek, fronta) && (jeDulezity(x) || x.pocetZdroju >= 2))) continue;
    const kod = morePodleTextu(x.titulek) ?? x.kodZeme;
    if (!kod || BEZ.has(kod) || !jeEvropa(kod) || uzNaMape.has(kod) || !maMisto(kod)) continue;
    const z = ven.get(kod);
    const zadrzeni = jeZadrzeni(x.titulek);
    if (z) { z.zprav += 1; delete z.kam; if (zadrzeni) z.zadrzeni = true; } else ven.set(kod, { kod, fronta, zprav: 1, ...(zadrzeni ? { zadrzeni } : {}), ...(x.kam?.startsWith("/incident/") ? { kam: x.kam } : {}) });
  }
  return [...ven.values()];
}
