"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { kdyKratce } from "@/lib/cas";
import type { KrajWebu } from "@/lib/kraje";
import type { PocasiNaTabuli } from "@/lib/uvod/pocasi";
import { NAZEV_STUPNE, ODKAZ_CHMI, platnostVystrahy, uzemiVystrahy, type VystrahaUvodu, type VystrahyUvodu } from "@/lib/uvod/vystrahy";
import { Piktogram } from "../piktogram";
import s from "./tabule.module.css";

/*
  Počasí má jediné místo: dlaždici nahoře (30. 12. 2026, provozovatelka:
  „do úředních výstrah nedávat počasí, to bude mít pouze info v tom malém
  okénku nahoře“). Podrobnosti se otevřou najetím, klávesnicí i klepnutím.
  Znění a doporučení jsou doslova od ČHMÚ, vlastní rady web nepřidává.
*/
const PASMO = { nizky: "zluta", vysoky: "oranzova", extremni: "cervena" } as const;
const NEJVYS = 4;

function Vystraha({ v, kraj, ted }: { v: VystrahaUvodu; kraj: KrajWebu | null; ted: number }) {
  return (
    <li className={`py-3 ${v.stupen && !v.predbezne ? s[PASMO[v.stupen]] : s.zadna}`}>
      <p className="flex items-baseline justify-between gap-3"><b className="text-zaklad font-bold leading-snug text-inkoust">{v.jev}</b><span className={`shrink-0 text-drobne font-semibold ${v.stupen && !v.predbezne ? s.slovo : "text-tlum"}`}>{v.predbezne ? "předběžně" : v.stupen ? NAZEV_STUPNE[v.stupen].split(", ")[1] : "výstraha"}</span></p>
      <p className="text-drobne leading-snug text-tlum">{platnostVystrahy(v, ted)}, {uzemiVystrahy(v, kraj)}</p>
      {v.pokyn && <p className="mt-1.5 text-male leading-snug text-inkoust">{v.pokyn}</p>}
    </li>
  );
}

export function DlazdicePocasi({ v, pocasi, kraj, ted }: { v: VystrahyUvodu; pocasi: PocasiNaTabuli; kraj: KrajWebu | null; ted: number }) {
  const [otevreno, setOtevreno] = useState(false);
  /* Klepnutí okno připne: po odjetí myši nezmizí pod rukama. */
  const pripnuto = useRef(false);
  const obal = useRef<HTMLDivElement>(null);
  const tlacitko = useRef<HTMLButtonElement>(null);
  const zavri = () => { pripnuto.current = false; setOtevreno(false); };
  useEffect(() => {
    if (!otevreno) return;
    const mimo = (e: Event) => { if (!obal.current?.contains(e.target as Node)) zavri(); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { zavri(); tlacitko.current?.focus({ preventScroll: true }); } };
    document.addEventListener("pointerdown", mimo);
    document.addEventListener("focusin", mimo);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", mimo); document.removeEventListener("focusin", mimo); document.removeEventListener("keydown", esc); };
  }, [otevreno]);
  const mys = (e: PointerEvent, co: boolean) => { if (e.pointerType === "mouse" && !pripnuto.current) setOtevreno(co); };
  const vse = [...v.moje, ...v.jinde];
  const barva = pocasi.pasmo ? s[pocasi.pasmo] : s.zadna;
  return (
    <div ref={obal} className="h-full lg:relative" onPointerEnter={(e) => mys(e, true)} onPointerLeave={(e) => mys(e, false)}>
      <button ref={tlacitko} type="button" aria-expanded={otevreno} aria-controls="pocasi-okno" data-mereni="Právě teď: Počasí"
        onClick={() => { if (pripnuto.current) zavri(); else { pripnuto.current = true; setOtevreno(true); } }}
        className={`${s.app} ${s.radek} ${s.zivy} ${s.horni} ${barva === s.cervena ? s.vystrazna : barva} ${pocasi.pasmo ? s.hlasi : s.klidna}`}>
        <Piktogram nazev="mrak" trida="h-7 w-7 shrink-0" />
        <span className="min-w-0"><span className="block text-male font-bold leading-tight max-lg:text-[13px]">Počasí</span><span className={`block text-[13px] leading-tight max-lg:text-[12px] ${pocasi.pasmo ? `font-semibold ${s.slovo}` : "text-tlum"}`}>{pocasi.slovo}</span></span>
      </button>
      {/* Mezera nad oknem patří k němu, ať se cestou myši nezavře. */}
      <div id="pocasi-okno" hidden={!otevreno} className="absolute inset-x-0 top-full z-20 pt-2 lg:left-auto lg:w-[380px]">
        <section aria-label="Počasí a výstrahy ČHMÚ" className="max-h-[70vh] overflow-y-auto rounded-[20px] border border-linka bg-plocha p-5 text-left shadow-[0_18px_50px_rgb(0_0_0/0.45)]">
          <h2 className="text-velke font-bold leading-tight tracking-[-0.02em] text-inkoust">{v.odpoved}</h2>
          {v.doplnek && <p className="mt-1 text-male leading-snug text-tlum">{v.doplnek}</p>}
          {vse.length > 0 && <ul className="bez-stropu mt-2 divide-y divide-linka border-t border-linka">{vse.slice(0, NEJVYS).map((x) => <Vystraha key={x.klic} v={x} kraj={v.moje.includes(x) ? kraj : null} ted={ted} />)}</ul>}
          <p className="mt-2 flex flex-wrap items-center justify-between gap-x-4 text-drobne text-tlum2">
            <a href={ODKAZ_CHMI} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Počasí: web ČHMÚ" className="odkaz inline-flex min-h-[44px] items-center gap-1.5 text-male font-semibold">{vse.length > NEJVYS ? `Všech ${vse.length} výstrah na webu ČHMÚ` : "Celé znění na webu ČHMÚ"}<span aria-hidden>↗</span></a>
            {v.cteno && <span>načteno {kdyKratce(v.cteno, ted)}</span>}
          </p>
        </section>
      </div>
    </div>
  );
}
