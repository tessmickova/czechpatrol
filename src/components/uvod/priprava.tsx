import Link from "next/link";
import { denPraha } from "@/lib/cas";
import { tipy } from "@/lib/data-lehka";
import { KDYZ_HROZBA, type Hrozba, type PripravitTed } from "@/lib/priprava";
import { RadekRozbal, Radky } from "../box";
import { Ikona, type NazevIkony } from "../ikony";
import { TLACITKO_OBRYS, TLACITKO_PLNE } from "./tabule";

/*
  Co mít doma připravené. Voda, dvě věci podle toho, co se děje, a nové riziko;
  u každé, kdy se hodí, a jedna červená akce. Znění „Mám…/Vím…“ a „nové riziko“
  jsou od copywriterky (22. 12. 2026).

  „AI radí podle aktuální situace“ stojí pod nadpisem, ne v něm: ve zkoušce
  se čtenáři, které hrála AI, to část z nich odradilo dřív, než viděli, že
  základ je od hasičů (23. 12. 2026).

  Výběr dělá pravidlo z doložených událostí (src/lib/priprava-ted.ts)
  a znění seznamů je od AI, proto to u nich stojí.
*/
const IKONA_HROZBY: Record<Hrozba, NazevIkony> = {
  elektrina: "elektrina", voda: "voda", teplo: "plamen", komunikace: "komunikace", informace: "radio", doprava: "jidlo",
  zdravi: "srdce", hotovost: "banky", evakuace: "odchod", pozar: "plamen", satelity: "globus",
};

export function Priprava({ priprava, ted }: { priprava?: PripravitTed; ted: number }) {
  const t = tipy(ted).slice(0, 3);
  return (
    <section id="priprava" aria-labelledby="priprava-nadpis" className="scroll-mt-[92px] rounded-[22px] bg-plocha px-[18px] py-5 sm:p-6">
      <h2 id="priprava-nadpis" className="nadpis-boxu">Co mít doma připravené</h2>
      <p className="mt-1.5 text-male leading-snug text-tlum">AI radí podle aktuální situace. Základ doporučují hasiči (HZS ČR).</p>
      {priprava && priprava.polozky.length > 0 && (
        <ul className="bez-stropu mt-3">
          {priprava.polozky.map((p, i) => (
            <li key={p.klic}>
              <Link href={`/odolnost/?seznam=${p.seznam}&zvyrazni=${p.klic}`} data-mereni={`Příprava: ${i + 1}. bod`} className="group -mx-2 flex min-h-[60px] items-center gap-3.5 rounded-[14px] px-2 py-2.5 transition-colors hover:bg-plocha2">
                <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-akcent/15 text-akcent"><Ikona nazev={IKONA_HROZBY[p.hrozba]} velikost={22} tah={1.8} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-zaklad font-semibold leading-snug text-inkoust">{p.ja ?? p.nazev}</span>
                  <span className="block text-drobne leading-snug text-tlum">hodí se, když {KDYZ_HROZBA[p.hrozba]}{priprava.noveRiziko?.hrozba === p.hrozba && ", nové riziko"}</span>
                </span>
                <Ikona nazev="nahoru" velikost={13} tah={2} trida="shrink-0 rotate-90 text-tlum2 group-hover:text-akcent" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 grid gap-2.5 @md:grid-cols-2">
        <Link href="/pripravenost/" data-mereni="Příprava: průvodce" className={TLACITKO_PLNE}><Ikona nazev="stit-ok" velikost={17} tah={2} />Připravit domácnost</Link>
        <Link href="/odolnost/" data-mereni="Příprava: kalkulačka" className={TLACITKO_OBRYS}>Spočítat, na kolik dní máme zásoby</Link>
      </div>
      <p className="mt-2 text-male"><Link href="/letaky/" data-mereni="Příprava: letáky" className="odkaz inline-block py-1.5">Vytisknout letáky</Link></p>
      {t.length > 0 && (
        <Radky>
          <RadekRozbal nazev="Tipy k přípravě" popis={`${t.length} tipy, poslední ${denPraha(t[0].kdy, ted)}`} mereni="Tipy: rozbalit">
            {t.map((x) => (
              <details key={x.klic} className="group/tip border-t border-linka/70 first:border-t-0">
                <summary data-mereni={`Tip: ${x.nadpis.slice(0, 60)}`} className="flex min-h-[48px] items-center gap-3 py-2 text-male font-semibold leading-snug text-inkoust"><span className="min-w-0 flex-1">{x.nadpis}</span><Ikona nazev="dolu" velikost={12} tah={2} trida="shrink-0 text-tlum2 transition-transform group-open/tip:rotate-180" /></summary>
                <div className="space-y-2 pb-3">
                  <p>{x.text}</p>
                  {x.body && x.body.length > 0 && <ul className="list-disc space-y-1 pl-5">{x.body.map((b) => <li key={b}>{b}</li>)}</ul>}
                  <p className="flex flex-wrap gap-x-4 text-drobne text-tlum2 [&>a]:py-1.5">
                    {x.odkaz && <Link href={x.odkaz} className="odkaz">Podrobně na webu</Link>}
                    {x.zdroje.map((z) => <a key={z.url} href={z.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{z.nazev}</a>)}
                  </p>
                </div>
              </details>
            ))}
          </RadekRozbal>
        </Radky>
      )}
      <p className="mt-3 text-drobne leading-snug text-tlum2">Voda je první vždycky. Další věci se vybírají podle doložených událostí za 30 dní, cen paliv, ročního období a našich tipů.</p>
    </section>
  );
}
