import Link from "next/link";
import { datumPraha } from "@/lib/cas";
import { UROVNE } from "@/lib/skala";
import { FRONTY, jeEvropa, pasmoTabule, SLOVO_PASMA } from "@/lib/uvod/fronty";
import { jeDulezity, type Radek, type RadkyUdalosti } from "@/lib/uvod/radky-typy";
import { nazevZeme } from "@/lib/zeme-nazvy";
import { Piktogram } from "../piktogram";
import { Vlajka } from "../zeme";
import { PIKTO_OBLASTI } from "./tabule";
import s from "./tabule.module.css";
import { doklad, kdyRadku } from "./udalosti";

/*
  Tři nejdůležitější události vedle mapy (30. 12. 2026, provozovatelka: „události
  by měly být už na hero, aspoň tři, i se závažností, ale nepřehnat křiklavost“).
  Stejný řádek jako v seznamu pod mapou. Klíčové a naléhavé první, pak podle
  důležitosti; jen z Evropy, jen s oblastí a jen česky čitelné.
*/
export function hlavniZpravy(r: RadkyUdalosti, kolik: number): Radek[] {
  const vse = [...r.cesko, ...r.evropa, ...r.hranice, ...r.more].filter((x) => jeDulezity(x) && Boolean(x.fronty?.length) && (x.kodZeme === "CZ" || jeEvropa(x.kodZeme)) && (!x.cizojazycne || Boolean(x.prelozeno)) && !x.dulezitost?.staraVyhruzka);
  const prvni = (x: Radek) => Number(Boolean(x.naliehavost) || x.dulezitost?.uroven === "klicove");
  return [...new Map(vse.map((x) => [x.klic, x])).values()]
    .sort((a, b) => prvni(b) - prvni(a) || (b.dulezitost?.skore ?? 0) - (a.dulezitost?.skore ?? 0) || (b.kdy ?? "").localeCompare(a.kdy ?? ""))
    .slice(0, kolik);
}

/** Nová zpráva o starší události nese obě data, jinak by výbuch z minulého týdne vypadal jako dnešní. */
export function kdyStalo(r: Pick<Radek, "kdy" | "stalo">, ted: number): string {
  const stalo = kdyRadku(r.stalo ?? r.kdy, ted);
  return r.stalo && r.kdy && datumPraha(r.kdy) !== datumPraha(r.stalo) ? `${stalo}, nově ${kdyRadku(r.kdy, ted)}` : stalo;
}

export function HlavniZpravy({ zpravy, ted, stare }: { zpravy: Radek[]; ted: number; stare: boolean }) {
  return (
    <div>
      {zpravy.length ? (
        <ul className="bez-stropu divide-y divide-linka border-y border-linka">
          {zpravy.map((r) => {
            const pasmo = r.uroven && r.stitek === "doloženo" ? pasmoTabule(UROVNE[r.uroven].pasmo) : null;
            const oblast = FRONTY.find((x) => x.klic === r.fronty?.[0]);
            return (
              <li key={r.klic} className={pasmo ? s[pasmo] : s.zadna}>
                <a href={r.kam} {...(r.ven ? { target: "_blank", rel: "nofollow noopener noreferrer" } : {})} data-mereni="Hero: událost" className="group flex items-start gap-3.5 py-3.5">
                  <span className={s.znak}><Piktogram nazev={oblast ? PIKTO_OBLASTI[oblast.klic] : "doklad"} trida="h-6 w-6" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-drobne leading-snug text-tlum">{r.kodZeme && <><span className="mr-1.5"><Vlajka kod={r.kodZeme} /></span>{nazevZeme(r.kodZeme)} · </>}{kdyStalo(r, ted)}</span>
                    <span className="mt-0.5 block text-[17px] font-bold leading-[1.25] tracking-[-0.015em] text-inkoust [text-wrap:pretty] group-hover:underline">{r.titulek}</span>
                    <span className="mt-0.5 block text-drobne leading-snug text-tlum">{pasmo ? <>Závažnost <span className={`font-semibold ${s.slovo}`}>{SLOVO_PASMA[pasmo]}</span></> : doklad(r)}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : <p className="text-zaklad leading-relaxed text-tlum">{stare ? "Dnešní události zatím neznáme." : "Žádnou důležitou událost jsme nenašli. Neznamená to, že se nic nestalo."}</p>}
      <Link href="/udalosti/" data-mereni="Hero: další události" className={`${s.dalsi} mt-4`}>Více událostí</Link>
    </div>
  );
}
