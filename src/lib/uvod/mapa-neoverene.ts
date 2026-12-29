import type { KlicFronty } from "./fronty";
import { jeDulezity, type Radek, type RadkyUdalosti } from "./radky-typy";

/*
  Co na mapě ještě chybí (29. 12. 2026, provozovatelka: „Finsko a mezinárodní
  vody chybí na mapě“). Mapa barví jen doložené události, takže pád střely ve
  Finsku, o kterém psaly desítky redakcí, na ní nebyl vůbec. Mlčet o něm vypadá
  jako klid. Neověřená zpráva proto dostane značku bez barvy závažnosti a se
  slovem „neověřeno“: mapa řekne, že se o místě píše, ne že to platí.
*/
export interface NeoverenaZnacka { kod: string; fronta: KlicFronty; zprav: number }

const OKNO = 7 * 86_400_000;
const MORE: [RegExp, string][] = [
  [/čern(?:ém|ým|ého|é) moř/i, "XC"],
  [/baltsk(?:ém|ým|ého|é) moř|baltu(?![a-zá-ž])|finsk(?:ém|ý|ého) záliv/i, "XB"],
  [/severní(?:m|ho)? moř/i, "XN"],
];
/** Moře, kde se to podle titulku nebo místa stalo. Bez jména moře nic: z pobřežní země se neodhaduje. */
export const morePodleTextu = (text: string): string | null => MORE.find(([re]) => re.test(text))?.[1] ?? null;

/* Rusko, Ukrajina a Bělorusko mají na mapě vlastní pravidla (válka), Česko je na ní vždycky. */
const BEZ = new Set(["CZ", "RU", "UA", "BY"]);

export function neovereneNaMape(r: RadkyUdalosti, uzNaMape: ReadonlySet<string>, maMisto: (kod: string) => boolean, ted: number): NeoverenaZnacka[] {
  const ven = new Map<string, NeoverenaZnacka>();
  /* Z ostatního dění jen naléhavé: zřícený dům v Německu na bezpečnostní mapu nepatří. */
  const vse = new Map<string, Radek>([...r.evropa.filter((x) => x.naliehavost), ...r.hranice, ...r.more].map((x) => [x.klic, x]));
  for (const x of vse.values()) {
    const fronta = x.fronty?.[0];
    if (x.stitek === "doloženo" || !fronta || !jeDulezity(x) || !x.kdy || ted - Date.parse(x.kdy) > OKNO) continue;
    const kod = morePodleTextu(x.titulek) ?? x.kodZeme;
    if (!kod || BEZ.has(kod) || uzNaMape.has(kod) || !maMisto(kod)) continue;
    const z = ven.get(kod);
    if (z) z.zprav += 1; else ven.set(kod, { kod, fronta, zprav: 1 });
  }
  return [...ven.values()];
}
