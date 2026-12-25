import type { Metadata } from "next";
import Link from "next/link";
import { TiskTlacitko } from "@/components/tisk-tlacitko";
import { rozdelFakt } from "@/components/detail-obsah";
import { sklon } from "@/components/zeme";
import { WEB } from "@/config/web";
import { datumCasPraha, datumPraha } from "@/lib/cas";
import { incidenty, kampane, nepotvrzene } from "@/lib/data";
import { vCeskuDopadlo } from "@/lib/otazky";
import { UROVNE, verejnyStupen } from "@/lib/skala";
import { tydenniPripady } from "@/lib/tyden";
import t from "./tyden.module.css";

export const metadata: Metadata = {
  title: "Bezpečnost Česka: týden na jedné stránce",
  description: "Ověřené bezpečnostní události za posledních sedm dní, dopad na Česko a zdroje. Jedna stránka k přečtení i k tisku, aktualizuje se sama.",
};

const NEJVIC = 6;

/*
  Týden na jedné stránce (24. 12. 2026): pro toho, kdo má dvě minuty, a pro
  tisk na poradu. Skládá se sám při každém sestavení webu z ověřených záznamů,
  nikdo ho nepíše. Vejde se na jednu A4, proto nejvýš šest událostí.
*/
export default function Tyden() {
  const ted = Date.now();
  const pripady = tydenniPripady(incidenty(), ted);
  const cesko = pripady.filter(vCeskuDopadlo).length;
  const nevime = pripady.slice(0, NEJVIC).flatMap((i) => (i.neznameho[0] ? [{ slug: i.slug, co: i.kratkyTitulek?.split(": ")[0] || i.zeme, text: i.neznameho[0] }] : [])).slice(0, 3);
  const probiha = kampane().filter((k) => k.probiha);
  return (
    <div className="mx-auto max-w-[900px] px-4 py-8 sm:px-6 sm:py-12">
      <div className="neni-tisk mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="inline-flex min-h-[44px] items-center text-male font-semibold text-tlum hover:text-inkoust">← Přehled</Link>
        <TiskTlacitko />
      </div>
      <article className={`letak ${t.list}`}>
        {/* Schválně div: tisk letáků schovává všechna záhlaví a patičky webu. */}
        <div className={t.hlava}>
          <p className={t.znacka}>CzechPatrol</p>
          <h1>Bezpečnost Česka za týden</h1>
          <p>{datumPraha(new Date(ted - 6 * 86_400_000).toISOString())} – {datumPraha(new Date(ted).toISOString())}</p>
        </div>
        <dl className={t.cisla}>
          <div><dt>{sklon(pripady.length, "ověřená událost v Evropě", "ověřené události v Evropě", "ověřených událostí v Evropě")}</dt><dd>{pripady.length}</dd></div>
          <div><dt>s dopadem v Česku</dt><dd>{cesko}</dd></div>
          <div><dt>nejvyšší závažnost</dt><dd>{pripady[0] ? UROVNE[pripady[0].zavaznost].nazev : "–"}</dd></div>
        </dl>
        <h2>Co se stalo</h2>
        {pripady.length ? (
          <ol className={t.udalosti}>
            {pripady.slice(0, NEJVIC).map((i) => {
              const vCr = vCeskuDopadlo(i) && i.kodZeme !== "CZ" ? i.fakta.find((f) => /^V Česku\b/.test(f)) : null;
              return (
                <li key={i.id}>
                  <span className={t.stupen} role="img" aria-label={`${verejnyStupen(i.zavaznost).stupen}. stupeň ze 4`}>{verejnyStupen(i.zavaznost).stupen}/4</span>
                  <div>
                    <Link href={`/incident/${i.slug}/`}>{i.kratkyTitulek || i.titulek}</Link>
                    {vCr && <p><b>V Česku:</b> {rozdelFakt(vCr)?.text ?? vCr.replace(/^V Česku /, "")}</p>}
                    <p className={t.popis}>{datumPraha(i.datumUdalosti)} · závažnost {UROVNE[i.zavaznost].nazev.toLowerCase()} · {i.zdroje.length} {sklon(i.zdroje.length, "zdroj", "zdroje", "zdrojů")}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : <p>Za posledních sedm dní nemáme ověřenou událost. Neznamená to, že se nic nestalo.</p>}
        {pripady.length > NEJVIC && <p className={t.popis}>Dalších {pripady.length - NEJVIC} je na {WEB.url.replace("https://", "")}/udalosti.</p>}
        {(nevime.length > 0 || probiha.length > 0) && (
          <div className={t.dva}>
            {nevime.length > 0 && <div><h2>Co se zatím neví</h2><ul>{nevime.map((n) => <li key={n.slug}><b>{n.co}:</b> {n.text}</li>)}</ul></div>}
            {probiha.length > 0 && <div><h2>Manipulace, které běží</h2><ul>{probiha.slice(0, 3).map((k) => <li key={k.slug}>{k.nazev}</li>)}</ul></div>}
          </div>
        )}
        <div className={t.pata}>Soukromý web, ne úřad ani varovný systém. Závažnost 1–10 je naše hodnocení. {nepotvrzene().length > 0 && "Nepotvrzené zprávy tu nejsou. "}Zdroje ke každé události: {WEB.url.replace("https://", "")}/tyden. Sestaveno {datumCasPraha(new Date(ted).toISOString())}.</div>
      </article>
    </div>
  );
}
