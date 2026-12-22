"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { datumCasPraha, datumPraha, kdyKratce, maCas } from "@/lib/cas";
import { vetaPrekladu } from "@/lib/preklad";
import { ZEME_HRANIC } from "@/lib/temata";
import { jeDulezity, jeKPrecteni, poradiRadku, type Radek, type RadkyUdalosti } from "@/lib/uvod/radky";
import { AkceBoxu, Box, Radky, Stav } from "../box";
import { Ikona } from "../ikony";
import { ZnackaOdchylky } from "../odchylka";
import { PoznamkaPrekladu } from "../poznamka-prekladu";
import { RadaKTypu } from "../rada-k-typu";
import { sklon, Vlajka } from "../zeme";

/*
  Co se stalo (22. 12. 2026). Jeden box místo tří sloupců vedle sebe.

  Výchozí pohled ukáže jen důležité události, které si člověk přečte česky:
  nejdřív Česko, pak okolí. Všechno ostatní je o jedno klepnutí dál, v pohledu
  podle místa — hranice NATO i moře mají pořád vlastní seznam
  (20. 11. 2026, provozovatelka), jen už nesoupeří o místo s Českem.

  Pravidla řádků (jedna událost = jeden řádek, navazující zprávy pod ní,
  pořadí podle důležitosti) jsou v src/lib/uvod/radky.ts.
*/
type Pohled = "dulezite" | "cesko" | "evropa" | "hranice" | "more";

const POHLEDY: { klic: Pohled; nazev: string }[] = [
  { klic: "dulezite", nazev: "Důležité" },
  { klic: "cesko", nazev: "Česko" },
  { klic: "evropa", nazev: "Evropa" },
  { klic: "hranice", nazev: "Hranice NATO" },
  { klic: "more", nazev: "Moře" },
];

const KROK = 12;
const V_CESKU = 5;
const V_OKOLI = 5;
/** Na telefonu z každé skupiny první tři; další za jedním klepnutím. */
const NA_TELEFONU = 3;
/** Pod řádkem dvě navazující zprávy (na telefonu jedna); další počtem a v rozbalení. */
const VNORENYCH = 2;
const DVA_DNY = 2 * 86_400_000;

/** Jak je to doložené — slovy, kterým rozumí i člověk, který web vidí poprvé. */
function doklad(r: Radek): string {
  const n = r.pocetZdroju;
  if (r.stitek === "doloženo") return `doloženo, ${n} ${sklon(n, "zdroj", "zdroje", "zdrojů")}`;
  if (r.stitek === "jen média") return n > 1 ? `zatím jen z médií, ${n} ${sklon(n, "zdroj", "zdroje", "zdrojů")}` : "zatím jen z jednoho média";
  if (r.stitek === "nepotvrzeno") return "nepotvrzeno";
  if (n > 1) return `neověřeno, ${n < 5 ? `píší ${n} redakce` : `píše ${n} redakcí`}`;
  return r.zdroj ? `neověřeno, ${r.zdroj.nazev.split(" — ")[0]}` : "neověřeno";
}

/** Čas jen u dneška a včerejška; u starších stačí den. */
function kdyRadku(kdy: string | null, ted: number): string {
  if (!kdy) return "";
  if (!maCas(kdy)) return datumPraha(kdy).replace(` ${new Date(ted).getFullYear()}`, "");
  const k = kdyKratce(kdy, ted);
  return /^(dnes|včera)/.test(k) ? k : k.replace(/ \d{1,2}:\d{2}$/, "");
}

