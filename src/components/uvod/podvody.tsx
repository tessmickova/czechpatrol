import { denPraha } from "@/lib/cas";
import { TIPY_KYBER } from "@/lib/kyber";
import type { SouhrnInternetu } from "@/lib/kyber-souhrn";
import Link from "next/link";
import { Radek, Radky } from "../box";
import { Sekce } from "./sekce";
import { TLACITKO_OBRYS } from "./tabule";

/*
  Podvody a falešné zprávy. Tři pravidla vedle sebe, pod nimi, na co si dát pozor teď. Dřív box „Internet v Česku“ počítal články
  („útok na banky ×4“ byly čtyři zprávy o jednom útoku). Útoky mají místo
  v Co se stalo; tady je to, co z nich plyne pro člověka u telefonu.
*/
export interface ManipulaceVstup { nazev: string; slug: string; odhaleno: string }

export function BoxPodvodu({ internet, manipulace, ted }: { internet?: SouhrnInternetu; manipulace: ManipulaceVstup | null; ted: number }) {
  const podvody = internet?.podvody ?? [];
  const den = (iso: string) => denPraha(iso, ted);
  return (
    <Sekce id="podvody" nadpis="Pozor na podvody" akce={<Link href="/typy-utoku/#podvod" data-mereni="Podvody: jak poznat" className={`${TLACITKO_OBRYS} max-sm:w-full`}>Jak podvod poznat</Link>}>
      <ul className="bez-stropu grid gap-y-5 sm:grid-cols-3 sm:gap-x-8">
        {TIPY_KYBER.map((t) => <li key={t} className="text-[18px] font-bold leading-[1.3] tracking-[-0.01em] text-inkoust [text-wrap:pretty] sm:text-[19px]">{t}</li>)}
      </ul>
      {(podvody.length > 0 || manipulace) && (
        <Radky navesti="Na co si dát pozor teď" trida="sm:!mt-8">
          {podvody.slice(0, 1).map((z) => <Radek key={z.id} kam={z.odkaz} ven nazev={z.titulek} popis={`${z.vydavatel ?? "médium"}, ${den(z.kdy)}`} mereni="Podvody: zpráva" />)}
          {manipulace && <Radek kam={`/manipulace/#${manipulace.slug}`} nazev={manipulace.nazev} popis={`rozbor manipulace, odhaleno ${den(manipulace.odhaleno)}`} mereni="Podvody: manipulace" />}
        </Radky>
      )}
    </Sekce>
  );
}
