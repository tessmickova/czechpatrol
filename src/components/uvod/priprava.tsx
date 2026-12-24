import Link from "next/link";
import { denPraha } from "@/lib/cas";
import { tipy } from "@/lib/data-lehka";
import { SCENARE_V_TIPECH } from "@/lib/pokyny";
import type { Hrozba, PripravitTed } from "@/lib/priprava";
import { SCENARE_KRIZE } from "@/lib/scenare-krize";
import { RadekRozbal, Radky } from "../box";
import { Ikona, type NazevIkony } from "../ikony";
import { Navod } from "./navod";
import { TLACITKO_OBRYS } from "./tabule";

/*
  Další tipy, hned pod pokyny úřadů (24. 12. 2026). Voda, dvě věci podle toho,
  co se děje, a nové riziko: jen ikona a jedna věta. Znění „Mám…/Vím…“ je od
  copywriterky (22. 12. 2026).

  Stojí zvlášť a řekne, od koho je: výběr dělá pravidlo z doložených událostí
  (src/lib/priprava-ted.ts) a znění seznamů je od AI. Pokyn úřadu to není
  a vedle pokynů by se to tak nesmělo číst.
*/
const IKONA_HROZBY: Record<Hrozba, NazevIkony> = {
  elektrina: "elektrina", voda: "voda", teplo: "plamen", komunikace: "komunikace", informace: "radio", doprava: "jidlo",
  zdravi: "srdce", hotovost: "banky", evakuace: "odchod", pozar: "plamen", satelity: "globus",
};

export function Priprava({ priprava, ted }: { priprava?: PripravitTed; ted: number }) {
  const t = tipy(ted).slice(0, 3);
  const dalsi = SCENARE_KRIZE.filter((x) => (SCENARE_V_TIPECH as readonly string[]).includes(x.klic));
  return (
    <section id="priprava" aria-labelledby="priprava-nadpis" className="scroll-mt-[92px]">
      <h2 id="priprava-nadpis" className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-inkoust sm:text-[26px]">Další tipy: buďte připraveni</h2>
      <p className="mt-1 text-drobne leading-snug text-tlum sm:text-male">Vybírá AI podle situace. Základ radí hasiči (HZS ČR).</p>
      {priprava && priprava.polozky.length > 0 && (
        <ul className="bez-stropu mt-4 grid gap-x-8 gap-y-1 sm:mt-5 sm:grid-cols-2 lg:grid-cols-4">
          {priprava.polozky.map((p, i) => (
            <li key={p.klic}>
              <Link href={`/odolnost/?seznam=${p.seznam}&zvyrazni=${p.klic}`} data-mereni={`Příprava: ${i + 1}. bod`} className="group flex min-h-[48px] items-center gap-3.5 py-1 sm:min-h-[60px]">
                <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-akcent/15 text-akcent sm:h-11 sm:w-11"><Ikona nazev={IKONA_HROZBY[p.hrozba]} velikost={20} tah={1.8} /></span>
                <span className="min-w-0 text-zaklad font-semibold leading-snug text-inkoust [text-wrap:balance] group-hover:text-akcent-svetla">{p.ja ?? p.nazev}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="@container grid gap-x-12 lg:grid-cols-2">
        {t.length > 0 && (
          <Radky>
            <RadekRozbal nazev="Aktuální tipy" stav={`${t.length}, poslední ${denPraha(t[0].kdy, ted)}`} mereni="Tipy: rozbalit">
              {t.map((x) => (
                <details key={x.klic} className="group/tip border-t border-linka/70 first:border-t-0">
                  <summary data-mereni={`Tip: ${x.nadpis.slice(0, 60)}`} className="flex min-h-[48px] items-center gap-3 py-2 text-male font-semibold leading-snug text-inkoust"><span className="min-w-0 flex-1">{x.nadpis}</span><Ikona nazev="dolu" velikost={12} tah={2} trida="shrink-0 text-tlum2 transition-transform group-open/tip:rotate-180" /></summary>
                  <div className="space-y-2 pb-3">
                    <p>{x.text}</p>
                    {x.body && x.body.length > 0 && <ul className="list-disc space-y-1 pl-5">{x.body.map((b) => <li key={b}>{b}</li>)}</ul>}
                    <p className="flex flex-wrap gap-x-4 text-drobne text-tlum2 [&>a]:py-1.5">
                      {x.odkaz && <Link href={x.odkaz} className="odkaz">Podrobně na webu</Link>}
                      {x.zdroje.map((z) => <a key={z.url} href={z.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{z.nazev}</a>)}
                    </p>
                  </div>
                </details>
              ))}
            </RadekRozbal>
          </Radky>
        )}
        <Radky trida="max-lg:!mt-0 max-lg:[&>ul]:border-t-0">
          <RadekRozbal nazev="Další situace" stav="nemocnice, obchody" mereni="Tipy: další situace">
            {dalsi.map((x) => (
              <details key={x.klic} className="group/tip border-t border-linka/70 first:border-t-0">
                <summary data-mereni={`Scénář: ${x.nazev}`} className="flex min-h-[48px] items-center gap-3 py-2 text-male font-semibold leading-snug text-inkoust"><span className="min-w-0 flex-1">{x.nazev}</span><Ikona nazev="dolu" velikost={12} tah={2} trida="shrink-0 text-tlum2 transition-transform group-open/tip:rotate-180" /></summary>
                <div className="@container pb-3 pt-1"><Navod x={x} /></div>
              </details>
            ))}
          </RadekRozbal>
        </Radky>
      </div>
      <p className="mt-4 flex max-w-none flex-wrap items-center gap-x-6 gap-y-1 text-male">
        <Link href="/pripravenost/" data-mereni="Příprava: průvodce" className={`${TLACITKO_OBRYS} max-sm:w-full`}><Ikona nazev="stit-ok" velikost={17} tah={2} />Připravit domácnost</Link>
        <Link href="/odolnost/" data-mereni="Příprava: kalkulačka" className="odkaz py-2.5">Spočítat zásoby</Link>
        <Link href="/letaky/" data-mereni="Příprava: letáky" className="odkaz py-2.5">Vytisknout letáky</Link>
      </p>
    </section>
  );
}
