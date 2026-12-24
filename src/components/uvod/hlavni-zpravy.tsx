import { datumPraha } from "@/lib/cas";
import { jeDulezity, type Radek, type RadkyUdalosti } from "@/lib/uvod/radky-typy";
import { nazevZeme } from "@/lib/zeme-nazvy";
import { Vlajka } from "../zeme";
import { doklad, kdyRadku } from "./udalosti";

/** Zprávy k mapě: naléhavé, pak nejnovější; jen důležité, každá jednou a bez té, kterou už říká verdikt. Nepřeložený titulek nahoru nepatří, ani když je klíčový; v seznamu níž zůstává. */
export function hlavniZpravy(r: RadkyUdalosti, bezKam: string | null, kolik: number): Radek[] {
  const vse = [...r.cesko, ...r.evropa, ...r.hranice, ...r.more].filter((x) => jeDulezity(x) && (!x.cizojazycne || Boolean(x.prelozeno)) && !x.dulezitost?.staraVyhruzka && x.kam !== bezKam);
  return [...new Map(vse.map((x) => [x.klic, x])).values()]
    .sort((a, b) => Number(Boolean(b.naliehavost)) - Number(Boolean(a.naliehavost)) || (b.kdy ?? "").localeCompare(a.kdy ?? ""))
    .slice(0, kolik);
}

/** Nová zpráva o starší události nese obě data, jinak by výbuch z minulého týdne vypadal jako dnešní. */
export function kdyStalo(r: Pick<Radek, "kdy" | "stalo">, ted: number): string {
  const stalo = kdyRadku(r.stalo ?? r.kdy, ted);
  return r.stalo && r.kdy && datumPraha(r.kdy) !== datumPraha(r.stalo) ? `${stalo}, nově ${kdyRadku(r.kdy, ted)}` : stalo;
}

/*
  Hned u mapy (24. 12. 2026, provozovatelka: „nechceme působit jako další úřední
  web“). Běžný den sem lidé chodí kvůli dění, ne kvůli pokynům. U každé zprávy
  stojí, jak je doložená; úsudek zůstává na čtenáři.
*/
export function HlavniZpravy({ zpravy, ted, trida = "" }: { zpravy: Radek[]; ted: number; trida?: string }) {
  if (!zpravy.length) return null;
  return (
    <div className={trida}>
      <h3 className="text-drobne font-semibold text-tlum">Další důležité zprávy</h3>
      <ul className="bez-stropu mt-1 divide-y divide-linka">
        {zpravy.map((r) => (
          <li key={r.klic}>
            <a href={r.kam} {...(r.ven ? { target: "_blank", rel: "nofollow noopener noreferrer" } : {})} data-mereni="U mapy: důležitá zpráva" className="group block py-2.5">
              <span className="block text-male font-bold leading-snug text-inkoust [text-wrap:pretty] group-hover:underline">{r.titulek}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-tlum">{r.kodZeme && <><span className="mr-1.5"><Vlajka kod={r.kodZeme} /></span>{nazevZeme(r.kodZeme)} · </>}{kdyStalo(r, ted)} · {doklad(r)}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
