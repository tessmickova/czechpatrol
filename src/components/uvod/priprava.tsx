import Link from "next/link";
import { datumPraha } from "@/lib/cas";
import { tipy } from "@/lib/data-lehka";
import { NAZVY_HROZEB, type PripravitTed } from "@/lib/priprava";
import { RadekRozbal, Radky } from "../box";
import { Ikona } from "../ikony";
import { Tlacitko } from "../ui";

/*
  Připravte se v klidu. Tři otázky na vlastní domácnost, každá s důvodem,
  proč právě teď. Vlastní tvar (velká čísla ve sloupcích), aby se sekce
  poznala od boxů nad ní.

  Výběr dělá pravidlo z doložených událostí (src/lib/priprava-ted.ts)
  a znění seznamů je od AI, proto to u nich stojí.
*/
export function Priprava({ priprava, ted }: { priprava?: PripravitTed; ted: number }) {
  const t = tipy(ted).slice(0, 3);
  return (
    <section aria-labelledby="priprava-nadpis" className="mt-14 sm:mt-20">
      <h2 id="priprava-nadpis" className="titul-sekce">Připravte se v klidu</h2>
      <p className="mt-3 max-w-[56ch] text-[17px] leading-snug text-tlum">Můžete to o své domácnosti říct? Tři věci, které dávají největší smysl podle toho, co se teď v Evropě děje.</p>
      {priprava && priprava.polozky.length > 0 && (
        <ol className="bez-stropu mt-7 grid gap-x-10 gap-y-2 md:grid-cols-3">
          {priprava.polozky.map((p, i) => (
            <li key={p.klic} className="border-t border-linka">
              <Link href={`/odolnost/?seznam=${p.seznam}&zvyrazni=${p.klic}`} data-mereni={`Příprava: ${i + 1}. bod`} className="group flex h-full gap-4 py-5 md:flex-col md:gap-3">
                <span aria-hidden className="w-8 shrink-0 font-mono text-[34px] font-medium leading-none text-tlum2 transition-colors group-hover:text-akcent">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block text-[18px] font-bold leading-snug text-inkoust underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-akcent">{p.ja ?? p.nazev}</span>
                  <span className="mt-1 block text-male leading-snug text-tlum">Pomůže, když hrozí {NAZVY_HROZEB[p.hrozba]}.</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-3 text-drobne leading-snug text-tlum2">Pořadí počítá pravidlo z doložených událostí za 30 dní a roční doby. Základ vychází z doporučení hasičů (HZS ČR), další tipy sestavila AI.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Tlacitko kam="/pripravenost/" varianta="obrys" mereni="Příprava: průvodce">Projít průvodce domácnosti</Tlacitko>
        <Tlacitko kam="/odolnost/" varianta="obrys" mereni="Příprava: kalkulačka">Jak dlouho vydržíme</Tlacitko>
        <Tlacitko kam="/letaky/" varianta="obrys" mereni="Příprava: letáky">Letáky k vytištění</Tlacitko>
      </div>
      {t.length > 0 && (
        <div className="max-w-[860px]">
          <Radky navesti="Tipy k přípravě" trida="!mt-8">
            {t.map((x) => (
              <RadekRozbal key={x.klic} znak={<Ikona nazev="fajfka" velikost={17} tah={2} />} nazev={x.nadpis} popis={datumPraha(x.kdy)} mereni={`Tip: ${x.nadpis.slice(0, 60)}`}>
                <p>{x.text}</p>
                {x.body && x.body.length > 0 && <ul className="list-disc space-y-1 pl-5">{x.body.map((b) => <li key={b}>{b}</li>)}</ul>}
                <p className="flex flex-wrap gap-x-4 text-drobne text-tlum2 [&>a]:py-1.5">
                  {x.odkaz && <Link href={x.odkaz} className="odkaz">Podrobně na webu</Link>}
                  {x.zdroje.map((z) => <a key={z.url} href={z.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{z.nazev}</a>)}
                </p>
              </RadekRozbal>
            ))}
          </Radky>
        </div>
      )}
    </section>
  );
}
