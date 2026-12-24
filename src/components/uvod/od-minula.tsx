"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { KANALY } from "@/config/web";
import { kdyKratce } from "@/lib/cas";
import { slovoNovych, udalostiOd, type VyberNovych } from "@/lib/uvod/nove";
import { zapisNavstevu } from "@/lib/uvod/navsteva";
import type { RadkyUdalosti } from "@/lib/uvod/radky-typy";
import { Ikona } from "../ikony";

/** Kdy tu člověk byl naposledy. Zapisuje se jednou na stránku, proto stojí mimo řádek, který je na telefonu jinde než na počítači. */
export function useMinule(): number | null {
  const [minule, setMinule] = useState<number | null>(null);
  useEffect(() => {
    try {
      const n = zapisNavstevu(localStorage.getItem("cp:navsteva"), Date.now());
      localStorage.setItem("cp:navsteva", JSON.stringify(n));
      setMinule(n.predchozi);
    } catch { /* bez úložiště se nic neukáže */ }
  }, []);
  return minule;
}

/** Co přibylo od minula. Kdo je tu poprvé, uvidí jen odkaz na týdenní přehled. */
export function OdMinula({ radky, ted, stare, minule, onNove }: { radky: RadkyUdalosti; ted: number; stare: boolean; minule: number | null; onNove: (v: VyberNovych) => void }) {
  const n = minule === null ? 0 : udalostiOd(radky, minule, ted);
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-male text-tlum sm:mt-4 max-lg:mt-0">
      <p className="max-w-none">{minule !== null && !stare && (n
        ? <>Od vaší poslední návštěvy ({kdyKratce(new Date(minule).toISOString(), ted)}): <a href="#udalosti" onClick={() => onNove("minule")} data-mereni="Od minula: nové události" className="odkaz inline-block py-2.5 font-semibold">{n} {slovoNovych(n)}</a></>
        : <>Od vaší poslední návštěvy nic nového. Máte přehled.</>)}</p>
      <div className="flex flex-wrap items-center gap-x-6">
      {KANALY.telegram && <a href={KANALY.telegram} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Odebírat na Telegramu (úvod)" data-zapojeni="telegram" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-inkoust hover:text-akcent"><Ikona nazev="zvonek" velikost={16} tah={2.1} />Odebírat na Telegramu</a>}
      <Link href="/tyden/" data-mereni="Týden na jedné stránce" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-inkoust hover:text-akcent">Týden na jedné stránce<Ikona nazev="nahoru" velikost={12} tah={2.4} trida="rotate-90" /></Link>
      </div>
    </div>
  );
}
