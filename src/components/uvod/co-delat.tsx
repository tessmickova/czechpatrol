"use client";

import Link from "next/link";
import { useState } from "react";
import { POMOCNIK, TISNOVA } from "@/config/web";
import type { RadekInternetu } from "@/lib/kyber";
import { TEXT_ODPOVEDNOST } from "@/lib/prehled/texty";
import { scenareTed, type ScenarTed } from "@/lib/scenare-krize";
import { Ikona, type NazevIkony } from "../ikony";
import { Vysilani } from "../krizove-vysilani";
import { VyberKraje } from "./vyber-kraje";
import s from "./tabule.module.css";

/*
  Co mám dělat (22. 12. 2026): tísňová čísla jako skutečná tlačítka a návody
  jako ikony. Hned pod stavem Česka: na web chodí i ten, komu se právě něco děje. Předtím to byl box s řádky textu; vyděšený člověk ale nehledá
  řádek, hledá obrázek toho, co se mu děje.

  Jména návodů jsou zkrácená jména scénářů (data/scenare-krize.json, znění
  copywriterky): slova se ubírají, nemění.

  Obsah se nezměnil: návody jsou z data/scenare-krize.json, kmitočty z dat
  Českého rozhlasu, sirény na letácích podle HZS. Web není varovný systém
  a žádný vlastní pokyn nepřidává (CLAUDE.md, pravidlo o pokynech).
*/
const NAVODY: Record<string, { nazev: string; ikona: NazevIkony }> = {
  elektrina: { nazev: "Výpadek elektřiny", ikona: "elektrina" },
  site: { nazev: "Bez internetu a signálu", ikona: "komunikace" },
  podvody: { nazev: "Podvodné zprávy", ikona: "bublina" },
  evakuace: { nazev: "Evakuace", ikona: "odchod" },
  /* „Útok na nemocnici“ zní jako střelba; scénář je o vyřazených počítačích. */
  zdravotnictvi: { nazev: "Kyberútok na nemocnici", ikona: "nemocnice" },
  chlazeni: { nazev: "Vyřazené lednice v obchodech", ikona: "jidlo" },
};
/** Od toho, co spěchá a potká nejvíc lidí. Siréna je první, i když vede na letáky: kdo ji slyší, nehledá v pořadí. */
const PORADI = ["sirena", "elektrina", "site", "radio", "evakuace", "podvody", "zdravotnictvi", "chlazeni"];
/** Kde mají návody ti, kdo za ně odpovídají (config/web.ts, POMOCNIK). */
const URADY = POMOCNIK.filter((p) => ["Hasičský záchranný sbor ČR", "NÚKIB"].includes(p.nazev));
const JMENO_LINKY: Record<string, { nazev: string; ikona: NazevIkony }> = { "150": { nazev: "hasiči", ikona: "plamen" }, "155": { nazev: "záchranka", ikona: "srdce" }, "158": { nazev: "policie", ikona: "stit" } };
const VEN = "nofollow noopener noreferrer";

