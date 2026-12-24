"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { KANALY } from "@/config/web";
import { kdyKratce } from "@/lib/cas";
import { slovoNovych, udalostiOd } from "@/lib/uvod/nove";
import { zapisNavstevu } from "@/lib/uvod/navsteva";
import type { RadkyUdalosti } from "@/lib/uvod/radky-typy";
import { Ikona } from "../ikony";

/** Co přibylo od minula. Kdo je tu poprvé, uvidí jen odkaz na týdenní přehled. */
export function OdMinula({ radky, ted, stare }: { radky: RadkyUdalosti; ted: number; stare: boolean }) {
  const [minule, setMinule] = useState<number | null>(null);
  useEffect(() => {
    try {
      const n = zapisNavstevu(localStorage.getItem("cp:navsteva"), Date.now());
      localStorage.setItem("cp:navsteva", JSON.stringify(n));
      setMinule(n.predchozi);
    } catch { /* bez úložiště se nic neukáže */ }
  }, []);
  const n = minule === null ? 0 : udalostiOd(radky, minule, ted);
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-male text-tlum sm:mt-4">
      <p className="max-w-none">{minule !== null && !stare && (n
        ? <>Od vaší poslední návštěvy ({kdyKratce(new Date(minule).toISOString(), ted)}): <a href="#udalosti" className="odkaz font-semibold">{n} {slovoNovych(n)}</a></>
        : <>Od vaší poslední návštěvy nic nového. Máte přehled.</>)}</p>
      <div className="flex flex-wrap items-center gap-x-6">
      {KANALY.telegram && <a href={KANALY.telegram} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Odebírat na Telegramu (úvod)" data-zapojeni="telegram" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-inkoust hover:text-akcent max-lg:hidden"><Ikona nazev="zvonek" velikost={16} tah={2.1} />Odebírat na Telegramu</a>}
      <Link href="/tyden/" data-mereni="Týden na jedné stránce" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-inkoust hover:text-akcent">Týden na jedné stránce<Ikona nazev="nahoru" velikost={12} tah={2.4} trida="rotate-90" /></Link>
      </div>
    </div>
  );
}
