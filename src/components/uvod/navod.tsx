import Link from "next/link";
import type { ScenarKrize } from "@/lib/scenare-krize";
import { Ikona } from "../ikony";

/** Podrobný návod ze scénářů: co udělat, když to nastane, a co předem. */
export function Navod({ x }: { x: ScenarKrize }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-5 @2xl:grid-cols-2 @2xl:gap-10">
        {[{ n: "Když to nastane", b: x.kdyzNastane }, { n: "Co udělat předem", b: x.predem }].map((c) => (
          <div key={c.n}>
            <h4 className="text-male font-bold text-inkoust">{c.n}</h4>
            <ul className="mt-2 space-y-2">
              {c.b.map((t) => <li key={t} className="flex gap-2.5 text-male leading-snug text-tlum"><Ikona nazev="fajfka" velikost={14} tah={2.4} trida="mt-[3px] shrink-0 text-akcent" /><span>{t}</span></li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="flex flex-wrap gap-x-4 text-drobne text-tlum2 [&>a]:py-1.5">
        {x.odkazy.map((o) => o.url.startsWith("/") ? <Link key={o.url} href={o.url} className="odkaz">{o.nazev}</Link> : <a key={o.url} href={o.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{o.nazev} ↗</a>)}
        {x.typ && <Link href={`/typy-utoku/#${x.typ}`} className="odkaz">Doložené případy</Link>}
      </p>
    </div>
  );
}
