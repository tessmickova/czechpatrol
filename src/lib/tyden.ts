import { kdyZjisteno, pocitaSe, type Zaznam } from "./agregace";
import { vCeskuDopadlo } from "./otazky";
import { zDeseti } from "./skala";

const TYDEN = 7 * 86_400_000;

/** Ověřené případy zjištěné za posledních sedm dní, nejzávažnější první; Česko má při shodě přednost. */
export function tydenniPripady(vse: Zaznam[], ted: number): Zaznam[] {
  return vse
    .filter((i) => (i.druh ?? "pripad") === "pripad" && pocitaSe(i) && !i.historicky && i.zdroje.some((z) => z.url))
    .filter((i) => { const t = new Date(kdyZjisteno(i)).getTime(); return t <= ted && ted - t <= TYDEN; })
    .sort((a, b) => zDeseti(b.zavaznost) - zDeseti(a.zavaznost) || Number(vCeskuDopadlo(b)) - Number(vCeskuDopadlo(a)) || kdyZjisteno(b).localeCompare(kdyZjisteno(a)));
}
