import Link from "next/link";
import type { ReactNode } from "react";
import { Ikona, type NazevIkony } from "./ikony";
import { IkonaKruh } from "./widgety";

/*
  Stavebnice boxů (22. 12. 2026, docs/DASHBOARD.md, část 3).

  Jeden box odpovídá na jednu otázku člověka. Pořadí uvnitř je pevné:
  nadpis běžnou větou, odpověď, z čeho to víme, řádky oddělené linkou
  a nejvýš jedna akce. Karta v kartě tu není a být nemá — vnitřek dělí
  vlasová linka, ne další rámeček.

  Klid je obyčejný text. Tečku a tučné slovo dostane jen stav, který
  vyžaduje pozornost; když svítí všechno, nesvítí nic.
*/

export type TonBoxu = "vazne" | "pozor" | "klid" | "nevime";

const TECKA: Record<TonBoxu, string | null> = {
  vazne: "bg-akcent",
  pozor: "bg-pozor",
  klid: null,
  nevime: "border border-tlum2",
};

/** Stav slovem. Tečka jen u toho, co vyžaduje pozornost; význam nese slovo. */
export function Stav({ slovo, ton = "klid", trida = "" }: { slovo: ReactNode; ton?: TonBoxu; trida?: string }) {
  const tecka = TECKA[ton];
  return (
    <span className={`inline-flex items-center gap-2 text-male leading-snug ${ton === "klid" ? "text-tlum" : "font-semibold text-inkoust"} ${trida}`}>
      {tecka && <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${tecka}`} />}
      <span className="min-w-0">{slovo}</span>
    </span>
  );
}

const TVAR = {
  /** Běžný box. */
  box: "bg-plocha",
  /** Jediný výrazný panel stránky. */
  panel: "bg-plocha2 ring-1 ring-inset ring-linka",
  /** Tichý blok: bez plochy, jen obrys. „Jak to víme“ nemá soupeřit s odpověďmi. */
  tichy: "border border-linka",
} as const;

export function Box({ id, ikona, nadpis, jako: Nadpis = "h2", meta, odpoved, doplnek, akce, tvar = "box", trida = "", children }: {
  /** Kotva boxu; z ní se odvodí i id nadpisu. */
  id: string;
  ikona?: NazevIkony;
  nadpis: ReactNode;
  jako?: "h2" | "h3";
  /** Nejvýš jeden údaj vpravo na lince nadpisu: čas, nebo počet. */
  meta?: ReactNode;
  /** Jedna věta, která odpovídá na otázku boxu. */
  odpoved?: ReactNode;
  /** Z čeho to víme, nebo co odpověď znamená. */
  doplnek?: ReactNode;
  /** Jediná akce boxu. */
  akce?: ReactNode;
  tvar?: keyof typeof TVAR;
  trida?: string;
  children?: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-nadpis`} className={`@container min-w-0 scroll-mt-[92px] rounded-[22px] px-[18px] py-5 sm:p-6 ${TVAR[tvar]} ${trida}`}>
      <header className="flex items-start justify-between gap-4">
        <span className="flex min-w-0 items-center gap-3">
          {ikona && <IkonaKruh ikona={ikona} />}
          <Nadpis id={`${id}-nadpis`} className="nadpis-boxu">{nadpis}</Nadpis>
        </span>
        {meta && <span className="shrink-0 whitespace-nowrap pt-[7px] text-drobne tabular-nums leading-none text-tlum2">{meta}</span>}
      </header>
      {odpoved && <p className="odpoved mt-4">{odpoved}</p>}
      {doplnek && <p className="mt-1.5 text-male leading-snug text-tlum">{doplnek}</p>}
      {children}
      {akce && <div className="mt-3">{akce}</div>}
    </section>
  );
}

/** Skupina řádků. Návěští řekne stav jednou za všechny, ne u každého řádku znovu. */
export function Radky({ navesti, children, trida = "" }: { navesti?: ReactNode; children: ReactNode; trida?: string }) {
  return (
    <div className={`mt-5 ${trida}`}>
      {navesti && <h3 className="mb-2 text-drobne font-semibold leading-snug text-tlum2">{navesti}</h3>}
      <ul className="radky divide-y divide-linka/70 border-y border-linka/70">{children}</ul>
    </div>
  );
}

