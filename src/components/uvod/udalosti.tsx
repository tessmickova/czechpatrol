"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { datumCasPraha, datumPraha, denPraha, kdyKratce, maCas, pevneDatum } from "@/lib/cas";
import { vetaPrekladu } from "@/lib/preklad";
import { ZEME_HRANIC } from "@/lib/temata";
import { jeDulezity, jeKPrecteni, poradiRadku, type Radek, type RadkyUdalosti } from "@/lib/uvod/radky-typy";
import type { VyberNovych } from "@/lib/uvod/nove";
import { nazevZeme } from "@/lib/zeme-nazvy";
import { UROVNE } from "@/lib/skala";
import { FRONTY, jeEvropa } from "@/lib/uvod/fronty";
import { AkceBoxu, Radky, Stav } from "../box";
import { Ikona, type NazevIkony } from "../ikony";
import { ZnackaOdchylky } from "../odchylka";
import { Piktogram } from "../piktogram";
import { PoznamkaPrekladu } from "../poznamka-prekladu";
import { RadaKTypu } from "../rada-k-typu";
import { sklon, Vlajka } from "../zeme";
import { Hlava } from "./sekce";
import { PIKTO_OBLASTI, TLACITKO_OBRYS } from "./tabule";
import sty from "./tabule.module.css";

/*
  Co se stalo (22. 12. 2026). Jeden box místo tří sloupců vedle sebe a od
  24. 12. 2026 jediné místo se zprávami na úvodu („stejná zpráva jednou“).

  Výchozí pohled ukáže jen důležité události, které si člověk přečte česky:
  nejdřív Česko, pak zahraničí. Všechno ostatní je o jedno klepnutí dál, v pohledu
  podle místa — hranice NATO i moře mají pořád vlastní seznam
  (20. 11. 2026, provozovatelka), jen už nesoupeří o místo s Českem.

  Pravidla řádků (jedna událost = jeden řádek, navazující zprávy pod ní,
  pořadí podle důležitosti) jsou v src/lib/uvod/radky.ts.
*/
type Pohled = "dulezite" | "cesko" | "evropa" | "hranice" | "more";

/* U Česka vlajka, ne terč: Česko na webu není cíl (23. 12. 2026). */
const POHLEDY: { klic: Pohled; nazev: string; ikona: NazevIkony | null; vlajka?: string }[] = [
  { klic: "dulezite", nazev: "Důležité", ikona: "vykricnik" },
  { klic: "cesko", nazev: "Česko", ikona: null, vlajka: "CZ" },
  /* „Zahraničí“, ne „Evropa“: patří sem i útok v USA nebo na Blízkém východě (23. 12. 2026). */
  { klic: "evropa", nazev: "Zahraničí", ikona: "globus" },
  { klic: "hranice", nazev: "Hranice NATO", ikona: "hranice" },
  { klic: "more", nazev: "Moře", ikona: "voda" },
];

const KROK = 12;
const V_CESKU = 5;
const V_OKOLI = 5;
/** Na telefonu z každé skupiny první dva; další za jedním klepnutím. */
const NA_TELEFONU = 2;
const DVA_DNY = 2 * 86_400_000;
/** Tolik řádků stačí, aby skupina nepůsobila prázdně; víc se jich méně důležitými zprávami nedoplňuje. */
const DOST = 3;

/** Jak je to doložené: stav první, zdroje za ním. „Zatím“ tam patří, ověření může přijít za hodinu. */
export function doklad(r: Radek): string {
  const n = r.pocetZdroju;
  if (r.stitek === "doloženo") return `Doloženo, ${n} ${sklon(n, "zdroj", "zdroje", "zdrojů")}`;
  if (r.stitek === "nepotvrzeno") return "Nepotvrzeno";
  if (r.stitek === "jen média") return n > 1 ? `Zatím jen z médií, ${n} ${sklon(n, "zdroj", "zdroje", "zdrojů")}` : "Zatím jen z jednoho média";
  if (n > 1) return `Zatím neověřeno, ${n < 5 ? `píšou ${n} redakce` : `píše ${n} redakcí`}`;
  return r.zdroj ? `Zatím neověřeno, píše ${r.zdroj.nazev.split(" — ")[0]}` : "Zatím neověřeno";
}

