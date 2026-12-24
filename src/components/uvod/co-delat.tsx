"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { TISNOVA } from "@/config/web";
import { KDY_VOLAT, POKYNY } from "@/lib/pokyny";
import { SCENARE_KRIZE } from "@/lib/scenare-krize";
import { Ikona } from "../ikony";
import { Vysilani } from "../krizove-vysilani";
import { Vlna } from "../letaky";
import { Piktogram } from "../piktogram";
import { Navod } from "./navod";
import s from "./tabule.module.css";
import { VyberKraje } from "./vyber-kraje";

/*
  Co dělat, když se něco stane: první věc na úvodu (24. 12. 2026,
  provozovatelka: „konkrétní pokyny úřadů, výcuc pro rychlou orientaci, jako
  na billboardech“). Dvanáct situací, u každé nejvýš čtyři kroky.

  Kroky jsou z úředních zdrojů (src/lib/pokyny.ts) a zdroj stojí hned pod
  nimi. Vlevo dlaždice s piktogramy jako na tabletu, vpravo plakát v opačných barvách než web: jediná
  taková plocha na stránce, takže je vidět první. Delší návod a kmitočty se rozbalí. První situace je otevřená, aby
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

/** Kolísavý, nebo rovný tón: u sirény jediný rozdíl, na kterém záleží, proto obrázkem. */
function TonySiren() {
  return (
    <div className="mt-4 grid grid-cols-2 gap-2.5">
      {([["kolisavy", "Kolísavý tón", "výstraha", "text-akcent"], ["rovny", "Rovný tón", "zkouška", "text-tlum2"]] as const).map(([tvar, ton, co, barva]) => (
        <div key={tvar} className="rounded-[16px] bg-plocha2 px-3.5 py-3">
          <Vlna tvar={tvar} trida={`h-7 w-full ${barva}`} />
          <p className="mt-2 text-drobne leading-tight text-tlum">{ton} <b className="block text-zaklad font-bold text-inkoust">{co}</b></p>
        </div>
      ))}
    </div>
  );
}

export function CoDelat({ kraj, onKraj }: { kraj: string | null; onKraj: (k: string | null) => void }) {
  const [vybrano, setVybrano] = useState(POKYNY[0].klic);
  const plakat = useRef<HTMLDivElement>(null);
  const p = POKYNY.find((x) => x.klic === vybrano) ?? POKYNY[0];
  const scenar = p.scenar ? SCENARE_KRIZE.find((x) => x.klic === p.scenar) : undefined;
  const vyber = (k: string) => {
    setVybrano(k);
    /* Na telefonu stojí kroky pod dlaždicemi: bez posunu by klepnutí vypadalo, že nic neudělalo. */
    if (!matchMedia("(min-width: 1024px)").matches) plakat.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section id="co-delat" aria-labelledby="co-delat-nadpis" className="scroll-mt-[92px]">
      <h2 id="co-delat-nadpis" className="text-[clamp(34px,4.9vw,64px)] font-bold leading-[0.98] tracking-[-0.045em] text-inkoust [text-wrap:balance]">Co dělat, když se něco stane</h2>
      <p className="mt-2.5 max-w-none text-male leading-snug text-tlum sm:text-zaklad">Pokyny úřadů ve zkratce. Nejsme úřad ani varovný systém.</p>

      <div className="mt-5 grid items-start gap-3 sm:mt-7 lg:grid-cols-12 lg:gap-4">
        <ul aria-label="Co se děje" className="bez-stropu grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:col-span-7 lg:gap-4">
          {POKYNY.map((x) => (
            <li key={x.klic}>
              <button type="button" aria-pressed={x.klic === p.klic} aria-controls="pokyn" onClick={() => vyber(x.klic)} data-mereni={`Pokyn: ${x.nazev}`} className={`${s.app} ${s.situace}`}>
                <Piktogram nazev={x.pikto} trida={s.velky} />
                <span className="text-[14px] font-bold leading-[1.15] tracking-[-0.01em] sm:text-[17px]">{x.nazev}</span>
              </button>
            </li>
          ))}
        </ul>

        <div id="pokyn" ref={plakat} aria-live="polite" className={`${s.plakat} lg:col-span-5`}>
          <h3 className="text-[30px] font-bold leading-none tracking-[-0.04em] text-inkoust sm:text-[38px]">{p.nazev}</h3>
          <ol key={p.klic} className={`bez-stropu mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 ${p.klic === "sirena" ? "" : "lg:mt-7 lg:gap-6"} ${s.kroky}`}>
            {p.kroky.map((k, i) => (
              <li key={k.co} className="flex items-center gap-4" style={{ animationDelay: `${i * 70}ms` }}>
                <span className={s.krok}><Piktogram nazev={k.pikto} trida="h-11 w-11 sm:h-12 sm:w-12" /><b className={s.cislo}>{i + 1}</b></span>
                <span className="min-w-0">
                  <span className="block text-[19px] font-bold leading-[1.15] tracking-[-0.02em] text-inkoust [text-wrap:balance] sm:text-[21px]">{k.co}</span>
                  {k.jak && <span className="mt-1 block text-male leading-snug text-tlum">{k.jak}</span>}
                </span>
              </li>
            ))}
          </ol>
          {p.klic === "sirena" ? <TonySiren /> : p.pozor && <p className="mt-4 max-w-none text-male font-semibold text-inkoust">{p.pozor}</p>}
          <div className="mt-auto pt-3">
            <p className="flex max-w-none flex-wrap items-center gap-x-5 pb-2 text-drobne text-tlum [&>a]:py-2">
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
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 rounded-[24px] bg-plocha px-5 py-4 sm:px-6 lg:mt-4">
        <p className="max-w-none text-male leading-snug text-tlum"><span className="block font-semibold text-inkoust">{KDY_VOLAT.ano}</span>{KDY_VOLAT.ne} <a href={KDY_VOLAT.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Tíseň: kdy volat" className="odkaz whitespace-nowrap">Kdy volat ↗</a></p>
        <ul aria-label="Tísňová čísla" className="bez-stropu flex gap-x-5 max-sm:w-full max-sm:justify-between sm:gap-x-9">
          {TISNOVA.map((t) => (
            <li key={t.cislo}><a href={`tel:${t.cislo}`} title={t.popis} data-mereni={`Tíseň: ${t.cislo}`} className="flex min-h-[48px] flex-col justify-center gap-1 text-inkoust hover:text-akcent-svetla"><span className="text-[24px] font-bold leading-none tracking-[-0.03em] tabular-nums">{t.cislo}</span><span className="text-[13px] leading-none text-tlum">{LINKA[t.cislo]}</span></a></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