interface ObsahRadku {
  /** Ikona, vlajka nebo číslo vlevo. */
  znak?: ReactNode;
  nazev: ReactNode;
  popis?: ReactNode;
  stav?: ReactNode;
  ton?: TonBoxu;
}

const TRIDA_RADKU = "group/radek -mx-2 flex min-h-[52px] items-center gap-3 rounded-[12px] px-2 py-3 text-left transition-colors hover:bg-plocha2/70";

function Obsah({ znak, nazev, popis, stav, ton = "klid" }: ObsahRadku) {
  return (
    <>
      {znak && <span className="flex w-6 shrink-0 justify-center text-tlum">{znak}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-zaklad font-semibold leading-snug text-inkoust">{nazev}</span>
        {/* V úzkém boxu (telefon, vedlejší sloupec) stojí stav pod názvem: vedle něj by se obojí lámalo po slovech. */}
        {stav && <Stav slovo={stav} ton={ton} trida="mt-0.5 @xl:!hidden" />}
        {popis && <span className="mt-0.5 block text-male leading-snug text-tlum">{popis}</span>}
      </span>
      {stav && <Stav slovo={stav} ton={ton} trida="!hidden shrink-0 text-right @xl:!inline-flex" />}
    </>
  );
}

/** Řádek, který někam vede. Klikací je celý, výška nejméně 52 px. */
export function Radek({ kam, ven = false, mereni, ...obsah }: ObsahRadku & { kam: string; ven?: boolean; /** Stálý název pro měření kliknutí (docs/MERENI.md). */ mereni?: string }) {
  const sipka = <Ikona nazev="nahoru" velikost={13} tah={2} trida={`shrink-0 text-tlum2 transition-colors group-hover/radek:text-akcent ${ven ? "rotate-45" : "rotate-90"}`} />;
  return (
    <li>
      {ven
        ? <a href={kam} target="_blank" rel="nofollow noopener noreferrer" data-mereni={mereni} className={TRIDA_RADKU}><Obsah {...obsah} />{sipka}<span className="sr-only">, otevře se v novém okně</span></a>
        : <Link href={kam} data-mereni={mereni} className={TRIDA_RADKU}><Obsah {...obsah} />{sipka}</Link>}
    </li>
  );
}

/** Řádek, který rozbalí podrobnosti na místě. Bez JavaScriptu funguje taky. */
export function RadekRozbal({ mereni, otevreny = false, children, ...obsah }: ObsahRadku & { mereni?: string; otevreny?: boolean; children: ReactNode }) {
  return (
    <li>
      <details className="group/rozbal" open={otevreny || undefined}>
        <summary data-mereni={mereni} className={`${TRIDA_RADKU} cursor-pointer list-none`}>
          <Obsah {...obsah} />
          <Ikona nazev="dolu" velikost={13} tah={2} trida="shrink-0 text-tlum2 transition-transform group-open/rozbal:rotate-180" />
        </summary>
        <div className={`space-y-2 pb-4 pt-1 text-male leading-relaxed text-tlum ${obsah.znak ? "sm:pl-9" : ""}`}>{children}</div>
      </details>
    </li>
  );
}

/** Jediná akce boxu: odkaz se šipkou, dotyk 44 px. */
export function AkceBoxu({ kam, ven = false, mereni, children }: { kam: string; ven?: boolean; mereni?: string; children: ReactNode }) {
  const trida = "group/akce inline-flex min-h-[44px] items-center gap-2 text-male font-semibold text-inkoust transition-colors hover:text-akcent";
  const sipka = <Ikona nazev="nahoru" velikost={12} tah={2} trida={`text-tlum2 transition-colors group-hover/akce:text-akcent ${ven ? "rotate-45" : "rotate-90"}`} />;
  return ven
    ? <a href={kam} target="_blank" rel="nofollow noopener noreferrer" data-mereni={mereni} className={trida}>{children}{sipka}<span className="sr-only">, otevře se v novém okně</span></a>
    : <Link href={kam} data-mereni={mereni} className={trida}>{children}{sipka}</Link>;
}
