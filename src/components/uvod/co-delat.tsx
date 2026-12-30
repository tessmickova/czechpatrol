"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { TISNOVA } from "@/config/web";
import { KDY_VOLAT, overenoSlovy, POKYNY } from "@/lib/pokyny";
import { OTAZKY_POKYNU } from "@/lib/otazky";
import { Otazky } from "../otazky";
import { Vlna } from "../letaky";
import { Piktogram } from "../piktogram";
import { AkcePokynu } from "./akce-pokynu";
import { NADPIS } from "./sekce";
import s from "./tabule.module.css";

/*
  Co dělat, když se něco stane (24. 12. 2026,
  provozovatelka: „konkrétní pokyny úřadů, výcuc pro rychlou orientaci, jako
  na billboardech“). Dvanáct situací, u každé nejvýš čtyři kroky.

  Kroky jsou z úředních zdrojů (src/lib/pokyny.ts) a zdroj stojí hned pod
  nimi. Vlevo dlaždice s piktogramy jako na tabletu, vpravo plakát v opačných barvách než web: jediná
  taková plocha na stránce, takže je vidět první. Delší návod a kmitočty se rozbalí. V běžný den
  jsou na úvodu jen dlaždice (CoDelatKratce), kroky se rozbalí.

  Web není varovný systém a říká to tady, ne až v patičce.
*/
const LINKA: Record<string, string> = { "112": "tíseň", "150": "hasiči", "155": "záchranka", "158": "policie" };

/** Kolísavý, nebo rovný tón: u sirény jediný rozdíl, na kterém záleží, proto obrázkem. */
function TonySiren() {
  return (
    <div className="mt-3.5 grid grid-cols-2 gap-2">
      {([["kolisavy", "Kolísavý tón", "výstraha", "text-akcent"], ["rovny", "Rovný tón", "zkouška", "text-tlum2"]] as const).map(([tvar, ton, co, barva]) => (
        <div key={tvar} className="flex items-center gap-3 rounded-[14px] bg-plocha2 px-3 py-2">
          <Vlna tvar={tvar} trida={`h-5 w-12 shrink-0 max-[359px]:hidden ${barva}`} />
          <p className="text-[13px] leading-tight text-tlum">{ton} <b className="block text-male font-bold text-inkoust">{co}</b></p>
        </div>
      ))}
    </div>
  );
}

type Props = { kraj: string | null; onKraj: (k: string | null) => void };