function Podrobnosti({ r, id }: { r: Radek; id: string }) {
  /* Počet redakcí stojí u řádku jako počet zdrojů; v důvodech by vedle něj bylo druhé, jiné číslo. */
  const duvody = r.dulezitost && r.dulezitost.uroven !== "bezne" ? r.dulezitost.duvody.filter((d) => !/^(síto|ověřený záznam|\d+ redakc|úřední zdroj)/.test(d)) : [];
  return (
    <div id={id} className="space-y-2.5 pb-4 pt-1 text-male leading-relaxed text-tlum sm:pl-9">
      {r.prelozeno && <p className="text-drobne text-tlum2">{vetaPrekladu(r.prelozeno.z)} Původně: <span lang={r.prelozeno.z}>„{r.prelozeno.puvodni}“</span></p>}
      {r.cizojazycne && !r.prelozeno && <PoznamkaPrekladu />}
      {r.text && <p>{r.text}</p>}
      {r.naliehave && r.naliehavost && <p className="text-inkoust">Týká se: {r.naliehave}. Zatím neověřeno, nahoře zůstane do {datumPraha(r.naliehavost.platiDo)}.</p>}
      {duvody.length > 0 && (
        <p><span className="font-semibold text-inkoust">Proč je nahoře:</span> {duvody.join(", ")}.</p>
      )}
      {r.odchylkyZdroju?.map((o) => (
        <p key={o.nazev} className="flex items-start gap-2">
          <ZnackaOdchylky uroven={o.odchylka.uroven} text={null} trida="mt-[7px] shrink-0" />
          <span><span className="font-semibold text-inkoust">{o.nazev}</span> {o.odchylka.uroven === "podezrele" ? "píše něco zásadně jiného" : "se liší od ostatních"}: {o.odchylka.duvody.join("; ")}.</span>
        </p>
      ))}
      {(r.vnorene?.length ?? 0) > VNORENYCH && (
        <ul className="space-y-1">
          {r.vnorene!.slice(VNORENYCH).map((v) => <li key={v.klic}><a href={v.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{v.titulek}</a> <span className="text-drobne text-tlum2">{v.nazev}</span></li>)}
        </ul>
      )}
      {r.zdroje.length > 0 && (
        <p className="text-drobne text-tlum2">
          Zdroje: {r.zdroje.slice(0, 6).map((s, i) => <span key={s.klic}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{s.nazev.split(" — ")[0]}</a></span>)}{r.pocetZdroju > Math.min(6, r.zdroje.length) ? ` a další, celkem ${r.pocetZdroju}` : ""}.
        </p>
      )}
      {r.kdy && maCas(r.kdy) && <p className="text-drobne text-tlum2">Naposledy {datumCasPraha(r.kdy)}{r.zavaznost ? ` · závažnost ${r.zavaznost.nazev.toLowerCase()}` : ""}{r.jistota ? ` · jistota ${r.jistota.toLowerCase()}` : ""}</p>}
      <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {r.ven ? <AkceBoxu kam={r.kam} ven>Otevřít zdroj</AkceBoxu> : <AkceBoxu kam={r.kam}>Celý záznam</AkceBoxu>}
        <RadaKTypu kategorie={r.klice} />
      </p>
    </div>
  );
}

function RadekUdalosti({ r, ted, otevreno, prepni, trida = "", vCesku = false }: { r: Radek; ted: number; otevreno: boolean; prepni: () => void; trida?: string; /** Ve skupině V Česku: u cizí vlajky říct, proč tu řádek je. */ vCesku?: boolean }) {
  const id = useId();
  const kdy = kdyRadku(r.kdy, ted);
  return (
    <li className={trida}>
      <button type="button" aria-expanded={otevreno} aria-controls={id} onClick={prepni} className="group/radek -mx-2 flex min-h-[60px] w-[calc(100%+16px)] items-start gap-3 rounded-[12px] px-2 py-3 text-left transition-colors hover:bg-plocha2/70">
        <span className="flex w-6 shrink-0 justify-center pt-[3px] leading-none">{r.kodZeme ? <Vlajka kod={r.kodZeme} /> : <span aria-hidden className="text-tlum2">·</span>}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-zaklad font-semibold leading-snug text-inkoust [text-wrap:pretty]">{r.prelozeno && <span className="font-normal text-tlum2">přeloženo: </span>}{r.titulek}</span>
          {/* Tečka patří k údaji před sebou, ať nezačíná řádek sama. */}
          <span className="mt-1 block text-drobne leading-snug text-tlum2">
            {r.naliehavost && <><Stav slovo="naléhavé" ton="vazne" trida="!text-drobne" />{" · "}</>}
            {kdy && <span className="whitespace-nowrap tabular-nums">{kdy}{" · "}</span>}
            {doklad(r)}
            {vCesku && r.kodZeme !== "CZ" && "\u00A0· s\u00A0dopadem v\u00A0Česku"}
            {r.cizojazycne && !r.prelozeno && "\u00A0· v\u00A0cizím jazyce"}
            {r.odchylka && <>{" · "}<ZnackaOdchylky uroven={r.odchylka.uroven} text={r.odchylka.vlastni && r.odchylka.uroven === "podezrele" ? "podezřelé" : "liší se"} /></>}
          </span>
        </span>
        <Ikona nazev="dolu" velikost={13} tah={2} trida={`mt-1.5 shrink-0 text-tlum2 transition-transform group-hover/radek:text-akcent ${otevreno ? "rotate-180" : ""}`} />
      </button>
      {(r.vnorene?.length || r.vnorenychDalsich) ? (
        <ul aria-label="Navazující zprávy" className="mb-3 ml-9 space-y-1.5 border-l border-linka pl-3 text-drobne leading-snug text-tlum sm:text-male">
          {r.vnorene?.slice(0, VNORENYCH).map((v, i) => (
            <li key={v.klic} className={i > 0 ? "max-sm:hidden" : ""}>
              <a href={v.url} target="_blank" rel="nofollow noopener noreferrer" title={v.nazev} className="hover:text-inkoust">
                {v.nove && <span className="font-semibold text-inkoust">Nově: </span>}{v.titulek} <span className="whitespace-nowrap text-drobne tabular-nums text-tlum2">{kdyRadku(v.kdy, ted)}</span>
              </a>
            </li>
          ))}
          {(() => {
            const zbyva = (r.vnorenychDalsich ?? 0) + Math.max(0, (r.vnorene?.length ?? 0) - VNORENYCH);
            return zbyva > 0 ? <li className="text-drobne text-tlum2">a {zbyva} {sklon(zbyva, "další zpráva", "další zprávy", "dalších zpráv")} k téže události</li> : null;
          })()}
        </ul>
      ) : null}
      {otevreno && <Podrobnosti r={r} id={id} />}
    </li>
  );
}

/** Co ukázat bez hledání: důležité, a když je toho málo, čerstvé z posledních dvou dnů. */
export function vyberPrehledu(radky: readonly Radek[], kolik: number, ted: number): Radek[] {
  const cteni = radky.filter(jeKPrecteni);
  const dulezite = cteni.filter(jeDulezity);
  const cerstve = cteni.filter((r) => !jeDulezity(r) && r.kdy && ted - new Date(r.kdy).getTime() <= DVA_DNY);
  /* Naléhavé a klíčové jsou vidět vždy, i když jich je víc, než se vejde. */
  const povinne = dulezite.filter((r) => r.naliehavost || r.dulezitost?.uroven === "klicove").length;
  return [...dulezite, ...cerstve].slice(0, Math.max(kolik, povinne));
}

export function BoxUdalosti({ radky, ted }: { radky: RadkyUdalosti; ted: number }) {
  const [pohled, setPohled] = useState<Pohled>("dulezite");
  const [otevreny, setOtevreny] = useState<string | null>(null);
  const [limit, setLimit] = useState(KROK);
  const [zeme, setZeme] = useState("");
  const prepni = (k: Pohled) => { setPohled(k); setOtevreny(null); setLimit(KROK); setZeme(""); };
  /* Telefon: z každé skupiny tři řádky, dokud si člověk neřekne o víc. */
  const [vseNaTelefonu, setVseNaTelefonu] = useState(false);
  const radek = (r: Radek, i = 0, vCesku = false, strop = false) => (
    <RadekUdalosti key={r.klic} r={r} ted={ted} vCesku={vCesku} otevreno={otevreny === r.klic} prepni={() => setOtevreny(otevreny === r.klic ? null : r.klic)}
      trida={strop && !vseNaTelefonu && i >= NA_TELEFONU && !r.naliehavost ? "max-sm:hidden" : ""} />
  );

  const cesko = vyberPrehledu(radky.cesko, V_CESKU, ted);
  /* Okolí: hranice a moře se počítají mezi důležité dění v Evropě, jen když je to opravdu důležité. */
  const okoli = vyberPrehledu([...radky.evropa, ...radky.hranice.filter(jeDulezity), ...radky.more.filter(jeDulezity)].sort((a, b) => poradiRadku(a) - poradiRadku(b) || (b.kdy ?? "").localeCompare(a.kdy ?? "")), V_OKOLI, ted);

  const vse: Radek[] = pohled === "dulezite" ? [] : radky[pohled];
  const zemeHranic = pohled === "hranice" ? ZEME_HRANIC.map((k) => ({ k, n: vse.filter((r) => r.kodZeme === k).length })).filter((x) => x.n > 0) : [];
  const seznam = zeme ? vse.filter((r) => r.kodZeme === zeme) : vse;

  return (
    <Box
      id="udalosti"
      ikona="osa"
      nadpis="Co se stalo"
      doplnek="Nejdřív Česko, pak okolí. U každé události je napsáno, jestli je doložená."
      akce={<AkceBoxu kam="/udalosti/" mereni="Události: všechny">Všechny události a filtry</AkceBoxu>}
    >
      <div role="group" aria-label="Které události ukázat" className="pas-scroll -mx-[18px] mt-4 flex gap-2 overflow-x-auto px-[18px] sm:-mx-6 sm:px-6">
        {POHLEDY.map((p) => (
          <button key={p.klic} type="button" aria-pressed={pohled === p.klic} onClick={() => prepni(p.klic)} data-mereni={`Události: ${p.nazev}`}
            className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-4 text-male font-semibold transition-colors ${pohled === p.klic ? "border-inkoust bg-inkoust text-papir" : "border-linka text-tlum hover:border-tlum2 hover:text-inkoust"}`}>
            {p.nazev}
          </button>
        ))}
      </div>

      {pohled === "dulezite" ? (
        <>
          <Radky navesti="V Česku">{cesko.length ? cesko.map((r, i) => radek(r, i, true, true)) : <li className="py-3 text-male text-tlum">Za poslední dva dny jsme v Česku žádnou důležitou bezpečnostní událost nenašli.</li>}</Radky>
          <Radky navesti="V Evropě">{okoli.length ? okoli.map((r, i) => radek(r, i, false, true)) : <li className="py-3 text-male text-tlum">Za poslední dva dny jsme v okolí žádnou důležitou událost nenašli.</li>}</Radky>
          {!vseNaTelefonu && Math.max(0, cesko.length - NA_TELEFONU) + Math.max(0, okoli.length - NA_TELEFONU) > 0 && (
            <button type="button" onClick={() => setVseNaTelefonu(true)} data-mereni="Události: další důležité (telefon)" className="mt-4 inline-flex min-h-[44px] items-center rounded-full border border-linka px-5 text-male font-semibold text-inkoust transition-colors hover:border-tlum2 sm:hidden">
              Další důležité ({Math.max(0, cesko.length - NA_TELEFONU) + Math.max(0, okoli.length - NA_TELEFONU)})
            </button>
          )}
        </>
      ) : (
        <>
          {zemeHranic.length > 1 && (
            <div role="group" aria-label="Země na hranici" className="pas-scroll -mx-[18px] mt-3 flex gap-2 overflow-x-auto px-[18px] sm:-mx-6 sm:px-6">
              {[{ k: "", n: vse.length }, ...zemeHranic].map((z) => (
                <button key={z.k || "vse"} type="button" aria-pressed={zeme === z.k} onClick={() => { setZeme(z.k); setOtevreny(null); }}
                  className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-3 text-male transition-colors ${zeme === z.k ? "bg-plocha2 font-semibold text-inkoust ring-1 ring-inset ring-tlum2" : "text-tlum hover:text-inkoust"}`}>
                  {z.k ? <><Vlajka kod={z.k} />{z.k}</> : "Všechny"}<span className="tabular-nums text-tlum2">{z.n}</span>
                </button>
              ))}
            </div>
          )}
          <Radky>{seznam.length ? seznam.slice(0, limit).map((r) => radek(r, 0, pohled === "cesko")) : <li className="py-3 text-male text-tlum">Za poslední měsíc jsme tu nic nenašli.</li>}</Radky>
          {seznam.length > limit && (
            <button type="button" onClick={() => setLimit((l) => l + KROK)} data-mereni="Události: zobrazit další" className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-linka px-5 text-male font-semibold text-inkoust transition-colors hover:border-akcent">
              Zobrazit dalších {Math.min(KROK, seznam.length - limit)}
            </button>
          )}
        </>
      )}
      {radky.dalsich > 0 && pohled !== "dulezite" && (
        <p className="mt-3 text-drobne text-tlum2">Dalších {radky.dalsich} neověřených zpráv z médií je na stránce <Link href="/udalosti/?tab=cekajici" className="odkaz">Události</Link>.</p>
      )}
    </Box>
  );
}

