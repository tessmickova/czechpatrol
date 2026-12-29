import { STAVY_CYKLU } from "@/lib/zivotni-cyklus";
import Link from "next/link";
import { Otazky } from "./otazky";
import { RadaKTypu } from "./rada-k-typu";
import { aktualizaceK, dolozeno, druh, jistotaZobrazena, pripadK, uredniZdroj } from "@/lib/agregace";
import { otazkyUdalosti } from "@/lib/otazky";
import { datumCasPraha, datumPraha } from "@/lib/cas";
import { datumZdroje } from "@/lib/format";
import { ATRIBUCE, PUVODCI, STAVY, TYPY_ZDROJU } from "@/lib/kategorie";
import { JISTOTY, stupenSlovy, UROVNE } from "@/lib/skala";
import type { Incident, Oprava } from "@/lib/typy";
import type { Zaznam } from "@/lib/agregace";
import { Ikona, type NazevIkony } from "./ikony";
import { Napoveda, VykladUrovne } from "./zaklad";
import { Vlajka } from "./zeme";

/*
  Obsah detailu události. Stejná struktura všude — v postranním panelu
  i na samostatné stránce:

    Co se stalo · Co je nového · Dopad na občany · Co zůstává nejasné
    · Zdroje · Historie aktualizací a oprav

  Každý blok říká, co je fakt a co je hodnocení projektu. Nic se
  nedopočítává: kde údaj chybí, je to napsané.
*/

const DRUH_SLOVA: Record<string, string> = {
  pripad: "Případ",
  aktualizace: "Aktualizace případu",
  opatreni: "Oficiální opatření",
  reakce: "Prohlášení nebo reakce",
};

