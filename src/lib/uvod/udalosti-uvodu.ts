import { incidenty, kandidatiTemat, kandidatiUvodu, nepotvrzeneZaznamy } from "../data";
import { odlehciProUvod } from "../odlehci";
import { frontyUdalosti } from "./fronty";
import { radkyUdalostiUvodu } from "./radky";
import type { Radek, RadkyUdalosti } from "./radky-typy";

/*
  Řádky událostí pro úvod — jen na serveru (při sestavení, 22. 12. 2026).

  Do stránky jde hotový výběr, ne stovky zpráv: z každého pohledu prvních
  NA_POHLED řádků a z řádku jen to, co se dá rozbalit. Zbytek je na stránce
  Události. Web se sestavuje po každém sběru, takže výběr není starší než
  data sama; co závisí na čase (lhůta naléhavosti, „dnes“), hlídá prohlížeč.
*/
const DEN = 86_400_000;
/** Starší záznamy úvod neukazuje; jsou na stránce Události. */
const OKNO_ZAZNAMU = 60 * DEN;
export const NA_POHLED = 10;
const TEXT_MAX = 320;

const zkrat = (t: string | null) => (t && t.length > TEXT_MAX ? `${t.slice(0, t.lastIndexOf(" ", TEXT_MAX))}…` : t);

/** Zahodí, co úvod nekreslí. Počty (zdroje, navazující zprávy) musí dál sedět, proto se nesou zvlášť. */
export function proStranku(r: Radek): Radek {
  return {
    ...r,
    text: zkrat(r.text),
    pruh: "", kategorie: [], zavaznost: r.zavaznost ? { nazev: r.zavaznost.nazev, trida: "" } : null,
    zdroje: r.zdroje.slice(0, 5).map((s) => ({ klic: s.klic, nazev: s.nazev, url: s.url, kdy: null, titulek: null })),
    dulezitost: r.dulezitost ? { uroven: r.dulezitost.uroven, skore: r.dulezitost.skore, duvody: r.dulezitost.duvody, ...(r.dulezitost.staraVyhruzka ? { staraVyhruzka: true } : {}) } : null,
    fronty: frontyUdalosti({ kategorie: r.klice, titulek: r.titulek }),
  };
}

/** Všechny řádky bez ořezu: mapa nesmí přijít o zemi jen proto, že je zpráva v seznamu jedenáctá. */
export function vsechnyRadky(ted: number): RadkyUdalosti {
  const posledni = (i: { aktualizovano?: string; datumZjisteni?: string; datumUdalosti: string }) => Math.max(Date.parse(i.aktualizovano ?? "") || 0, Date.parse(i.datumZjisteni ?? i.datumUdalosti) || 0);
  const cerstve = <T extends { aktualizovano?: string; datumZjisteni?: string; datumUdalosti: string }>(x: T[]) => x.filter((i) => ted - posledni(i) <= OKNO_ZAZNAMU);
  const vse = radkyUdalostiUvodu({
    zaznamy: cerstve(incidenty()).map((i) => odlehciProUvod(i, ted)),
    nepotvrzene: cerstve(nepotvrzeneZaznamy()),
    kandidati: kandidatiUvodu(),
    temata: kandidatiTemat(),
    ted,
  });
  const cele = (x: Radek[]) => x.map(proStranku);
  return { cesko: cele(vse.cesko), evropa: cele(vse.evropa), hranice: cele(vse.hranice), more: cele(vse.more), dalsich: vse.dalsich };
}

export function udalostiUvodu(ted: number, naPohled = NA_POHLED, vse = vsechnyRadky(ted)): RadkyUdalosti {
  /* Naléhavé se nikdy neuříznou, i kdyby jich bylo víc než míst. */
  const vyber = (x: Radek[]) => x.filter((r, i) => i < naPohled || r.naliehavost);
  return { cesko: vyber(vse.cesko), evropa: vyber(vse.evropa), hranice: vyber(vse.hranice), more: vyber(vse.more), dalsich: vse.dalsich };
}