function Plakat({ p, kraj, onKraj, trida }: Props & { p: (typeof POKYNY)[number]; trida: string }) {
  return (
    <div className={`${s.plakat} ${trida}`}>
      <h3 className="text-[24px] font-bold leading-none tracking-[-0.035em] text-inkoust sm:text-[28px]">{p.nazev}</h3>
      <ol key={p.klic} className={`bez-stropu mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 ${p.klic === "sirena" ? "" : "lg:mt-5 lg:gap-4"} ${s.kroky}`}>
        {p.kroky.map((k, i) => (
          <li key={k.co} className="flex items-center gap-3.5" style={{ animationDelay: `${i * 70}ms` }}>
            <span className={s.krok}><Piktogram nazev={k.pikto} trida="h-8 w-8" /><b className={s.cislo}>{i + 1}</b></span>
            <span className="min-w-0">
              <span className="block text-[17px] font-bold leading-[1.15] tracking-[-0.02em] text-inkoust [text-wrap:balance] sm:text-[18px]">{k.co}</span>
              {k.jak && <span className="mt-0.5 block text-drobne leading-snug text-tlum">{k.jak}</span>}
            </span>
          </li>
        ))}
      </ol>
      {p.klic === "sirena" ? <TonySiren /> : null}
      {p.pozor && <p className="mt-3 max-w-none text-drobne font-semibold text-inkoust">{p.pozor}</p>}
      <div className="mt-auto pt-2">
        <p className="flex max-w-none flex-wrap items-center gap-x-5 pb-1 text-drobne text-tlum [&>a]:py-1.5">
          <a href={p.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" data-mereni={`Pokyn: zdroj ${p.klic}`} className="odkaz">{p.zdroj.nazev} ↗</a>
          {p.dalsiZdroj && <a href={p.dalsiZdroj.url} target="_blank" rel="nofollow noopener noreferrer" data-mereni={`Pokyn: další zdroj ${p.klic}`} className="odkaz">{p.dalsiZdroj.nazev} ↗</a>}
          <span className="py-1.5">{overenoSlovy(p)}</span>
          {p.odkaz && <Link href={p.odkaz.kam} data-mereni={`Pokyn: ${p.odkaz.nazev}`} className="odkaz">{p.odkaz.nazev}</Link>}
        </p>
        <AkcePokynu key={p.klic} p={p} kraj={kraj} onKraj={onKraj} />
      </div>
    </div>
  );
}

/** Čísla až za kroky a bez výzvy: v krizi mají zůstat volná pro ty, komu jde o život (24. 12. 2026). */
function Tisen({ trida }: { trida: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-x-8 gap-y-1 rounded-[20px] bg-plocha px-4 py-2 sm:px-5 ${trida}`}>
      <p className="max-w-none text-drobne leading-snug text-tlum max-sm:pt-1"><span className="font-semibold text-inkoust">{KDY_VOLAT.ano}</span> {KDY_VOLAT.ne} <a href={KDY_VOLAT.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Tíseň: kdy volat" className="odkaz whitespace-nowrap">Kdy volat ↗</a></p>
      <ul aria-label="Tísňová čísla" className="bez-stropu flex gap-x-5 max-sm:w-full max-sm:justify-between sm:gap-x-6">
        {TISNOVA.map((t) => (
          <li key={t.cislo}><a href={`tel:${t.cislo}`} title={t.popis} data-mereni={`Tíseň: ${t.cislo}`} className="flex min-h-[44px] items-center gap-1.5 text-inkoust max-sm:flex-col max-sm:justify-center max-sm:gap-1 hover:text-akcent-svetla"><span className="text-[19px] font-bold leading-none tracking-[-0.03em] tabular-nums">{t.cislo}</span><span className="text-[13px] leading-none text-tlum">{LINKA[t.cislo]}</span></a></li>
        ))}
      </ul>
    </div>
  );
}

const posun = (kam: HTMLElement | null) => {
  /* Na telefonu stojí kroky pod dlaždicemi: bez posunu by klepnutí vypadalo, že nic neudělalo. */
  if (!matchMedia("(min-width: 1024px)").matches) kam?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
};

/**
 * Zmenšené pokyny mezi mapou a událostmi (30. 12. 2026, provozovatelka: „tak
 * aby události nebyly příliš daleko ve scrollu“). Vidět jsou jen situace,
 * kroky se rozbalí až po klepnutí; druhé klepnutí je zavře.
 */
export function CoDelatKratce({ kraj, onKraj }: Props) {
  const [vybrano, setVybrano] = useState<string | null>(null);
  const kroky = useRef<HTMLDivElement>(null);
  const p = POKYNY.find((x) => x.klic === vybrano) ?? null;
  const vyber = (k: string) => {
    const nove = k === vybrano ? null : k;
    setVybrano(nove);
    if (nove) requestAnimationFrame(() => posun(kroky.current));
  };
  return (
    <section id="co-delat" aria-labelledby="co-delat-nadpis" className="scroll-mt-[92px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <h2 id="co-delat-nadpis" className={NADPIS}>Co dělat, když se něco stane</h2>
        <p className="max-w-none text-drobne text-tlum">V ohrožení života volejte <a href="tel:112" data-mereni="Tíseň: 112 (zkráceně)" className="relative font-bold text-inkoust after:absolute after:-inset-x-3 after:-inset-y-3">112</a></p>
      </div>
      <ul aria-label="Situace" className={`bez-stropu mt-3 sm:mt-3.5 ${s.situaceKratce}`}>
        {POKYNY.map((x) => (
          <li key={x.klic}>
            <button type="button" aria-expanded={x.klic === vybrano} aria-pressed={x.klic === vybrano} aria-controls="pokyn" onClick={() => vyber(x.klic)} data-mereni={`Pokyn: ${x.nazev}`} className={`${s.app} ${s.situace} ${s.mala}`}>
              <Piktogram nazev={x.pikto} trida="h-8 w-8 shrink-0" />
              <span className="text-[12.5px] font-bold leading-[1.15] tracking-[-0.015em]">{x.nazev}</span>
            </button>
          </li>
        ))}
      </ul>
      <noscript><p className="mt-3 text-male"><a href="/offline/" className="odkaz">Kroky ke každé situaci</a></p></noscript>
      <div id="pokyn" ref={kroky} aria-live="polite" className="scroll-mt-[92px]">
        {p && (
          <div className="mt-3 grid items-start gap-3 lg:grid-cols-12">
            <Plakat p={p} kraj={kraj} onKraj={onKraj} trida="lg:col-span-6" />
            <div className="space-y-3 lg:col-span-6">
              {OTAZKY_POKYNU[p.klic] && <Otazky naseRada otazky={OTAZKY_POKYNU[p.klic]} trida="grid gap-3 [&>div]:rounded-[20px] [&>div]:bg-plocha [&>div]:p-5" />}
              <Tisen trida="" />
              <button type="button" onClick={() => { setVybrano(null); document.getElementById("co-delat")?.scrollIntoView({ block: "nearest" }); }} className={s.dalsi}>Zavřít</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** Celé pokyny: jen při mimořádném signálu, kdy stojí nad vším. */
export function CoDelat({ kraj, onKraj, dalsi }: Props & { /** Dlaždice, které vedou na zbytek stránky. */ dalsi?: ReactNode }) {
  const [vybrano, setVybrano] = useState(POKYNY[0].klic);
  const plakat = useRef<HTMLDivElement>(null);
  const p = POKYNY.find((x) => x.klic === vybrano) ?? POKYNY[0];
  const vyber = (k: string) => {
    setVybrano(k);
    posun(plakat.current);
  };
  return (
    <section id="co-delat" aria-labelledby="co-delat-nadpis" className="scroll-mt-[92px]">
      <h2 id="co-delat-nadpis" className="text-[clamp(23px,6.7vw,44px)] font-bold leading-[1.02] tracking-[-0.045em] text-inkoust [text-wrap:balance]">Co dělat, když se něco stane</h2>
      <p className="mt-1.5 max-w-none text-male leading-snug text-tlum">Co radí hasiči a policie, zkráceně a se zdrojem.</p>

      <div className="mt-4 grid items-start gap-3 sm:mt-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
        <ul aria-label="Situace" className="bez-stropu grid grid-cols-3 gap-2 min-[360px]:grid-cols-4 sm:grid-cols-6 sm:gap-3 lg:grid-cols-4">
          {POKYNY.map((x) => (
            <li key={x.klic}>
              <button type="button" aria-pressed={x.klic === p.klic} aria-controls="pokyn" onClick={() => vyber(x.klic)} data-mereni={`Pokyn: ${x.nazev}`} className={`${s.app} ${s.situace}`}>
                <Piktogram nazev={x.pikto} trida={s.velky} />
                <span className="text-[13px] font-bold leading-[1.15] tracking-[-0.015em] lg:text-[15px]">{x.nazev}</span>
              </button>
            </li>
          ))}
        </ul>
        {dalsi}
        </div>

        <div id="pokyn" ref={plakat} aria-live="polite" className="lg:col-span-5"><Plakat p={p} kraj={kraj} onKraj={onKraj} trida="" /></div>
      </div>

      {/* Otázky, které zůstanou v hlavě i po přečtení kroků. */}
      {OTAZKY_POKYNU[p.klic] && (
        <div className="mt-6 sm:mt-8">
          <h3 className="text-velke font-bold leading-tight tracking-[-0.02em] text-inkoust">Časté otázky</h3>
          <Otazky naseRada otazky={OTAZKY_POKYNU[p.klic]} trida="mt-3 grid gap-3 md:grid-cols-3 [&>div]:rounded-[20px] [&>div]:bg-plocha [&>div]:p-5" />
        </div>
      )}

      <Tisen trida="mt-6 sm:mt-8" />
    </section>
  );
}