/** Každá část má vlastní plochu a dost místa kolem textu; `popis` jen tam, kde bez něj hrozí omyl. */
function Blok({ nadpis, popis, ikona, children }: { nadpis: string; popis?: string; ikona: NazevIkony; children: React.ReactNode }) {
  return (
    <section className="rounded-[20px] bg-plocha p-5 sm:p-7">
      <h3 className="flex items-center gap-3 text-velke font-bold leading-tight tracking-[-0.02em] text-inkoust"><span aria-hidden className="text-akcent"><Ikona nazev={ikona} velikost={20} tah={2} /></span>{nadpis}</h3>
      {popis && <p className="mt-1.5 text-drobne text-tlum2">{popis}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** „V Česku: Orlen omezil…“ má před dvojtečkou, čeho se fakt týká; z toho je nadpis bodu. */
export function rozdelFakt(f: string): { oCem: string; text: string } | null {
  const m = /^([^:.,;„“\d]{3,34}): (\S.+)$/s.exec(f);
  return m ? { oCem: m[1], text: m[2].charAt(0).toUpperCase() + m[2].slice(1) } : null;
}

function Seznam({ polozky, tlumene = false }: { polozky: string[]; tlumene?: boolean }) {
  if (!polozky.length) return <p className="text-zaklad text-tlum2">Nic dalšího neuvádíme.</p>;
  return (
    <ul className="bez-stropu divide-y divide-linka">
      {polozky.map((f, i) => {
        const r = rozdelFakt(f);
        return (
          <li key={i} className={`max-w-[72ch]! py-4 text-zaklad leading-relaxed first:pt-0 last:pb-0 ${tlumene ? "text-tlum" : "text-inkoust"}`}>
            {r ? <><b className="mb-0.5 block text-male font-bold text-tlum">{r.oCem}</b>{r.text}</> : f}
          </li>
        );
      })}
    </ul>
  );
}

/** Jen kdo a kdy, s odkazem. Titulek článku je cizí text a k ověření není potřeba (docs/PREDANI-2026-12-24.md, krok 1). */
function ZdrojeDetailu({ zdroje }: { zdroje: Incident["zdroje"] }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {zdroje.map((z, n) => {
        const kdo = <><span className="font-semibold text-inkoust">{z.nazev.split(" — ")[0]}</span><span className="text-drobne text-tlum">{[(TYPY_ZDROJU[z.typ] ?? TYPY_ZDROJU.media).znacka.toLowerCase(), z.publikovano ? datumZdroje(z.publikovano) : null, z.jazyk !== "cs" ? z.jazyk : null].filter(Boolean).join(" · ")}</span></>;
        const trida = "flex min-h-[56px] flex-col justify-center rounded-[14px] bg-plocha2 px-4 py-2.5 text-male leading-snug";
        return <li key={z.url + n}>{z.url ? <a href={z.url} target="_blank" rel="nofollow noopener noreferrer" className={`${trida} transition-shadow hover:shadow-[inset_0_0_0_1.5px_var(--color-akcent)]`}>{kdo}</a> : <span className={trida}>{kdo}<span className="text-drobne text-tlum2">odkaz k doplnění</span></span>}</li>;
      })}
    </ul>
  );
}

/** Hlavička detailu: druh, země, závažnost, data. */
/*
  Záznamy a opravy přicházejí jako vstup (26. 9. 2026): detail se vykresluje
  i v prohlížeči (seznam událostí) a dokud si je bral z data.ts sám, jel
  do telefonu celý datový modul webu.
*/
export function HlavickaDetailu({ i, vse, velka = false }: { i: Incident; vse: Zaznam[]; velka?: boolean }) {
  const d = UROVNE[i.zavaznost];
  const dr = druh(i);
  const rodic = pripadK(i, vse);
  const jistota = jistotaZobrazena(i);
  return (
    <header>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-drobne text-tlum">
        <span className="font-semibold uppercase tracking-[0.05em] text-tlum">{DRUH_SLOVA[dr]}</span>
        <span aria-hidden>·</span>
        <span className="inline-flex items-center gap-1.5"><Vlajka kod={i.kodZeme} /> {i.kodZeme === "CZ" ? "Česko" : i.zeme}{i.region ? `, ${i.region}` : ""}</span>
        {i.historicky && <><span aria-hidden>·</span><span>doplněno zpětně</span></>}
        <span aria-hidden>·</span>
        <span className="stitek text-tlum2">AI shrnutí</span>
      </div>
      {/*
        Na samostatné stránce detailu je název události hlavním nadpisem
        stránky, tedy H1. V seznamu, kde je hlavní nadpis jinde, je to H2.
        Dřív to byl H2 vždycky a stránka detailu neměla H1 vůbec.
      */}
      {velka ? (
        <>
        {/* Jen krátký titulek (24. 12. 2026): dlouhá věta pod ním opakovala totéž, co stojí v prvních bodech. */}
        <h1 className="mt-3 text-cislo font-bold leading-[1.1] tracking-[-0.03em] text-inkoust [text-wrap:balance] sm:text-cislo-l">{i.kratkyTitulek || i.titulek}</h1>
        </>
      ) : (
        <h2 className="mt-2 text-velke font-bold leading-tight text-inkoust">{i.kratkyTitulek || i.titulek}</h2>
      )}
      {rodic && (
        <p className="mt-2 text-male text-tlum">
          Navazuje na případ <Link href={`/incident/${rodic.slug}/`} className="odkaz">{rodic.kratkyTitulek || rodic.titulek}</Link>.
        </p>
      )}
      <dl className="mt-6 grid grid-cols-2 gap-2 text-male sm:grid-cols-4 [&>div]:rounded-[16px] [&>div]:bg-plocha [&>div]:px-4 [&>div]:py-3.5 [&_dd]:mt-1 [&_dd]:font-bold [&_dd]:text-inkoust [&_dt]:text-drobne [&_dt]:text-tlum">
        <div>
          <dt>Stalo se</dt>
          <dd>{datumPraha(i.datumUdalosti)}{i.datumZjisteni && datumPraha(i.datumZjisteni) !== datumPraha(i.datumUdalosti) && <span className="block text-drobne font-normal text-tlum">zjištěno {datumPraha(i.datumZjisteni)}</span>}</dd>
        </div>
        <div>
          <dt>Závažnost</dt>
          <dd>
            <Napoveda popis={<VykladUrovne uroven={i.zavaznost} />}>
              <span className="underline decoration-dotted underline-offset-4">{d.nazev}</span>
            </Napoveda>
            <span className="ml-1.5 text-drobne font-normal text-tlum">{stupenSlovy(i.zavaznost)}</span>
          </dd>
        </div>
        <div>
          <dt>Jistota</dt>
          <dd>{JISTOTY[jistota].nazev}{jistota !== i.jistota && <span className="block text-drobne font-normal text-tlum">chybí odkaz na zdroj</span>}</dd>
        </div>
        <div>
          {/* Vyšetřování a dopady jsou dvě věci: vyšetřuje se i to, co už nikoho neomezuje. */}
          <dt>Vyšetřování</dt>
          <dd>{STAVY[i.stav]}</dd>
        </div>
      </dl>
      {i.prubehVCesku && (
        <p className="mt-2 max-w-none rounded-[16px] bg-plocha px-4 py-3.5 text-male leading-snug text-tlum">
          <b className="font-bold text-inkoust">{STAVY_CYKLU[i.prubehVCesku.stav].nazev}.</b> {i.prubehVCesku.veta} <span className="whitespace-nowrap">Ověřeno {datumPraha(i.prubehVCesku.overeno)}.</span> <Link href="/metodika/#prubeh" className="odkaz">Co to znamená</Link>
        </p>
      )}
    </header>
  );
}

export function DetailObsah({ i, vse, opravy: vsechnyOpravy }: { i: Incident; vse: Zaznam[]; opravy: Oprava[] }) {
  const aktualizace = aktualizaceK(i.slug, vse);
  const opravy = vsechnyOpravy.filter((o) => o.tykaSe === i.slug);
  const historie = [
    ...i.historie.map((h) => ({ kdy: h.kdy, text: h.text, druh: "aktualizace" as const })),
    ...opravy.map((o) => ({ kdy: o.datum, text: `Oprava: ${o.co} ${o.proc}`, druh: "oprava" as const })),
  ].sort((a, b) => b.kdy.localeCompare(a.kdy));
  const potvrzenPachatel = i.atribuce === "oficialni" || i.atribuce === "domaci";
  return (
    <div className="space-y-3 sm:space-y-4">
      {/*
        Text záznamu je shrnutí, ne článek. Píše ho model z veřejných zdrojů
        a čtenář to má vědět dřív, než začne číst — jinak se věty čtou jako
        stanovisko projektu nebo přepis úředního textu, a ani jedno to není.
      */}
      <Blok ikona="seznam" nadpis="Co se stalo" popis="Shrnula AI z veřejných zdrojů. Odkazy jsou níž.">
        <Seznam polozky={i.fakta} />
        {/* Původce a to, jak je doložený, jsou dvě různé věci: „Pachatel: oficiální“ dřív ukazovalo typ důkazu místo osoby. */}
        {!(i.puvodce === "neznamy" && i.neznameho.length > 0) && <p className="mt-4 max-w-none border-t border-linka pt-4 text-male text-tlum">
          {i.puvodce ? <>Kdo za tím je: <b className="font-semibold text-inkoust">{PUVODCI[i.puvodce]}</b>{potvrzenPachatel ? `, ${ATRIBUCE[i.atribuce].nazev.toLowerCase()}` : ", nepotvrzeno"}</> : <>Připsání odpovědnosti: {ATRIBUCE[i.atribuce].nazev.toLowerCase()}</>}
        </p>}
        <div className="mt-4"><RadaKTypu kategorie={i.kategorie} /></div>
      </Blok>

      {/* Prázdná sekce se nezobrazuje (revize 24. 9. 2026): „žádná aktualizace“ zabírala místo a nic neříkala. */}
      {aktualizace.length > 0 && (
      <Blok ikona="hodiny" nadpis="Co je nového" popis="Nová zjištění, ne nový útok.">
        {aktualizace.length ? (
          <ol className="space-y-2.5">
            {aktualizace.map((a) => (
              <li key={a.id} className="flex flex-col gap-0.5 text-zaklad leading-relaxed sm:flex-row sm:gap-3">
                <span className="cislice shrink-0 text-male text-tlum sm:w-[92px]">{datumPraha(a.datumZjisteni ?? a.datumUdalosti)}</span>
                <Link href={`/incident/${a.slug}/`} className="odkaz">{a.titulek}</Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-zaklad text-tlum2">Žádná navazující aktualizace zatím není zveřejněná.</p>
        )}
      </Blok>
      )}

      <Blok ikona="uzivatel" nadpis="Co to znamená pro vás">
        <Otazky otazky={otazkyUdalosti(i)} trida="divide-y divide-linka [&_dd]:max-w-[72ch]! [&>div]:py-5 [&>div:first-child]:pt-0" />
        <p className="max-w-none border-t border-linka pt-4 text-drobne text-tlum">Odpovídáme my, ne úřad. <Link href="/#opatreni" className="odkaz">Co stát vyhlásil</Link></p>
        {/*
          Odkud záznam pochází, musí být vidět.

          Web dlouho sliboval, že všechno na něm prošlo člověkem. Od chvíle,
          kdy se dobře doložené záznamy zveřejňují samy, to neplatí — a mlčet
          o tom by znamenalo tvrdit čtenáři něco, co není pravda. Věta je
          proto u záznamu, ne schovaná v metodice.

          Říká se to ale způsobem, jakým se mluví ke čtenáři, ne k sobě:
          „nikdo z nás ho nečetl" je pravda z provozní porady, ne věta pro
          veřejnost. Čtenář potřebuje vědět, na čem záznam stojí a čí
          hodnocení u něj (ne)najde.
        */}
        {i.overeni === "automaticke" && (
          <div className="mt-3 rounded-[18px] border border-linka p-3.5">
            <div className="stitek mb-1">Odkud tenhle záznam pochází</div>
            <p className="text-zaklad leading-relaxed text-tlum">
              Má dva nezávislé zdroje, aspoň jeden úřední. Zveřejnil se na jejich základě, bez redakčního posouzení. <span className="text-inkoust">Fakta i odkazy odpovídají tomu, co zdroje uvádějí.</span>{" "}
              Vlastní hodnocení projektu u něj proto není.
            </p>
          </div>
        )}
        {i.overeni === "neovereno" && (
          <div className="mt-3 rounded-[18px] border border-linka p-3.5">
            <div className="stitek mb-1">Neověřeno úředně</div>
            <p className="text-zaklad leading-relaxed text-tlum">
              Píší o tom aspoň dvě nezávislé redakce, úřad to zatím nepotvrdil. <span className="text-inkoust">Fakta odpovídají tomu, co zdroje uvádějí.</span>{" "}
              Vlastní hodnocení projektu u něj proto není.
            </p>
          </div>
        )}
        {i.vyznam && (
          <div className="mt-3 rounded-[18px] bg-plocha p-3.5">
            <div className="stitek mb-1">Hodnocení projektu — proč to sledujeme</div>
            <p className="text-zaklad leading-relaxed text-tlum">{i.vyznam}</p>
          </div>
        )}
      </Blok>

      {/*
        Dopad na Česko u zahraniční události a praktický dopad pro občana.
        Obojí jen vyplněné: prázdná šablona by tvrdila, že jsme se dívali.
      */}
      {i.dopadNaCr && i.kodZeme !== "CZ" && (
        <Blok ikona="vlajka" nadpis="Dopad na Česko" popis={`Ověřeno ${datumPraha(i.dopadNaCr.overeno)}.`}>
          <p className="flex items-center gap-2 text-zaklad font-bold text-inkoust">
            <span aria-hidden className={`h-[7px] w-[7px] shrink-0 rounded-full ${i.dopadNaCr.stav === "potvrzeny" ? "bg-akcent" : i.dopadNaCr.stav === "mozny" ? "bg-pozor" : "bg-klid"}`} />
            {i.dopadNaCr.stav === "potvrzeny" ? "Potvrzený dopad" : i.dopadNaCr.stav === "mozny" ? "Možný dopad" : "Momentálně žádný"}
          </p>
          <dl className="mt-2 space-y-2 text-male">
            <div><dt className="stitek">Proč je to relevantní</dt><dd className="mt-0.5 text-tlum">{i.dopadNaCr.procRelevantni}</dd></div>
            <div><dt className="stitek">Co teď platí pro lidi v Česku</dt><dd className="mt-0.5 text-tlum">{i.dopadNaCr.dopad}</dd></div>
            <div><dt className="stitek">Sledujeme</dt><dd className="mt-0.5 text-tlum">{i.dopadNaCr.sledujeme}</dd></div>
          </dl>
        </Blok>
      )}

      {i.praktickyDopad && (
        <Blok ikona="fajfka" nadpis="Co to znamená prakticky" popis={`Ověřeno ${datumPraha(i.praktickyDopad.overeno)}.`}>
          <dl className="grid gap-x-6 gap-y-3 text-male sm:grid-cols-2">
            {i.praktickyDopad.coJePotvrzeno.length > 0 && <div><dt className="stitek">Co je potvrzeno</dt><dd className="mt-0.5 text-tlum"><ul className="list-disc pl-4">{i.praktickyDopad.coJePotvrzeno.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>}
            {(i.praktickyDopad.kde || i.praktickyDopad.odKdy) && <div><dt className="stitek">Kde a od kdy</dt><dd className="mt-0.5 text-tlum">{[i.praktickyDopad.kde, i.praktickyDopad.odKdy ? `od ${datumPraha(i.praktickyDopad.odKdy)}` : null].filter(Boolean).join(" · ")}</dd></div>}
            {i.praktickyDopad.coMuzeBytOvlivneno.length > 0 && <div><dt className="stitek">Co může být ovlivněno</dt><dd className="mt-0.5 text-tlum"><ul className="list-disc pl-4">{i.praktickyDopad.coMuzeBytOvlivneno.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>}
            {i.praktickyDopad.coFunguje.length > 0 && <div><dt className="stitek">Co funguje</dt><dd className="mt-0.5 text-tlum"><ul className="list-disc pl-4">{i.praktickyDopad.coFunguje.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>}
            {i.praktickyDopad.coNefunguje.length > 0 && <div><dt className="stitek">Co nefunguje</dt><dd className="mt-0.5 text-tlum"><ul className="list-disc pl-4">{i.praktickyDopad.coNefunguje.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>}
            {i.praktickyDopad.coDoporucujeUrad.length > 0 && <div><dt className="stitek">Co doporučuje úřad nebo provozovatel</dt><dd className="mt-0.5 text-tlum"><ul className="list-disc pl-4">{i.praktickyDopad.coDoporucujeUrad.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{x.kdo}</a>: {x.text}</li>)}</ul></dd></div>}
            {i.praktickyDopad.coUdelat.length > 0 && <div><dt className="stitek">Co udělat</dt><dd className="mt-0.5 text-tlum"><ul className="list-disc pl-4">{i.praktickyDopad.coUdelat.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>}
            {i.praktickyDopad.coNedelat.length > 0 && <div><dt className="stitek">Co nedělat</dt><dd className="mt-0.5 text-tlum"><ul className="list-disc pl-4">{i.praktickyDopad.coNedelat.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>}
            {i.praktickyDopad.dalsiInfo.length > 0 && <div><dt className="stitek">Kde získat další informace</dt><dd className="mt-0.5 text-tlum"><ul className="list-disc pl-4">{i.praktickyDopad.dalsiInfo.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{x.nazev}</a></li>)}</ul></dd></div>}
          </dl>
        </Blok>
      )}

      <Blok ikona="otaznik" nadpis="Co se zatím neví">
        <Seznam polozky={i.neznameho} tlumene />
        {i.eskalacniSpousteče.length > 0 && (
          <details className="mt-3 group">
            <summary className="flex min-h-[44px] cursor-pointer items-center gap-2 text-male font-semibold text-tlum hover:text-inkoust">
              <Ikona nazev="dolu" velikost={13} tah={2} trida="transition-transform group-open:rotate-180" />
              Co by hodnocení tohoto záznamu zhoršilo
            </summary>
            <ul className="mt-2 space-y-2 pl-1">
              {i.eskalacniSpousteče.map((f, n) => (
                <li key={`e${n}`} className="flex gap-2.5 text-zaklad leading-relaxed text-tlum">
                  <span className="mt-[3px] shrink-0 text-stari-text2"><Ikona nazev="nahoru" velikost={12} tah={2} /></span>{f}
                </li>
              ))}
            </ul>
          </details>
        )}
      </Blok>

      {/*
        Zlepšení stojí viditelně, ne ve sbaleném seznamu pod nejasnostmi.
        Web má mluvit i o tom, co se zlepšilo a kdo to zařídil, stejně
        nahlas jako o zhoršení; jinak vypadá, že se všechno jen kazí.
      */}
      {(i.deeskalacniSignaly.length > 0 || i.vykonal) && (
        <Blok ikona="stit" nadpis="Co situaci zlepšuje">
          {i.vykonal && (
            <p className="mb-2 flex gap-2.5 text-zaklad leading-relaxed text-inkoust">
              <span className="mt-[3px] shrink-0 text-klid-text"><Ikona nazev="fajfka" velikost={13} tah={2.2} /></span>
              <span>Provedl: <b className="font-semibold">{i.vykonal}</b></span>
            </p>
          )}
          <ul className="space-y-2">
            {i.deeskalacniSignaly.map((f, n) => (
              <li key={`d${n}`} className="flex gap-2.5 text-zaklad leading-relaxed text-tlum">
                <span className="mt-[3px] shrink-0 text-klid-text"><Ikona nazev="dolu" velikost={12} tah={2} /></span>{f}
              </li>
            ))}
          </ul>
        </Blok>
      )}

      <Blok
        ikona="dokument"
        nadpis="Zdroje"
        popis={uredniZdroj(i) ? "Je mezi nimi úřad, který věc sám oznámil." : dolozeno(i) ? "Média a agentury, úřední zdroj chybí." : "Bez dohledatelného odkazu — proto nejvýš střední jistota."}
      >
        {i.zdroje.length ? <ZdrojeDetailu zdroje={i.zdroje} /> : <p className="text-zaklad text-tlum2">Zdroj chybí. Záznam se zobrazuje jen jako archivní.</p>}
      </Blok>

      {/* Opravy se nedělají potichu, proto jejich počet stojí i u zavřeného seznamu. */}
      <details className="group rounded-[20px] bg-plocha">
        <summary className="flex max-w-none! min-h-[60px] cursor-pointer items-center gap-3 px-5 py-4 text-zaklad font-bold text-inkoust sm:px-7">
          <Ikona nazev="dolu" velikost={14} tah={2.2} trida="text-tlum transition-transform group-open:rotate-180" />Změny a opravy
          <span className="ml-auto text-right text-drobne font-normal text-tlum">{opravy.length > 0 && <span className="text-pozor-text">{opravy.length} {opravy.length === 1 ? "oprava" : opravy.length < 5 ? "opravy" : "oprav"} · </span>}naposledy {datumPraha(i.aktualizovano)}</span>
        </summary>
        <div className="px-5 pb-6 sm:px-7">
          {historie.length ? (
            <ol className="divide-y divide-linka">
              {historie.map((h, n) => (
                <li key={n} className="py-3.5 text-male leading-relaxed">
                  <span className="block text-drobne text-tlum2">{datumCasPraha(h.kdy)}</span>
                  <span className={h.druh === "oprava" ? "text-pozor-text" : "text-tlum"}>{h.text}</span>
                </li>
              ))}
            </ol>
          ) : <p className="text-male text-tlum2">Beze změn od zveřejnění.</p>}
        </div>
      </details>
    </div>
  );
}
