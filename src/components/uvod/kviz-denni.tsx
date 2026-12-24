"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ctiStavKvizu, denKvizu, odpovez, otazkaDne, type StavKvizu } from "@/lib/uvod/kviz-denni";
import { Ikona } from "../ikony";
import { Piktogram } from "../piktogram";
import { Konfety } from "../konfety";
import { NADPIS } from "./sekce";
import { sklon } from "../zeme";
import k from "./navrat.module.css";

const KLIC = "cp:kviz-denni";

/** Jedna otázka denně. Výsledek zůstává v prohlížeči, nikam se neposílá. */
export function KvizDenni({ ted }: { ted: number }) {
  const den = denKvizu(ted), o = otazkaDne(den);
  const [stav, setStav] = useState<StavKvizu | null>(null);
  const [slavi, setSlavi] = useState(false);
  const [zkopirovano, setZkopirovano] = useState(false);
  useEffect(() => { try { setStav(ctiStavKvizu(localStorage.getItem(KLIC))); } catch { /* bez úložiště jen nepamatuje */ } }, []);
  const dnes = stav?.den === den ? stav : null;
  const uhodl = dnes?.volba === o.pravda;
  const klepni = (volba: boolean) => {
    const n = odpovez(stav, den, volba);
    setStav(n); setSlavi(volba === o.pravda);
    try { localStorage.setItem(KLIC, JSON.stringify(n)); } catch { /* nevadí */ }
  };
  const posli = async () => {
    const text = `Pravda, nebo manipulace? „${o.tvrzeni}“ Zkuste to taky:`, url = "https://czechpatrol.cz/#kviz";
    try {
      if (navigator.share) await navigator.share({ text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); setZkopirovano(true); }
    } catch { /* sdílení zavřel */ }
  };
  return (
    <section id="kviz" aria-labelledby="kviz-nadpis" className={k.karta}>
      {slavi && <Konfety klic={den} />}
      <div className="flex items-baseline justify-between gap-4"><h2 id="kviz-nadpis" className={NADPIS}>Pravda, nebo manipulace?</h2><span className="shrink-0 text-drobne text-tlum">otázka dne</span></div>
      <p className={k.tvrzeni}>„{o.tvrzeni}“</p>
      {!dnes && <span aria-hidden className={k.obrazek}><Piktogram nazev="overit" trida="h-full w-full" /></span>}
      <div aria-live="polite" className="mt-auto">
        {!dnes ? (
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {[true, false].map((v) => <button key={String(v)} type="button" onClick={() => klepni(v)} data-mereni={`Kvíz: ${v ? "pravda" : "manipulace"}`} className={k.volba}>{v ? "Pravda" : "Manipulace"}</button>)}
          </div>
        ) : (
          <>
            <p className={`flex items-center gap-2.5 text-vetsi font-bold ${uhodl ? "text-klid-text" : "text-pozor-text"}`}><Ikona nazev={uhodl ? "fajfka" : "info"} velikost={20} tah={2.4} />{uhodl ? "Správně. " : "Tentokrát ne. "}Je to {o.pravda ? "pravda" : "manipulace"}.</p>
            <p className="mt-2 text-zaklad leading-relaxed text-inkoust">{o.proc} <Link href={`/manipulace/#${o.kampan}`} data-mereni="Kvíz: celý případ" className="odkaz whitespace-nowrap">Celý případ</Link></p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-male text-tlum"><b className="text-inkoust">{dnes.spravne} z {dnes.dni}</b> správně · další otázka zítra</p>
              <button type="button" onClick={posli} data-mereni="Kvíz: poslat" className={k.maly}>{zkopirovano ? "Zkopírováno" : "Poslat známým"}</button>
            </div>
          </>
        )}
      </div>
      {stav && !dnes && <p className="mt-3 text-drobne text-tlum">Zatím {stav.spravne} z {stav.dni} {sklon(stav.dni, "odpovědi", "odpovědí", "odpovědí")} správně.</p>}
    </section>
  );
}
