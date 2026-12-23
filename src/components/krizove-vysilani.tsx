"use client";

import Link from "next/link";
import { KRIZOVE_VYSILANI, krajVysilani, mhz } from "@/lib/krizove-vysilani";
import { useMujKraj } from "@/lib/kraj-klient";
import type { RadekInternetu } from "@/lib/kyber";
import type { SouhrnInternetu } from "@/lib/kyber-souhrn";
import { SCENARE_KRIZE, scenareTed } from "@/lib/scenare-krize";
import { Ikona } from "./ikony";
import { HlavickaWidgetu } from "./widgety";
import { nazevZeme } from "@/lib/zeme-nazvy";
import { Vlajka } from "./zeme";

/*
  Co naladit a co dělat v krizi (5. 11. 2026, provozovatelka).

  Výběr kraje jako řada dlaždic, ne výchozí rozbalovací seznam: na telefonu
  se dá trefit prstem a vybraný kraj je vidět i bez rozkliknutí. Polohu web
  nezjišťuje; výběr zůstává v prohlížeči. Kmitočet FM se ukáže, jen když je
  doplněný z oficiálního seznamu Českého rozhlasu — jinak to řádek přizná.

  Pod vysíláním jsou scénáře (téhož dne: „příprava na více scénářů, nejen
  zapnutí rádia“): každý zavřený řádek, po rozkliknutí pár bodů předem
  a pár bodů, když nastane. Když box Internet v Česku k některému zrovna
  něco hlásí, scénář jde nahoru a nese vlajky zemí — ne rámeček, ne barvu.
*/
const VEN = "nofollow noopener noreferrer";

export function VyberKraje({ kraj, onVyber }: { kraj: string | null; onVyber: (k: string | null) => void }) {
  return (
    <div role="group" aria-label="Kraj" className="flex flex-wrap gap-1.5">
      {KRIZOVE_VYSILANI.kraje.map((k) => {
        const aktivni = k.klic === kraj;
        return (
          <button
            key={k.klic}
            type="button"
            aria-pressed={aktivni}
            onClick={() => onVyber(aktivni ? null : k.klic)}
            className={`min-h-[32px] rounded-full border px-2.5 text-mikro font-semibold leading-none transition-colors ${aktivni ? "border-inkoust bg-inkoust text-papir" : "border-linka text-tlum hover:border-akcent hover:text-inkoust"}`}
          >
            {k.nazev}
          </button>
        );
      })}
    </div>
  );
}

