import Link from "next/link";
import { incidenty } from "@/lib/data";
import type { SnimekKyber, ZpravaKyber } from "@/lib/kyber";
import { sestavPrehledTypu, type PrehledTypu } from "@/lib/typy-utoku";
import { Ikona } from "./ikony";
import archivKyber from "../../data/kyber-archiv.json";
import snimekKyber from "../../data/kyber.json";

/*
  Stránka „Typy útoků“ (3. 11. 2026). Pořadí podle naší evidence, u každého
  typu co to je, co předem, co když nastane a úřední odkazy. Počty a příklady
  jsou pryč (30. 12. 2026): člověk sem jde pro radu, ne pro statistiku.
*/
const VEN = "nofollow noopener noreferrer";

export function prehledTypu(): PrehledTypu[] {
  const zpravy = [...(snimekKyber as SnimekKyber).zpravy, ...(archivKyber as ZpravaKyber[])];
  return sestavPrehledTypu(incidenty(), zpravy);
}

function Body({ nadpis, polozky }: { nadpis: string; polozky: string[] }) {
  return (
    <div>
      <h3 className="nadpis-boxu">{nadpis}</h3>
      <ul className="mt-2 space-y-1.5">
        {polozky.map((p) => (
          <li key={p} className="flex gap-2.5 text-zaklad leading-relaxed text-tlum">
            <span aria-hidden className="mt-[10px] h-[4px] w-[4px] shrink-0 rounded-full bg-inkoust" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TypyUtokuPrehled({ prehled }: { prehled: PrehledTypu[] }) {
  return (
    <div className="min-w-0">
      {/* Pořadí na jeden pohled: číslo, název, pruh v délce počtu doložených záznamů (podle nich je pořadí). Neutrální: počet není výstraha. */}
      <ol className="divide-y divide-linka">
        {prehled.map((p, i) => {
          return (
            <li key={p.typ.klic}>
              <a href={`#${p.typ.klic}`} className="group flex items-center gap-3 py-2.5 hover:text-akcent">
                <span className="cislice w-[22px] shrink-0 text-male text-tlum2">{i + 1}.</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-zaklad font-semibold leading-snug text-inkoust group-hover:text-akcent">{p.typ.nazev}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>

      <div className="mt-10 space-y-10">
        {prehled.map((p, i) => (
          <section key={p.typ.klic} id={p.typ.klic} aria-labelledby={`typ-${p.typ.klic}`} className="scroll-mt-20 border-t border-linka pt-7">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 id={`typ-${p.typ.klic}`} className="podnadpis text-velke"><span className="cislice mr-2 text-tlum2">{i + 1}.</span>{p.typ.nazev}</h2>
            </div>
            <p className="mt-3 text-zaklad leading-relaxed text-tlum">{p.typ.coToJe}</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Body nadpis="Předem" polozky={p.typ.predem} />
              <Body nadpis="Když nastane" polozky={p.typ.kdyzNastane} />
            </div>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-male">
              <span className="text-tlum2">Oficiální postup:</span>
              {p.typ.odkazy.map((o) => o.url.startsWith("/")
                ? <Link key={o.url} href={o.url} className="inline-flex items-center gap-1 font-semibold text-inkoust hover:text-akcent">{o.nazev} <Ikona nazev="nahoru" velikost={11} tah={2} trida="rotate-90" /></Link>
                : <a key={o.url} href={o.url} target="_blank" rel={VEN} className="inline-flex items-center gap-1 font-semibold text-inkoust hover:text-akcent">{o.nazev} <Ikona nazev="nahoru" velikost={11} tah={2} trida="rotate-45" /></a>)}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
