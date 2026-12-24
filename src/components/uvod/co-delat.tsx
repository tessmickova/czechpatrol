"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { TISNOVA } from "@/config/web";
import { KDY_VOLAT, POKYNY } from "@/lib/pokyny";
import { SCENARE_KRIZE } from "@/lib/scenare-krize";
import { Ikona } from "../ikony";
import { Vysilani } from "../krizove-vysilani";
import { Navod } from "./navod";
import s from "./tabule.module.css";
import { VyberKraje } from "./vyber-kraje";

/*
  Co dělat, když se něco stane: první věc na úvodu (24. 12. 2026,
  provozovatelka: „konkrétní pokyny úřadů, výcuc pro rychlou orientaci, jako
  na billboardech“). Dvanáct situací, u každé nejvýš čtyři kroky.

  Kroky jsou z úředních zdrojů (src/lib/pokyny.ts) a zdroj stojí hned pod
  nimi. Delší návod a kmitočty se rozbalí. První situace je otevřená, aby
  bylo bez klepnutí vidět, co dlaždice dělají.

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
      <h2 id="co-delat-nadpis" className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-inkoust sm:text-[26px]">Co dělat, když se něco stane</h2>
      <p className="mt-1 text-drobne leading-snug text-tlum sm:text-male">Pokyny úřadů ve zkratce. Nejsme úřad ani varovný systém.</p>

      <ul aria-label="Co se děje" className="bez-stropu mt-5 grid grid-cols-4 gap-x-2 gap-y-4 sm:mt-6 sm:grid-cols-6 sm:gap-y-5">
        {POKYNY.map((x) => (
          <li key={x.klic}>
            <button type="button" aria-pressed={x.klic === p.klic} aria-controls="pokyn" onClick={() => setVybrano(x.klic)} data-mereni={`Pokyn: ${x.nazev}`} className={s.situace}>
              <span className={s.situaceIkona}><Ikona nazev={x.ikona} velikost={25} tah={1.8} /></span>
              <span className="text-[13px] font-semibold leading-tight sm:text-drobne">{x.nazev}</span>
            </button>
          </li>
        ))}
      </ul>

      <div id="pokyn" aria-live="polite" className="mt-4 rounded-[22px] bg-plocha px-[18px] pt-5 sm:mt-5 sm:px-7 sm:pt-6">
        <h3 className="sr-only">{p.nazev}</h3>
        <ol className="bez-stropu grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {p.kroky.map((k, i) => (
            <li key={k.co} className="flex gap-3.5 lg:flex-col lg:gap-2.5">
              <span aria-hidden className="w-4 shrink-0 text-[24px] font-bold leading-none tabular-nums text-akcent lg:text-[30px]">{i + 1}</span>
              <span className="min-w-0">
                <span className="block text-[18px] font-bold leading-[1.2] tracking-[-0.015em] text-inkoust [text-wrap:balance] sm:text-[20px]">{k.co}</span>
                {k.jak && <span className="mt-1 block text-male leading-snug text-tlum">{k.jak}</span>}
              </span>
            </li>
          ))}
        </ol>
        <p className="flex max-w-none flex-wrap items-center gap-x-5 gap-y-0.5 pb-3 pt-4 text-drobne text-tlum [&>a]:py-2">
          {p.pozor && <span className="py-1 font-semibold text-inkoust">{p.pozor}</span>}
          {p.odkaz && <Link href={p.odkaz.kam} data-mereni={`Pokyn: ${p.odkaz.nazev}`} className="odkaz">{p.odkaz.nazev}</Link>}
          <a href={p.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" data-mereni={`Pokyn: zdroj ${p.klic}`} className="odkaz">{p.zdroj.nazev} ↗</a>
        </p>
        {/* Klíč podle situace: rozbalený návod k proudu nesmí zůstat otevřený u evakuace. */}
        {p.radio && <Rozbal key={`${p.klic}-radio`} nazev="Co naladit" mereni="Co naladit: rozbalit"><div className="max-w-[70ch] space-y-3"><VyberKraje kraj={kraj} onVyber={onKraj} id="kraj-radio" /><Vysilani kraj={kraj} /></div></Rozbal>}
        {scenar && <Rozbal key={`${p.klic}-navod`} nazev="Podrobněji a co udělat předem" mereni={`Scénář: ${scenar.nazev}`}><Navod x={scenar} /></Rozbal>}
      </div>

      {/* Čísla až za kroky a bez výzvy: v krizi mají zůstat volná pro ty, komu jde o život (24. 12. 2026). */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-2">
        <p className="max-w-none text-male leading-snug text-tlum"><span className="font-semibold text-inkoust">{KDY_VOLAT.ano}</span> <span className="sm:block">{KDY_VOLAT.ne} <a href={KDY_VOLAT.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Tíseň: kdy volat" className="odkaz whitespace-nowrap">Kdy volat ↗</a></span></p>
        <ul aria-label="Tísňová čísla" className="bez-stropu flex gap-x-6 max-sm:w-full max-sm:justify-between sm:gap-x-8">
          {TISNOVA.map((t) => (
            <li key={t.cislo}><a href={`tel:${t.cislo}`} title={t.popis} data-mereni={`Tíseň: ${t.cislo}`} className="flex min-h-[48px] flex-col justify-center text-inkoust hover:text-akcent-svetla"><span className="text-[19px] font-bold leading-none tabular-nums">{t.cislo}</span><span className="mt-1 text-[13px] leading-none text-tlum">{LINKA[t.cislo]}</span></a></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