/** Scénáře: předem a když nastane. `radky` jsou řádky boxu Internet v Česku (co se právě hlásí). */
export function Scenare({ radky = [] }: { radky?: readonly RadekInternetu[] }) {
  const scenare = scenareTed(radky);
  return (
    <div>
      <p className="mb-2 text-male leading-snug text-tlum">Co udělat předem a co, když to nastane.</p>
      <ul className="radky divide-y divide-linka/70 border-y border-linka/70">
        {scenare.map((x) => (
          <li key={x.klic}>
            <details className="group">
              <summary data-mereni={`Scénář: ${x.nazev}`} className="flex min-h-[48px] cursor-pointer list-none items-start gap-2 py-3 hover:text-inkoust">
                <span className="min-w-0 flex-1">
                  <span className="block text-male font-semibold leading-snug text-inkoust">{x.nazev}</span>
                  {x.ted.length ? (
                    /* Bez počtu (22. 12. 2026): „útok na banky ×4“ byly čtyři články o jednom útoku. */
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-drobne leading-snug text-tlum">
                      <span className="text-tlum2">teď o tom píšou média:</span>
                      {x.ted.map((r) => (
                        <span key={`${r.kodZeme}|${r.co}`} className="inline-flex items-center gap-1.5">
                          {r.kodZeme && r.kodZeme !== "EU" && <Vlajka kod={r.kodZeme} />}
                          <span>{r.kodZeme && r.kodZeme !== "CZ" && r.kodZeme !== "EU" ? `${nazevZeme(r.kodZeme)}: ` : ""}{r.co}</span>
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span className="mt-0.5 block text-drobne leading-snug text-tlum2">{x.kratce}</span>
                  )}
                </span>
                <Ikona nazev="dolu" velikost={12} tah={2} trida="mt-1 shrink-0 text-tlum2 transition-transform group-open:rotate-180" />
              </summary>
              <div className="pb-4 text-male leading-snug">
                <p className="font-semibold text-inkoust">Co udělat předem</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-tlum">{x.predem.map((p) => <li key={p}>{p}</li>)}</ul>
                <p className="mt-3 font-semibold text-inkoust">Když to nastane</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-tlum">{x.kdyzNastane.map((p) => <li key={p}>{p}</li>)}</ul>
                <span className="mt-2 flex flex-wrap gap-x-4 text-drobne text-tlum2 [&>a]:py-1.5">
                  {x.odkazy.map((o) => o.url.startsWith("/")
                    ? <Link key={o.url} href={o.url} className="odkaz">{o.nazev}</Link>
                    : <a key={o.url} href={o.url} target="_blank" rel={VEN} className="odkaz">{o.nazev} ↗</a>)}
                  {x.typ && <Link href={`/typy-utoku/#${x.typ}`} className="odkaz">Doložené případy</Link>}
                </span>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Kmitočty zvoleného kraje a celostátní cesty. Bez výběru kraje a bez scénářů:
 * box „Když jde o život“ bere kraj z panelu Dnes v Česku.
 */
export function Vysilani({ kraj }: { kraj: string | null }) {
  const d = KRIZOVE_VYSILANI;
  const vybrany = krajVysilani(kraj);
  return (
    <>
      <p>{d.krizoveVysilani.text}</p>
      {vybrany && vybrany.fm.length > 0 ? (
        <dl className="divide-y divide-linka/70 border-y border-linka/70">
          {vybrany.fm.map((v) => (
            <div key={`${v.vysilac}-${v.mhz}`} className="flex items-baseline justify-between gap-4 py-2">
              <dt className="min-w-0">{v.vysilac}</dt>
              <dd className="cislice shrink-0 font-semibold text-inkoust">{mhz(v.mhz)}</dd>
            </div>
          ))}
        </dl>
      ) : <p className="text-inkoust">Vyberte kraj a uvidíte kmitočty FM.</p>}
      {d.celostatni.map((c) => (
        <p key={c.cesta}><span className="font-semibold text-inkoust">{c.cesta}: {c.co}{c.cesta === "DAB+" && vybrany?.dab?.length ? `, blok ${vybrany.dab.join(", ")}` : ""}.</span> {c.jak}</p>
      ))}
      <p className="flex flex-wrap gap-x-4 text-drobne text-tlum2 [&>a]:py-1.5">
        <a href={d.kmitocty?.zdroj.url ?? d.zdroj.url} target="_blank" rel={VEN} className="odkaz">{d.kmitocty ? d.kmitocty.zdroj.nazev : d.zdroj.nazev}</a>
        <a href={d.krizoveVysilani.zdroj.url} target="_blank" rel={VEN} className="odkaz">Varování v rádiu DAB+ (ASA)</a>
      </p>
    </>
  );
}

export function CoNaladit({ kraj, onVyber, radky }: { kraj: string | null; onVyber: (k: string | null) => void; /** Řádky boxu Internet v Česku — ke scénářům. */ radky?: readonly RadekInternetu[] }) {
  const d = KRIZOVE_VYSILANI;
  const vybrany = krajVysilani(kraj);
  return (
    <div className="space-y-3">
      <p className="text-male leading-snug text-tlum">{d.krizoveVysilani.text}</p>
      <div>
        <div className="stitek mb-1.5 text-tlum2">Kraj — kmitočet FM se liší po vysílačích</div>
        <VyberKraje kraj={kraj} onVyber={onVyber} />
      </div>
      <dl className="space-y-2 text-male leading-snug">
        <div>
          <dt className="font-semibold text-inkoust">FM · {d.stanice}</dt>
          <dd className="text-tlum">
            {!vybrany
              ? "Vyberte kraj."
              : vybrany.fm.length
                ? (
                  /* Vysílače podle výkonu: první bývá slyšet v celém kraji, ostatní doplňují údolí a města. */
                  <span className="block space-y-0.5">
                    {vybrany.fm.map((v) => (
                      <span key={`${v.vysilac}-${v.mhz}`} className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0">{v.vysilac}</span>
                        <span className="cislice shrink-0 font-semibold text-inkoust">{mhz(v.mhz)}</span>
                      </span>
                    ))}
                    <span className="block pt-1 text-mikro text-tlum2">Podle regionů Českého rozhlasu; silný vysílač je slyšet i za hranicí kraje.</span>
                  </span>
                )
                : <>Kmitočty pro {vybrany.nazev === "Praha" ? "Prahu" : `${vybrany.nazev} kraj`} doplníme z oficiálního seznamu Českého rozhlasu. Do té doby platí DAB+ a televize níže.</>}
          </dd>
        </div>
        {d.celostatni.map((c) => (
          <div key={c.cesta}>
            <dt className="font-semibold text-inkoust">{c.cesta} · {c.co}{c.cesta === "DAB+" && vybrany?.dab?.length ? ` · blok ${vybrany.dab.join(", ")}` : ""}</dt>
            <dd className="text-tlum">{c.jak}</dd>
          </div>
        ))}
      </dl>
      {/*
        Bez „(staženo 5. 11. 2026)“ v textu odkazu (22. 12. 2026, copywriter);
        datum stažení kmitočtů zůstává v popisku odkazu a v datech.
        ASA se vysvětluje u DAB+ výš, odkaz říká, kam vede.
      */}
      <p className="flex flex-wrap gap-x-4 text-drobne text-tlum2 [&>a]:py-1.5">
        <a href={d.kmitocty?.zdroj.url ?? d.zdroj.url} target="_blank" rel={VEN} className="odkaz" title={d.kmitocty ? `Kmitočty staženy ${d.kmitocty.stazeno.split("-").reverse().map(Number).join(". ")}` : undefined}>{d.kmitocty ? d.kmitocty.zdroj.nazev : d.zdroj.nazev} ↗</a>
        <a href={d.krizoveVysilani.zdroj.url} target="_blank" rel={VEN} className="odkaz">Varování v rádiu DAB+ (ASA) ↗</a>
      </p>
      <Scenare radky={radky} />
    </div>
  );
}

/** Box do postranního panelu: souhrn v řádku, výběr, vysvětlení a scénáře po rozkliknutí. */
export function CoNaladitBox({ internet }: { /** Souhrn boxu Internet v Česku — scénáře, které se právě hlásí, jdou nahoru. */ internet?: SouhrnInternetu }) {
  const [kraj, vyber] = useMujKraj();
  const vybrany = krajVysilani(kraj);
  const radky = internet?.cerstve ? internet.radky : [];
  const souhrn = !vybrany
    ? `${KRIZOVE_VYSILANI.stanice} · vyberte kraj`
    : vybrany.fm.length
      ? `${vybrany.nazev}: ${vybrany.fm.slice(0, 3).map((v) => mhz(v.mhz)).join(" · ")}${vybrany.fm.length > 3 ? ` +${vybrany.fm.length - 3}` : ""}`
      : `${vybrany.nazev}: DAB+ a ČT24, kmitočet FM doplníme`;
  return (
    <details className="group overflow-hidden rounded-[22px] bg-plocha">
      <summary className="cursor-pointer list-none" data-mereni="Co naladit: rozbalit">
        <HlavickaWidgetu ikona="komunikace" nazev="Co naladit a co dělat" ton="klid" meta={<Ikona nazev="dolu" velikost={13} tah={2} trida="text-tlum2 transition-transform group-open:rotate-180" />} />
        <span className="-mt-1 block px-4 pb-3 text-male font-semibold leading-snug text-inkoust">{souhrn} <span className="font-normal text-tlum2">· {SCENARE_KRIZE.length} scénářů</span></span>
      </summary>
      <div className="border-t border-linka/60 px-4 py-3"><CoNaladit kraj={kraj} onVyber={vyber} radky={radky} /></div>
    </details>
  );
}

/** Do postranního menu nad tísňová čísla. */
export function CoNaladitVMenu() {
  const [kraj, vyber] = useMujKraj();
  return (
    <div className="mb-5">
      <div className="stitek mb-1.5">Co naladit a co dělat v krizi</div>
      <CoNaladit kraj={kraj} onVyber={vyber} />
    </div>
  );
}
