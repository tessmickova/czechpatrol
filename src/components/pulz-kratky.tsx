"use client";

import Link from "next/link";
import { useZiveHodiny } from "@/lib/cas-klient";
import { SBER_JAK_CASTO } from "@/config/web";
import type { Pulz } from "@/lib/pulz";

/*
  Pulz hlídky v horním pruhu (24. 9. 2026): jedna řádka místo samostatné
  lišty. Tečka, čas od průchodu (tiká), zdroje a nové zprávy. Po pěti
  hodinách bez průchodu tečka zešedne a slovo se změní na „stojí“.

  Odkaz na stav zdrojů (26. 9. 2026): pruh měl jen title, takže klepnutí
  na „Hlídka běží“ — na mobilu jediná cesta k podrobnostem — nic neudělalo
  (audit mrtvých kliků).
*/
/*
  22. 12. 2026 (copywriter): lišta nad menu je pryč, pulz stojí v úvodu pod
  tlačítky — bez tečky (tečky mají jen boxy Souhrn situace a Internet).
*/
export function PulzKratky({ pulz, ted, bezTecky = false }: { pulz: Pulz; ted: number; bezTecky?: boolean }) {
  const nyni = useZiveHodiny(ted);
  const min = pulz.kdy ? Math.max(0, Math.round((nyni - new Date(pulz.kdy).getTime()) / 60_000)) : null;
  const stoji = min === null || min > 5 * 60;
  const kdy = min === null ? "bez záznamu" : min < 1 ? "právě teď" : min < 60 ? `před ${min} min` : `před ${Math.floor(min / 60)} h`;
  return (
    <Link href="/zdroje/" className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-tlum2 hover:text-inkoust" title={pulz.kdy ? `Poslední průchod sběru ${new Date(pulz.kdy).toLocaleString("cs-CZ")} · sběr ${SBER_JAK_CASTO} · stav zdrojů` : `Sběr ${SBER_JAK_CASTO} · stav zdrojů`}>
      <span className="flex items-center gap-1.5 font-semibold text-tlum">
        {!bezTecky && <span className="relative flex h-2 w-2">
          <span className={`relative inline-flex h-2 w-2 rounded-full ${stoji ? "bg-tlum2" : "bg-klid"}`} />
        </span>}
        {stoji ? (bezTecky ? "Sběr zpráv stojí" : "Hlídka") : "Hlídka běží"}
      </span>
      {/* Jen čas. Počty zdrojů a nových zpráv jsou provozní údaj a patří na /zdroje/ (2. 11. 2026). */}
      <span className="cislice">{kdy}</span>
    </Link>
  );
}
