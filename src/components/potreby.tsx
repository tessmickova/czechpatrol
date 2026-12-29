import Link from "next/link";
import { datumPraha } from "@/lib/cas";
import { POTREBY, POTREBY_OVERENO, POTREBY_ZDROJE, SOBESTACNOST } from "@/lib/potreby";
import { Ikona } from "./ikony";

/*
  Příprava pro lidi, na které se obecné rady nehodí. Rozbalovací řádky jsou
  <details>: fungují bez skriptů, z klávesnice i ve čtečce, a volba nikam
  neodchází.
*/
export function Potreby() {
  return (
    <section id="potreby" aria-labelledby="potreby-nadpis" className="mb-12 scroll-mt-20">
      <h2 id="potreby-nadpis" className="titul-mensi leading-tight">Co přidat podle toho, jak žijete</h2>
      <p className="mt-1.5 text-male text-tlum">Rozklikněte, co se vás týká. Nic neukládáme ani neodesíláme.</p>
      <div className="mt-4 divide-y divide-linka border-y border-linka">
        {POTREBY.map((p) => (
          <details key={p.klic} className="group/potreba">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
              <Ikona nazev={p.ikona} velikost={18} tah={1.9} trida="shrink-0 text-tlum" />
              <span className="min-w-0 flex-1 text-zaklad font-semibold leading-snug text-inkoust">{p.nazev}</span>
              <Ikona nazev="dolu" velikost={13} tah={2} trida="shrink-0 text-tlum2 transition-transform group-open/potreba:rotate-180" />
            </summary>
            <ul className="space-y-2 pb-4 pl-[30px] text-zaklad leading-relaxed text-tlum">
              {p.kroky.map((k) => <li key={k.co}>{k.co}{k.nase && <span className="whitespace-nowrap text-drobne text-tlum2"> (naše rada)</span>}</li>)}
            </ul>
          </details>
        ))}
      </div>
      <h3 className="mt-8 text-velke font-bold leading-tight text-inkoust">Osm věcí, které jdou udělat dnes a zadarmo</h3>
      <ul className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {SOBESTACNOST.map((x) => <li key={x.nazev} className="text-zaklad leading-snug text-tlum"><b className="font-semibold text-inkoust">{x.nazev}.</b> {x.krok}</li>)}
      </ul>
      <p className="mt-4 text-drobne leading-relaxed text-tlum">
        Podle {POTREBY_ZDROJE.map((z, i) => <span key={z.url}>{i > 0 && " a "}<a href={z.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{z.nazev}</a></span>)}, ověřeno {datumPraha(POTREBY_OVERENO)}. Rady označené „naše rada“ odborník zatím neposoudil. <Link href="/offline/" className="odkaz">Pokyny k vytištění</Link>
      </p>
    </section>
  );
}
