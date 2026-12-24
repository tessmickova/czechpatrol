import type { Metadata } from "next";
import { HlavickaStranky } from "@/components/nadpisy";
import Link from "next/link";
import { Ikona } from "@/components/ikony";
import { BUY_ME_A_COFFEE_URL } from "@/config/web";

export const metadata: Metadata = {
  title: "Podpořit",
  description: "Základní informace jsou zdarma. Provoz jde podpořit dobrovolně.",
};

/*
  Podpora projektu. Žádná falešná pokladna: dokud není nastavená adresa
  pro platbu, stránka to řekne. Náklady ani plány placených vrstev se
  nezveřejňují (rozhodnutí 24. 9. 2026); podklady jsou v docs/naklady.json.
*/
export default function Podporit() {
  return (
    <div className="mx-auto max-w-[860px] px-5 py-12 sm:px-8 sm:py-16">
      <HlavickaStranky
        stitek="Podpora"
        nadpis="Web zdarma. Provoz ne."
        uvod="Události, opatření i zdroje jsou a zůstanou zdarma. Podpora je dobrovolná a jde na provoz."
      />

      <div className="nalet mt-10 grid gap-3 sm:mt-14 sm:grid-cols-2">
        <section className="flex flex-col items-start rounded-[20px] bg-plocha p-6">
          <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-jantar/15 text-jantar"><Ikona nazev="kava" velikost={24} tah={1.8} /></span>
          <h2 className="mt-4 text-velke font-bold leading-tight tracking-[-0.02em] text-inkoust">Kupte nám kávu</h2>
          {BUY_ME_A_COFFEE_URL ? (
            <>
              <p className="mt-2 text-zaklad leading-relaxed text-tlum">Jednorázově, kolik chcete. Platí se na webu Buy me a coffee. Je to dar, nic za něj navíc nedostanete.</p>
              <a href={BUY_ME_A_COFFEE_URL} target="_blank" rel="nofollow noopener noreferrer" data-mereni="Podpora: káva" className="mt-5 inline-flex min-h-[48px] items-center rounded-full bg-akcent px-6 text-zaklad font-bold text-white hover:bg-akcent/85">Přispět na kávu ↗</a>
            </>
          ) : (
            <p className="mt-2 text-zaklad leading-relaxed text-tlum">Přispět zatím nejde. Až to půjde, bude tlačítko tady.</p>
          )}
        </section>
        <section className="flex flex-col items-start rounded-[20px] bg-plocha p-6">
          <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-plocha2 text-inkoust"><Ikona nazev="odeslat" velikost={22} tah={1.8} /></span>
          <h2 className="mt-4 text-velke font-bold leading-tight tracking-[-0.02em] text-inkoust">Nebo nám napište</h2>
          <p className="mt-2 text-zaklad leading-relaxed text-tlum">Našli jste chybu nebo tu něco chybí? I to pomůže.</p>
          <Link href="/zapojit-se/#napsat" data-mereni="Podpora: napsat" className="mt-5 inline-flex min-h-[48px] items-center rounded-full border border-linka px-6 text-zaklad font-bold text-inkoust hover:border-inkoust">Napsat nám</Link>
        </section>
      </div>

      <p className="mt-8 text-male text-tlum">Proč to takhle: <Link href="/o-projektu/" className="odkaz">O projektu</Link>.</p>
    </div>
  );
}
