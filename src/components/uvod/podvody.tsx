import { datumPraha } from "@/lib/cas";
import { TIPY_KYBER } from "@/lib/kyber";
import type { SouhrnInternetu } from "@/lib/kyber-souhrn";
import { AkceBoxu, Box, Radek, Radky } from "../box";
import { Ikona } from "../ikony";

/*
  Podvody a falešné zprávy. Dřív box „Internet v Česku“ počítal články
  („útok na banky ×4“ byly čtyři zprávy o jednom útoku). Útoky mají místo
  v Co se stalo; tady je to, co z nich plyne pro člověka u telefonu.
*/
export interface ManipulaceVstup { nazev: string; slug: string; odhaleno: string }

function odpoved(i?: SouhrnInternetu): string {
  if (!i?.cerstve || !i.stav) return "Přehled útoků na internetu teď neověříme. Tři pravidla níž platí pořád.";
  if (i.stav === "klid") return "Ve zprávách ani na webech úřadů teď vlnu podvodů nevidíme. Tři pravidla níž platí pořád.";
  return "V posledních dnech je ve zprávách víc kyberútoků. Buďte opatrnější u všeho, co spěchá.";
}

export function BoxPodvodu({ internet, manipulace, ted }: { internet?: SouhrnInternetu; manipulace: ManipulaceVstup | null; ted: number }) {
  const podvody = internet?.podvody ?? [];
  const rok = String(new Date(ted).getFullYear());
  const den = (iso: string) => datumPraha(iso).replace(` ${rok}`, "");
  return (
    <Box id="podvody" ikona="bublina" nadpis="Podvody a falešné zprávy" odpoved={odpoved(internet)}
      akce={<AkceBoxu kam="/typy-utoku/#podvod" mereni="Podvody: jak poznat">Jak podvod poznat a co udělat</AkceBoxu>}>
      <ol className="radky mt-4 divide-y divide-linka/70 border-y border-linka/70">
        {TIPY_KYBER.map((t, i) => (
          <li key={t} className="flex gap-3 py-3">
            <span aria-hidden className="w-6 shrink-0 text-center text-zaklad font-bold tabular-nums text-tlum2">{i + 1}</span>
            <span className="min-w-0 text-zaklad leading-snug text-inkoust">{t}</span>
          </li>
        ))}
      </ol>
      {(podvody.length > 0 || manipulace) && (
        <Radky navesti="Co se teď šíří">
          {podvody.slice(0, 1).map((z) => <Radek key={z.id} kam={z.odkaz} ven znak={<Ikona nazev="vykricnik" velikost={18} tah={1.8} />} nazev={z.titulek} popis={`${z.vydavatel ?? "médium"}, ${den(z.kdy)}`} mereni="Podvody: zpráva" />)}
          {manipulace && <Radek kam={`/manipulace/#${manipulace.slug}`} znak={<Ikona nazev="lupa" velikost={18} tah={1.8} />} nazev={manipulace.nazev} popis={`rozbor manipulace, odhaleno ${den(manipulace.odhaleno)}`} mereni="Podvody: manipulace" />}
        </Radky>
      )}
    </Box>
  );
}