/** Čas jen u dneška a včerejška; u starších stačí den. */
export function kdyRadku(kdy: string | null, ted: number): string {
  if (!kdy) return "";
  if (!maCas(kdy)) return denPraha(kdy, ted);
  const k = kdyKratce(kdy, ted);
  return /^(dnes|včera)/.test(k) ? k : k.replace(/ \d{1,2}:\d{2}$/, "");
}

function Podrobnosti({ r, id }: { r: Radek; id: string }) {
  /* Počet redakcí stojí u řádku jako počet zdrojů; v důvodech by vedle něj bylo druhé, jiné číslo. */
  const duvody = r.dulezitost && r.dulezitost.uroven !== "bezne" ? r.dulezitost.duvody.filter((d) => !/^(síto|ověřený záznam|\d+ redakc|úřední zdroj)/.test(d)) : [];
  return (
    <div id={id} className="space-y-2.5 pb-4 pt-1 text-male leading-relaxed text-tlum sm:pl-[58px]">
      {r.prelozeno && <p className="text-drobne text-tlum2">{vetaPrekladu(r.prelozeno.z)} Původně: <span lang={r.prelozeno.z}>„{r.prelozeno.puvodni}“</span></p>}
      {r.popisCesky && <p>Původní titulek: <a href={r.kam} target="_blank" rel="nofollow noopener noreferrer" lang="mul" className="odkaz">{r.titulek}</a></p>}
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
      {(r.vnorene?.length ?? 0) > 0 && (
        <ul aria-label="Navazující zprávy" className="space-y-1">
          {r.vnorene!.map((v) => <li key={v.klic}><a href={v.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{v.titulek}</a> <span className="text-drobne text-tlum2">{v.nazev}</span></li>)}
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

/**
 * Ikona oblasti v barvě závažnosti: co se stalo, dřív než si to člověk přečte.
 * Neověřená zpráva je bez barvy: závažnost jsme
 * nehodnotili a barva by tvrdila opak. Vlajka stojí u jména země.
 */
function ZnakUdalosti({ r }: { r: Radek }) {
  const f = FRONTY.find((x) => x.klic === r.fronty?.[0]);
  const pasmo = r.uroven && r.stitek === "doloženo" ? UROVNE[r.uroven].pasmo : null;
  return (
    <span className={`${sty.znak} ${pasmo ? sty[pasmo] : sty.zadna}`}><Piktogram nazev={f ? PIKTO_OBLASTI[f.klic] : "doklad"} trida="h-6 w-6" /></span>
  );
}

/**
 * Řádek odpovídá v pořadí, v jakém se člověk ptá (23. 12. 2026): kde a kdy se
 * to stalo, co se stalo, jak je to doložené.
 */
export function RadekUdalosti({ r, ted, otevreno, prepni, trida = "" }: { r: Radek; ted: number; otevreno: boolean; prepni: () => void; trida?: string }) {
  const id = useId();
  const stalo = kdyRadku(r.stalo ?? r.kdy, ted);
  /* Nová zpráva o starší události: bez data by výbuch z minulého týdne vypadal jako dnešní. */
  const novejsi = r.kdy && r.stalo && datumPraha(r.kdy) !== datumPraha(r.stalo) ? kdyRadku(r.kdy, ted) : null;
  /* Navazující zprávy stojí v rozbalení, u řádku jen jejich počet: pod devíti událostmi z nich byla druhá stránka textu (24. 12. 2026). */
  const navazuje = (r.vnorene?.length ?? 0) + (r.vnorenychDalsich ?? 0);
  return (
    <li className={trida}>
      <button type="button" aria-expanded={otevreno} aria-controls={id} onClick={prepni} className="group/radek -mx-2 flex min-h-[64px] w-[calc(100%+16px)] items-start gap-[18px] rounded-[14px] px-2 py-4 sm:py-5 text-left transition-colors hover:bg-plocha2/70">
        <ZnakUdalosti r={r} />
        <span className="min-w-0 flex-1">
          <span className="mb-0.5 flex flex-wrap items-center gap-x-1.5 text-drobne leading-snug text-tlum">
            {r.naliehavost && <><Stav slovo="naléhavé" ton="vazne" trida="!text-drobne" /><span aria-hidden>·</span></>}
            {r.kodZeme && <><Vlajka kod={r.kodZeme} /><span className="font-semibold">{nazevZeme(r.kodZeme)}</span></>}
            {stalo && <span className="whitespace-nowrap tabular-nums">{r.kodZeme && "· "}{stalo}</span>}
            {r.dopadCesko && <span className="whitespace-nowrap">· s dopadem v Česku</span>}
          </span>
          <span className="block text-[18px] font-bold leading-[1.25] tracking-[-0.015em] text-inkoust [text-wrap:pretty] sm:text-[18px]">{r.prelozeno && <span className="font-normal text-tlum2">přeloženo: </span>}{r.popisCesky ?? r.titulek}</span>
          {/* Tečka patří k údaji před sebou, ať nezačíná řádek sama. */}
          <span className="mt-1 block text-drobne leading-snug text-tlum2">
            {doklad(r)}
            {novejsi && <>{" · "}<span className="whitespace-nowrap tabular-nums">nově {novejsi}</span></>}
            {navazuje > 0 && <>{" · "}<span className="whitespace-nowrap">+{navazuje} {sklon(navazuje, "zpráva", "zprávy", "zpráv")}</span></>}
            {r.cizojazycne && !r.prelozeno && "\u00A0· v\u00A0cizím jazyce"}
            {r.odchylka && <>{" · "}<ZnackaOdchylky uroven={r.odchylka.uroven} text={r.odchylka.vlastni && r.odchylka.uroven === "podezrele" ? "podezřelé" : "zdroje se liší"} /></>}
          </span>
        </span>
        <Ikona nazev="dolu" velikost={13} tah={2} trida={`mt-1.5 shrink-0 text-tlum2 transition-transform group-hover/radek:text-akcent ${otevreno ? "rotate-180" : ""}`} />
      </button>
      {otevreno && <Podrobnosti r={r} id={id} />}
    </li>
  );
}

/** Co ukázat bez hledání: důležité, a když je jich málo, čerstvé z posledních dvou dnů. */
export function vyberPrehledu(radky: readonly Radek[], kolik: number, ted: number, smiDoplnit: (r: Radek) => boolean = () => true): Radek[] {
  const cteni = radky.filter(jeKPrecteni);
  const dulezite = cteni.filter(jeDulezity);
  const cerstve = cteni.filter((r) => !jeDulezity(r) && !r.dulezitost?.staraVyhruzka && smiDoplnit(r) && r.kdy && ted - new Date(r.kdy).getTime() <= DVA_DNY);
  /* Naléhavé a klíčové jsou vidět vždy, i když jich je víc, než se vejde. */
  const povinne = dulezite.filter((r) => r.naliehavost || r.dulezitost?.uroven === "klicove").length;
  return [...dulezite, ...cerstve.slice(0, Math.max(0, DOST - dulezite.length))].slice(0, Math.max(kolik, povinne));
}

export function BoxUdalosti({ radky, ted, stari, nahore, novych, nove, onNove }: {
  radky: RadkyUdalosti; ted: number; stari: { stare: boolean; kdy: string | null };
  /** Události, které už stojí vedle mapy: ve výchozím výběru se neopakují. */
  nahore: readonly Radek[];
  /** Kolik jich je za 24 hodin; bez nových se volba „Nové“ neukáže. */
  novych: number;
  /** Zprávy, na jejichž číslo člověk klepl u mapy, v dlaždici nebo u návštěvy. */
  nove: { nazev: string; radky: Radek[] } | null;
  onNove: (v: VyberNovych | null) => void;
}) {
  const [pohled, setPohled] = useState<Pohled>("dulezite");
  const [otevreny, setOtevreny] = useState<string | null>(null);
  const [limit, setLimit] = useState(KROK);
  const [zeme, setZeme] = useState("");
  const prepni = (k: Pohled) => { onNove(null); setPohled(k); setOtevreny(null); setLimit(KROK); setZeme(""); };
  /* Telefon: z každé skupiny dva řádky, dokud si člověk neřekne o víc. */
  const [vseNaTelefonu, setVseNaTelefonu] = useState(false);
  const radek = (r: Radek, i = 0, strop = false) => (
    <RadekUdalosti key={r.klic} r={r} ted={ted} otevreno={otevreny === r.klic} prepni={() => setOtevreny(otevreny === r.klic ? null : r.klic)}
      trida={strop && !vseNaTelefonu && i >= NA_TELEFONU && !r.naliehavost ? "max-sm:hidden" : ""} />
  );

  const uz = new Set(nahore.map((r) => r.klic));
  const zbyva = (x: Radek[]) => x.filter((r) => !uz.has(r.klic));
  const cesko = zbyva(vyberPrehledu(radky.cesko, V_CESKU, ted));
  /* Okolí: hranice a moře se počítají mezi důležité dění v Evropě, jen když je to opravdu důležité. */
  const okoli = zbyva(vyberPrehledu([...radky.evropa, ...radky.hranice.filter(jeDulezity), ...radky.more.filter(jeDulezity)].sort((a, b) => poradiRadku(a) - poradiRadku(b) || (b.kdy ?? "").localeCompare(a.kdy ?? "")), V_OKOLI, ted, (r) => jeEvropa(r.kodZeme)));
  /* Prázdná skupina je tvrzení; když je jen nahoře u mapy, neukáže se vůbec. */
  const ceskoNahore = nahore.some((r) => radky.cesko.some((x) => x.klic === r.klic)), okoliNahore = nahore.some((r) => !radky.cesko.some((x) => x.klic === r.klic));

  /* „Nic jsme nenašli“ smí říct jen čerstvý přehled; ze starého by to byl falešný klid. */
  const prazdno = (kde: string) => (stari.stare ? `Dnešní události neznáme, přehled je ${stari.kdy ? `z ${pevneDatum(kdyKratce(stari.kdy, ted))}` : "starý"}.` : `Za poslední dva dny jsme ${kde} žádnou důležitou bezpečnostní událost nenašli.`);

  const vse: Radek[] = pohled === "dulezite" ? [] : radky[pohled];
  const zemeHranic = pohled === "hranice" ? ZEME_HRANIC.map((k) => ({ k, n: vse.filter((r) => r.kodZeme === k).length })).filter((x) => x.n > 0) : [];
  const seznam = zeme ? vse.filter((r) => r.kodZeme === zeme) : vse;

  return (
    <section id="udalosti" aria-labelledby="udalosti-nadpis" className="@container min-w-0 scroll-mt-[92px]">
      <Hlava id="udalosti-nadpis" nadpis="Další události" veta="Jen to, co se týká bezpečnosti. Politiku vynecháváme." akce={<Link href="/udalosti/" data-mereni="Události: všechny" className="odkaz inline-block py-2 text-male">Všechny události</Link>} />
      <div role="group" aria-label="Které události ukázat" className="pas-scroll pas-okraj -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {(novych > 0 || nove) && <button type="button" aria-pressed={Boolean(nove)} onClick={() => { setOtevreny(null); onNove("den"); }} data-mereni="Události: Nové" className={sty.filtr}><Ikona nazev="hodiny" velikost={16} tah={2} trida="shrink-0" />Nové</button>}
        {POHLEDY.map((p) => (
          <button key={p.klic} type="button" aria-pressed={!nove && pohled === p.klic} onClick={() => prepni(p.klic)} data-mereni={`Události: ${p.nazev}`} className={sty.filtr}>
            {p.vlajka ? <span className="leading-none [&_*]:!text-[15px]"><Vlajka kod={p.vlajka} /></span> : p.ikona && <Ikona nazev={p.ikona} velikost={16} tah={2} trida="shrink-0" />}{p.nazev}
          </button>
        ))}
      </div>
      {nove ? (
        <>
          <Radky navesti={nove.nazev}>{nove.radky.length ? nove.radky.map((r) => radek(r)) : <li className="py-3 text-male text-tlum">Nic nového tu není.</li>}</Radky>
          {nove.radky.some((r) => r.stitek !== "doloženo") && <p className="mt-4 text-drobne leading-snug text-tlum2">Závažnost hodnotíme jen u ověřených zpráv.</p>}
        </>
      ) : pohled === "dulezite" ? (
        <>
          {(cesko.length > 0 || !ceskoNahore) && <Radky navesti="V Česku">{cesko.length ? cesko.map((r, i) => radek(r, i, true)) : <li className="py-3 text-male text-tlum">{prazdno("v Česku")}</li>}</Radky>}
          {(okoli.length > 0 || !okoliNahore) && <Radky navesti="V zahraničí">{okoli.length ? okoli.map((r, i) => radek(r, i, true)) : <li className="py-3 text-male text-tlum">{prazdno("v zahraničí")}</li>}</Radky>}
          {!vseNaTelefonu && Math.max(0, cesko.length - NA_TELEFONU) + Math.max(0, okoli.length - NA_TELEFONU) > 0 && (
            <button type="button" onClick={() => setVseNaTelefonu(true)} data-mereni="Události: další důležité (telefon)" className="mt-4 inline-flex min-h-[44px] items-center rounded-full border border-linka px-5 text-male font-semibold text-inkoust transition-colors hover:border-tlum2 sm:hidden">
              Další důležité ({Math.max(0, cesko.length - NA_TELEFONU) + Math.max(0, okoli.length - NA_TELEFONU)})
            </button>
          )}
          {[...cesko, ...okoli].some((r) => r.stitek !== "doloženo") && <p className="mt-4 text-drobne leading-snug text-tlum2">Závažnost hodnotíme jen u ověřených zpráv.</p>}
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
          <Radky>{seznam.length ? seznam.slice(0, limit).map((r) => radek(r)) : <li className="py-3 text-male text-tlum">{stari.stare ? prazdno("") : "Za poslední měsíc jsme tu nic nenašli."}</li>}</Radky>
          {seznam.length > limit && (
            <button type="button" onClick={() => setLimit((l) => l + KROK)} data-mereni="Události: zobrazit další" className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-linka px-5 text-male font-semibold text-inkoust transition-colors hover:border-akcent">
              Zobrazit dalších {Math.min(KROK, seznam.length - limit)}
            </button>
          )}
        </>
      )}
      {radky.dalsich > 0 && !nove && pohled !== "dulezite" && (
        <p className="mt-3 text-drobne text-tlum2">Dalších {radky.dalsich} neověřených zpráv z médií je na stránce <Link href="/udalosti/?tab=cekajici" className="odkaz">Události</Link>.</p>
      )}
      <p className="mt-5 sm:hidden"><Link href="/udalosti/" data-mereni="Události: všechny" className={`${TLACITKO_OBRYS} max-sm:w-full`}>Všechny události</Link></p>
    </section>
  );
}