function Navod({ x }: { x: ScenarTed }) {
  return (
    <div className="space-y-4">
      <p className="text-male leading-snug text-tlum">{x.kratce}</p>
      <div className="grid gap-5 md:grid-cols-2">
        {[{ n: "Když to nastane", b: x.kdyzNastane }, { n: "Co udělat předem", b: x.predem }].map((c) => (
          <div key={c.n}>
            <h4 className="text-zaklad font-bold text-inkoust">{c.n}</h4>
            <ul className="mt-2 space-y-2">
              {c.b.map((t) => <li key={t} className="flex gap-2.5 text-male leading-snug text-tlum"><Ikona nazev="fajfka" velikost={14} tah={2.4} trida="mt-[3px] text-akcent" /><span>{t}</span></li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="flex flex-wrap gap-x-4 text-male text-tlum2 [&>a]:py-1.5">
        {x.odkazy.map((o) => o.url.startsWith("/") ? <Link key={o.url} href={o.url} className="odkaz">{o.nazev}</Link> : <a key={o.url} href={o.url} target="_blank" rel={VEN} className="odkaz">{o.nazev} ↗</a>)}
        {x.typ && <Link href={`/typy-utoku/#${x.typ}`} className="odkaz">Doložené případy</Link>}
      </p>
    </div>
  );
}

export function CoDelat({ kraj, onKraj, radky }: { kraj: string | null; onKraj: (k: string | null) => void; radky: readonly RadekInternetu[] }) {
  const [vybrano, setVybrano] = useState<string | null>(null);
  const [posledni, setPosledni] = useState("elektrina");
  const vyber = (k: string) => { setPosledni(k); setVybrano(k === vybrano ? null : k); };
  const scenare = scenareTed(radky);
  const poradi = (klic: string) => { const i = PORADI.indexOf(klic); return i < 0 ? PORADI.length : i; };
  /* Siréna a rozhlas nejsou scénáře v datech, ale patří do téže řady. */
  const vse = ["sirena", "radio", ...scenare.map((x) => x.klic)].sort((a, b) => poradi(a) - poradi(b));
  const scenar = scenare.find((x) => x.klic === posledni);
  const dlazdice = "flex h-full min-h-[92px] w-full flex-col items-center justify-center gap-2 px-1.5 py-3 text-center";
  return (
    <section id="co-delat" aria-labelledby="co-delat-nadpis" className="scroll-mt-[92px]">
      <h2 id="co-delat-nadpis" className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-inkoust sm:text-[26px]">Co mám dělat, když se něco stane</h2>
      <p className="mt-1 max-w-[80ch] text-male leading-snug text-tlum">{TEXT_ODPOVEDNOST}</p>
      <div className="mt-3.5 grid gap-2.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] lg:gap-4">
        <div className="grid grid-cols-3 gap-2 lg:gap-2.5">
          <a href="tel:112" title={TISNOVA[0].popis} data-mereni="Tíseň: 112" className="col-span-3 flex min-h-[84px] items-center gap-4 rounded-[20px] bg-akcent px-5 text-papir transition-colors hover:bg-akcent-svetla">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[rgb(13_13_10/0.14)]"><Ikona nazev="telefon" velikost={26} tah={2} /></span>
            <span className="min-w-0"><span className="block text-[34px] font-bold leading-none tracking-[-0.03em]">112</span><span className="mt-1 block text-male font-semibold leading-tight">Ohrožení života, zdraví nebo majetku</span></span>
          </a>
          {TISNOVA.slice(1).map((t) => (
            <a key={t.cislo} href={`tel:${t.cislo}`} title={t.popis} data-mereni={`Tíseň: ${t.cislo}`} className={`${s.stav} ${s.zadna}`}>
              <span className="flex items-center gap-1.5"><Ikona nazev={JMENO_LINKY[t.cislo].ikona} velikost={17} tah={2} trida="text-akcent" /><span className="text-[22px] font-bold leading-none tabular-nums text-inkoust">{t.cislo}</span></span>
              <span className="text-drobne leading-none text-tlum">{JMENO_LINKY[t.cislo].nazev}</span>
            </a>
          ))}
          <p className="col-span-3 text-drobne leading-snug text-tlum">Víte, koho potřebujete? Volejte rovnou jeho číslo.</p>
        </div>
        <ul className="bez-stropu grid grid-cols-4 gap-2 lg:gap-2.5">
          {vse.map((klic) => {
            const x = scenare.find((y) => y.klic === klic);
            const v = klic === "sirena" ? { nazev: "Houká siréna", ikona: "sirena" as const } : klic === "radio" ? { nazev: "Co naladit", ikona: "radio" as const } : NAVODY[klic] ?? { nazev: x!.nazev, ikona: "stit" as const };
            const obsah = <><Ikona nazev={v.ikona} velikost={27} tah={1.7} trida="text-akcent" /><span className="text-drobne font-semibold leading-tight text-inkoust">{v.nazev}</span></>;
            return (
              <li key={klic}>
                {klic === "sirena"
                  ? <Link href="/letaky/" data-mereni="Život: letáky" className={`${s.stav} ${s.cervena} ${dlazdice}`}>{obsah}</Link>
                  : <button type="button" aria-expanded={vybrano === klic} aria-controls="detail-navodu" onClick={() => vyber(klic)} data-mereni={klic === "radio" ? "Co naladit: rozbalit" : `Scénář: ${x!.nazev}`} className={`${s.stav} ${s.cervena} ${dlazdice}`}>{obsah}</button>}
              </li>
            );
          })}
        </ul>
      </div>
      <div id="detail-navodu" className={s.rozbal} data-otevreno={vybrano ? "" : undefined} aria-live="polite">
        <div>
          <div className="mt-2.5 rounded-[20px] border border-linka bg-plocha p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="nadpis-boxu">{posledni === "radio" ? "Co naladit" : scenar?.nazev}</h3>
              <button type="button" onClick={() => setVybrano(null)} aria-label="Zavřít návod" className="-mr-2 -mt-1 grid h-11 w-11 place-items-center rounded-full text-tlum2 hover:text-inkoust"><Ikona nazev="krizek" velikost={16} tah={2} /></button>
            </div>
            {posledni === "radio" ? (
              <div className="mt-2 max-w-[70ch] space-y-3 text-male leading-relaxed text-tlum">
                <VyberKraje kraj={kraj} onVyber={onKraj} id="kraj-radio" />
                <Vysilani kraj={kraj} />
              </div>
            ) : scenar && <Navod x={scenar} />}
          </div>
        </div>
      </div>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-drobne text-tlum">
        <span className="py-1">Podrobné návody úřadů:</span>
        {URADY.map((u) => <a key={u.url} href={u.url} target="_blank" rel={VEN} data-mereni={`Co dělat: ${u.nazev}`} className="odkaz py-1">{u.nazev} ↗</a>)}
      </p>
    </section>
  );
}
