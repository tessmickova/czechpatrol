"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { TISNOVA } from "@/config/web";
import { KDY_VOLAT, POKYNY } from "@/lib/pokyny";
import { SCENARE_KRIZE } from "@/lib/scenare-krize";
import { Ikona } from "../ikony";
import { Vysilani } from "../krizove-vysilani";
import { Navod } from "./navod";
import { MRIZKA, VLEVO, VPRAVO } from "./sekce";
import s from "./tabule.module.css";
import { VyberKraje } from "./vyber-kraje";

/*
  Co dělat, když se něco stane: první věc na úvodu (24. 12. 2026,
  provozovatelka: „konkrétní pokyny úřadů, výcuc pro rychlou orientaci, jako
  na billboardech“). Dvanáct situací, u každé nejvýš čtyři kroky.

  Kroky jsou z úředních zdrojů (src/lib/pokyny.ts) a zdroj stojí hned pod
  nimi. Vlevo seznam situací, vpravo plakát v opačných barvách než web: jediná
  taková plocha na stránce, takže je vidět první. Delší návod a kmitočty se rozbalí. První situace je otevřená, aby
  bylo bez klepnutí vidět, co seznam dělá.

  Web není varovný systém a říká to tady, ne až v patičce.
*/
const LINKA: Record<string, string> = { "112": "tíseň", "150": "hasiči", "155": "záchranka", "158": "policie" };

function Rozbal({ nazev, mereni, children }: { nazev: string; mereni: string; children: ReactNode }) {
  return (
    <details className="group/vic @container !max-w-none border-t border-linka">
      <summary data-mereni={mereni} className="flex min-h-[48px] !max-w-none cursor-pointer list-none items-center justify-between gap-3 text-male font-semibold text-inkoust hover:text-akcent-svetla">
        {nazev}<Ikona nazev="dolu" velikost={13} tah={2} trida="shrink-0 text-tlum2 transition-transform group-open/vic:rotate-180" />
      </summary>
      <div className="pb-4 pt-1 text-male leading-relaxed text-tlum">{children}</div>
    </details>
  );
}

