import { denPraha } from "@/lib/cas";
import { TIPY_KYBER } from "@/lib/kyber";
import type { SouhrnInternetu } from "@/lib/kyber-souhrn";
import Link from "next/link";
import { Radek, Radky } from "../box";
import { Ikona } from "../ikony";
import { TLACITKO_OBRYS } from "./tabule";

/*
  Podvody a falešné zprávy. Na počítači přes celou šířku: tři pravidla vedle
  sebe, pod nimi, na co si dát pozor teď. Dřív box „Internet v Česku“ počítal články
  („útok na banky ×4“ byly čtyři zprávy o jednom útoku). Útoky mají místo
  v Co se stalo; tady je to, co z nich plyne pro člověka u telefonu.
*/
export interface ManipulaceVstup { nazev: string; slug: string; odhaleno: string }

export function BoxPodvodu({ internet, manipulace, ted }: { internet?: SouhrnInternetu; manipulace: ManipulaceVstup | null; ted: number }) {
  const podvody = internet?.podvody ?? [];
  const den = (iso: string) => denPraha(iso, ted);
  const IKONY = ["kyber", "hodiny", "telefon"] as const;
  return (
    <section id="podvody" aria-labelledby="podvody-nadpis" className="scroll-mt-[92px] rounded-[22px] bg-plocha px-[18px] py-5 sm:p-6">
      <h2 id="podvody-nadpis" className="nadpis-boxu">Pozor na podvody</h2>
      {/* Znění copywriterky (22. 12. 2026). */}
      <p className="mt-1.5 text-male leading-snug text-tlum">Falešné e-maily, SMS a hovory útočí na vaše osobní údaje. Nenechte se zneužít.</p>
      <ul className="bez-stropu mt-4 grid gap-3 @3xl:grid-cols-3 @3xl:gap-6">
        {TIPY_KYBER.map((t, i) => (
          <li key={t} className="flex items-center gap-3.5">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-akcent/15 text-akcent"><Ikona nazev={IKONY[i]} velikost={19} tah={1.9} /></span>
            <span className="min-w-0 text-male font-medium leading-snug text-inkoust">{t}</span>
          </li>
        ))}
      </ul>
      <div className="@3xl:mt-1 @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_auto] @3xl:items-end @3xl:gap-8">
        {podvody.length > 0 || manipulace ? (
          <Radky navesti="Na co si dát pozor">
            {podvody.slice(0, 1).map((z) => <Radek key={z.id} kam={z.odkaz} ven nazev={z.titulek} popis={`${z.vydavatel ?? "médium"}, ${den(z.kdy)}`} mereni="Podvody: zpráva" />)}
            {manipulace && <Radek kam={`/manipulace/#${manipulace.slug}`} nazev={manipulace.nazev} popis={`rozbor manipulace, odhaleno ${den(manipulace.odhaleno)}`} mereni="Podvody: manipulace" />}
          </Radky>
        ) : <span />}
        <Link href="/typy-utoku/#podvod" data-mereni="Podvody: jak poznat" className={`${TLACITKO_OBRYS} mt-5 w-full @3xl:mb-3 @3xl:w-auto`}>Jak podvod poznat a co udělat</Link>
      </div>
    </section>
  );
}
