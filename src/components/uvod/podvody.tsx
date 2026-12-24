import { denPraha } from "@/lib/cas";
import { TIPY_KYBER } from "@/lib/kyber";
import type { SouhrnInternetu } from "@/lib/kyber-souhrn";
import Link from "next/link";
import { Radek, Radky } from "../box";
import { Piktogram } from "../piktogram";
import { Sekce } from "./sekce";
import { TLACITKO_OBRYS } from "./tabule";

/*
  Podvody a falešné zprávy. Tři pravidla s piktogramem, pod nimi, na co si dát pozor teď. Dřív box „Internet v Česku“ počítal články
  („útok na banky ×4“ byly čtyři zprávy o jednom útoku). Útoky mají místo
  v Co se stalo; tady je to, co z nich plyne pro člověka u telefonu.
*/
export interface ManipulaceVstup { nazev: string; slug: string; odhaleno: string }

const PIKTO = ["heslo", "zakaz", "volat"] as const;

export function BoxPodvodu({ internet, manipulace, ted }: { internet?: SouhrnInternetu; manipulace: ManipulaceVstup | null; ted: number }) {
  const podvody = internet?.podvody ?? [];
  const den = (iso: string) => denPraha(iso, ted);
  return (
    <Sekce id="podvody" nadpis="Pozor na podvody">
      <div className="@container rounded-[20px] bg-plocha p-4">
        <ul className="bez-stropu grid gap-3 @2xl:grid-cols-3 @2xl:gap-6">
          {TIPY_KYBER.map((t, i) => (
            <li key={t} className="flex items-center gap-3">
              <Piktogram nazev={PIKTO[i]} trida="h-9 w-9 shrink-0 text-inkoust" />
              <span className="min-w-0 text-drobne font-semibold leading-snug text-inkoust">{t}</span>
            </li>
          ))}
        </ul>
        {(podvody.length > 0 || manipulace) && (
          <Radky navesti="Na co si dát pozor teď">
            {podvody.slice(0, 1).map((z) => <Radek key={z.id} kam={z.odkaz} ven nazev={z.titulek} popis={`${z.vydavatel ?? "médium"}, ${den(z.kdy)}`} mereni="Podvody: zpráva" />)}
            {manipulace && <Radek kam={`/manipulace/#${manipulace.slug}`} nazev={manipulace.nazev} popis={`rozbor manipulace, odhaleno ${den(manipulace.odhaleno)}`} mereni="Podvody: manipulace" />}
          </Radky>
        )}
        <Link href="/typy-utoku/#podvod" data-mereni="Podvody: jak poznat" className={`${TLACITKO_OBRYS} mt-4 w-full`}>Jak podvod poznat</Link>
      </div>
    </Sekce>
  );
}