export function CoDelat({ kraj, onKraj }: { kraj: string | null; onKraj: (k: string | null) => void }) {
  const [vybrano, setVybrano] = useState(POKYNY[0].klic);
  const p = POKYNY.find((x) => x.klic === vybrano) ?? POKYNY[0];
  const scenar = p.scenar ? SCENARE_KRIZE.find((x) => x.klic === p.scenar) : undefined;
  return (
    <section id="co-delat" aria-labelledby="co-delat-nadpis" className="scroll-mt-[92px]">
      <h2 id="co-delat-nadpis" className="text-[clamp(37px,5.75vw,76px)] font-bold leading-[0.98] tracking-[-0.045em] text-inkoust [text-wrap:balance]">Co dělat, když se něco stane</h2>
      <p className="mt-3 max-w-none text-male leading-snug text-tlum sm:mt-4 sm:text-vetsi">Pokyny úřadů ve zkratce. Nejsme úřad ani varovný systém.</p>

      <div className={`mt-6 sm:mt-9 ${MRIZKA}`}>
        <ul aria-label="Co se děje" className={`bez-stropu ${s.seznam} ${VLEVO}`}>
          {POKYNY.map((x) => (
            <li key={x.klic}>
              <button type="button" aria-pressed={x.klic === p.klic} aria-controls="pokyn" onClick={() => setVybrano(x.klic)} data-mereni={`Pokyn: ${x.nazev}`} className={s.situace}>
                <Ikona nazev={x.ikona} velikost={21} tah={1.8} trida="shrink-0" />
                <span className="min-w-0 flex-1">{x.nazev}</span>
                <Ikona nazev="nahoru" velikost={13} tah={2.2} trida={`${s.sipka} rotate-90 max-lg:hidden`} />
              </button>
            </li>
          ))}
        </ul>

        <div id="pokyn" aria-live="polite" className={`${s.plakat} ${VPRAVO}`}>
          <div className="flex items-start justify-between gap-6">
            <h3 className="text-[34px] font-bold leading-none tracking-[-0.04em] text-inkoust sm:text-[52px]">{p.nazev}</h3>
            <Ikona key={p.klic} nazev={p.ikona} velikost={64} tah={1.3} trida="shrink-0 text-akcent max-sm:h-11 max-sm:w-11" />
          </div>
          <ol className="bez-stropu mt-6 grid gap-x-8 sm:mt-9 sm:flex-1 sm:auto-rows-fr sm:grid-cols-2">
            {p.kroky.map((k, i) => (
              <li key={k.co} className="flex gap-4 border-t border-linka py-4 sm:min-h-[124px] sm:gap-5 sm:py-6">
                <span aria-hidden className="w-6 shrink-0 text-[34px] font-bold leading-[0.85] tracking-[-0.04em] tabular-nums text-akcent sm:w-9 sm:text-[56px]">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block text-[20px] font-bold leading-[1.15] tracking-[-0.02em] text-inkoust [text-wrap:balance] sm:text-[27px]">{k.co}</span>
                  {k.jak && <span className="mt-1.5 block text-zaklad leading-snug text-tlum">{k.jak}</span>}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-auto">
            {p.pozor && <p className="max-w-none pb-1 text-zaklad font-semibold text-inkoust">{p.pozor}</p>}
            <p className="flex max-w-none flex-wrap items-center gap-x-6 pb-3 text-male text-tlum [&>a]:py-2">
              <a href={p.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" data-mereni={`Pokyn: zdroj ${p.klic}`} className="odkaz">{p.zdroj.nazev} ↗</a>
              {p.odkaz && <Link href={p.odkaz.kam} data-mereni={`Pokyn: ${p.odkaz.nazev}`} className="odkaz">{p.odkaz.nazev}</Link>}
            </p>
            {/* Klíč podle situace: rozbalený návod k proudu nesmí zůstat otevřený u evakuace. */}
            {p.radio && <Rozbal key={`${p.klic}-radio`} nazev="Co naladit" mereni="Co naladit: rozbalit"><div className="max-w-[70ch] space-y-3"><VyberKraje kraj={kraj} onVyber={onKraj} id="kraj-radio" /><Vysilani kraj={kraj} /></div></Rozbal>}
            {scenar && <Rozbal key={`${p.klic}-navod`} nazev="Podrobněji a co udělat předem" mereni={`Scénář: ${scenar.nazev}`}><Navod x={scenar} /></Rozbal>}
          </div>
        </div>
      </div>

      {/* Čísla až za kroky a bez výzvy: v krizi mají zůstat volná pro ty, komu jde o život (24. 12. 2026). */}
      <div className={`mt-6 items-center gap-y-4 max-lg:grid sm:mt-7 ${MRIZKA}`}>
        <p className={`max-w-none text-male leading-snug text-tlum ${VLEVO}`}><span className="block font-semibold text-inkoust">{KDY_VOLAT.ano}</span>{KDY_VOLAT.ne} <a href={KDY_VOLAT.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Tíseň: kdy volat" className="odkaz whitespace-nowrap">Kdy volat ↗</a></p>
        <ul aria-label="Tísňová čísla" className={`bez-stropu grid grid-cols-4 gap-x-3 sm:gap-x-8 ${VPRAVO}`}>
          {TISNOVA.map((t) => (
            <li key={t.cislo}><a href={`tel:${t.cislo}`} title={t.popis} data-mereni={`Tíseň: ${t.cislo}`} className="flex min-h-[48px] flex-col justify-center gap-1.5 text-inkoust hover:text-akcent-svetla sm:flex-row sm:items-baseline sm:justify-start sm:gap-2.5"><span className="text-[24px] font-bold leading-none tracking-[-0.03em] tabular-nums sm:text-[30px]">{t.cislo}</span><span className="text-[13px] leading-none text-tlum sm:text-male">{LINKA[t.cislo]}</span></a></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
