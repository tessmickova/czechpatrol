"use client";

import Link from "next/link";
import { useState } from "react";
import { casPraha, denPraha, kdyKratce, pevneDatum } from "@/lib/cas";
import { stavPaliv } from "@/lib/palivo";
import { SLUZBY } from "@/lib/sluzby";
import type { ZivyStav } from "@/lib/sluzby-klient";
import type { PrehledDne } from "@/lib/uvod/klient";
import type { SluzbaUvodu } from "@/lib/uvod/sluzby-uvodu";
import { dlazdiceStavu, STAT, vetaOpatreni, vetaSluzeb, type DlazdiceStavu, type DruhStavu, type TonStavu } from "@/lib/uvod/stav-ceska";
import type { UredniPolozka } from "@/lib/uvod/uredni";
import { Ikona } from "../ikony";
import { Piktogram, type NazevPiktogramu } from "../piktogram";
import { Sekce } from "./sekce";
import { TLACITKO_OBRYS } from "./tabule";
import s from "./tabule.module.css";

/*
  Stav Česka: služby jako světla, opatření státu zvlášť a tiše (22. 12. 2026,
  zadání provozovatelky: „aby tam byly stavy subjektů“). Nahrazuje boxy Co
  funguje a Co úředně platí: stejná data a stejná pravidla (sluzby-uvodu.ts,
  uredni.ts), jen je stav vidět dřív, než si ho člověk přečte.

  „Bez hlášení“ znamená, že jsme hlášení nenašli, ne „určitě to funguje“. Fajfky
  zmizely 24. 12. 2026: potřebovaly vysvětlivku. Co přečíst nešlo, nabídne odkaz, kde si stav ověřit;
  o nenačtených webech se tu nepíše (23. 12. 2026). Opatření fajfku nemají
  vůbec: „Mobilizace ✓“ se čte jako „mobilizace platí“.

  Každá skupina má podrobnosti hned pod sebou: na telefonu by se jinak
  otevřely až za druhou skupinou a klepnutí by vypadalo jako bez odezvy.
*/
const TRIDA: Record<TonStavu, string> = { ok: s.zelena, pozor: s.zluta, vazne: s.cervena, nevime: s.zadna };
const NENASLI: Record<UredniPolozka["skupina"], string> = { vyhlaseni: "Vyhlášení jsme nenašli.", omezeni: "Omezení jsme nenašli.", nato: "Aktivaci jsme nenašli." };
const vycet = (x: string[]) => (x.length <= 1 ? x.join("") : `${x.slice(0, -1).join(", ")} a ${x[x.length - 1]}`);
const kc = (n: number) => n.toFixed(2).replace(".", ",");

function DetailSluzby({ p, stavy, kdy, ted }: { p: SluzbaUvodu; stavy: ZivyStav[]; kdy: string | null; ted: number }) {
  const paliva = p.klic === "palivo" ? stavPaliv().filter((x) => x.cena !== null) : [];
  const stavSluzby = (klic: string) => stavy.find((y) => y.klic === klic)?.stav ?? "nezjisteno";
  const jmena = (je: (x: string) => boolean) => SLUZBY.filter((z) => je(stavSluzby(z.klic))).map((z) => z.nazev);
  const vypadek = jmena((x) => x === "vypadek"), bezVypadku = jmena((x) => x === "provoz" || x === "omezeni");
  return (
    <>
      <p className={`text-zaklad font-semibold leading-snug ${p.ton === "klid" ? "text-tlum" : "text-inkoust"}`}>{p.ton === "klid" ? "Hlášené omezení jsme nenašli." : p.ton === "nevime" ? "Aktuální stav ověříte přímo u zdroje." : p.popis ? `${p.popis.veta.charAt(0).toUpperCase()}${p.popis.veta.slice(1)}.` : `${p.slovo.charAt(0).toUpperCase()}${p.slovo.slice(1)}${p.doplnek ? `: ${p.doplnek.replace(/\.$/, "")}` : ""}.`}</p>
      <p>{p.detail}</p>
      {paliva.length > 0 && <p>Průměrná cena za litr{paliva[0].konec ? `, týden do ${denPraha(paliva[0].konec, ted)}` : ""}: {vycet(paliva.map((x) => `${x.druh === "nafta" ? "nafta" : "benzin"} ${kc(x.cena!)} Kč${x.zaTyden ? ` (${x.zaTyden > 0 ? "+" : "−"}${kc(Math.abs(x.zaTyden))})` : ""}`))}.</p>}
      {p.souvislosti.map((x) => <p key={x.kam}><Link href={x.kam} className="odkaz inline-block py-1 font-semibold text-inkoust">{x.titulek}</Link></p>)}
      {/* „Nehlásí“ jen o těch, které se podařilo přečíst; mlčení nenačtené stránky není dobrá zpráva. */}
      {p.klic === "komunikace" && <p>{vypadek.length > 0 && `Výpadek hlásí ${vycet(vypadek)}. `}{bezVypadku.length > 0 && `${vycet(bezVypadku)} výpadek nehlásí${kdy ? `, zkontrolováno ${casPraha(kdy)}` : ""}. `}Stav českých sítí a bank číst neumíme, hlášení od lidí sbírá <a href="https://downdetector.cz/" target="_blank" rel="nofollow noopener noreferrer" className="odkaz">Downdetector</a>.</p>}
      {p.klic === "urady" && <Link href="/vypadky-uradu/" data-mereni="Služby: výpadky úřadů" className={`${TLACITKO_OBRYS} mt-1`}>Co nejde na úřadech</Link>}
      {p.ton === "nevime" && (p.odkazy ?? []).map((o) => <p key={o.url}><a href={o.url} target="_blank" rel="nofollow noopener noreferrer" data-mereni={`Služby: ověřit ${p.klic}`} className="odkaz inline-block py-1 font-semibold text-inkoust">{o.nazev} ↗</a></p>)}
      {p.precteno.length > 0 && <p className="text-drobne text-tlum">Zkontrolováno: {vycet(p.precteno)}.</p>}
    </>
  );
}

function DetailStatu({ polozky }: { polozky: UredniPolozka[] }) {
  return (
    <dl className="space-y-3.5">
      {polozky.map((p) => (
        <div key={p.klic}>
          <dt className="text-zaklad font-semibold text-inkoust">{p.nazev}</dt>
          <dd className={p.plati ? "font-bold text-akcent-svetla" : "text-inkoust"}>{p.plati ? (p.skupina === "nato" ? "Aktivován." : "Platí.") : p.precteno.length ? NENASLI[p.skupina] : "Ověříte u úřadu, odkaz je níž."}</dd>
          <dd className="mt-0.5">{p.coToJe}{p.pravniZaklad ? ` Právní základ: ${p.pravniZaklad}.` : ""}</dd>
          <dd className="mt-0.5 text-drobne text-tlum2">
            {p.precteno.length > 0 && `Zkontrolováno: ${vycet(p.precteno)}. `}
            {p.odkaz && <a href={p.odkaz.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz inline-block py-1">{p.odkaz.nazev}</a>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const PIKTO: Record<string, NazevPiktogramu> = {
  elektrina: "blesk", plyn: "plamen", palivo: "stojan", banky: "banka", komunikace: "wifi", doprava: "auto", skoly: "skola", urady: "doklad",
  nouze: "sirena", mobilizace: "osoba", hranice: "hranice", nato: "vlajka", "clanek-4": "vlajka", "clanek-5": "vlajka", vycestovani: "hranice",
};

/** Dlaždice jako aplikace na tabletu; vykřičník v rohu jako odznak má jen to, u čeho něco je. */
function Dlazdice({ x, vybrano, onVyber }: { x: DlazdiceStavu; vybrano: boolean; onVyber: () => void }) {
  const hlasi = x.ton === "pozor" || x.ton === "vazne";
  return (
    <button type="button" aria-expanded={vybrano} aria-controls={`detail-${x.druh}`} onClick={onVyber} data-mereni={`Stav: ${x.nazev}`} className={`${s.app} ${hlasi ? `${TRIDA[x.ton]} ${s.hlasi}` : `${s.zadna} ${s.klidna}`}`}>
      <Piktogram nazev={PIKTO[x.klic] ?? (x.druh === "sluzba" ? "doklad" : "sirena")} trida={s.stredni} />
      <span className="min-w-0 max-w-full">
        <span className="block text-male font-bold leading-tight tracking-[-0.01em] text-inkoust sm:text-zaklad">{x.nazev}</span>
        <span className={`mt-1 block text-[13px] leading-tight sm:text-drobne ${hlasi ? `font-semibold ${s.slovo}` : "text-tlum"}`}>{x.slovo}</span>
      </span>
      {hlasi && <span aria-hidden className={s.odznak}>!</span>}
    </button>
  );
}

/** Jedna skupina: nadpis, dlaždice, podrobnosti hned pod nimi a věta až dole, ať mají obě skupiny dlaždice ve stejné výšce. */
function Skupina({ id, idNadpisu, druh, d, dlazdice, nadpis, veta, mrizka, akce }: { id: string; idNadpisu?: string; druh: DruhStavu; d: PrehledDne; dlazdice: DlazdiceStavu[]; nadpis: string; veta: React.ReactNode; mrizka: string; akce?: React.ReactNode }) {
  const [vybrano, setVybrano] = useState<string | null>(null);
  const [posledni, setPosledni] = useState<string>(dlazdice[0]?.klic ?? "");
  const vyber = (k: string) => { setPosledni(k); setVybrano(k === vybrano ? null : k); };
  const sluzba = [...d.sluzby.hlasene, ...d.sluzby.klidne, ...d.sluzby.neoverime].find((p) => p.klic === posledni);
  const stat = [...d.uredni.plati, ...d.uredni.neoverime, ...d.uredni.skupiny.flatMap((g) => g.polozky)];
  const statni = STAT.find((x) => x.klic === posledni);
  if (!dlazdice.length) return null;
  return (
    <Sekce id={id} idNadpisu={idNadpisu} nadpis={nadpis}>
      <ul className={`bez-stropu grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:gap-4 ${mrizka}`}>
        {dlazdice.map((x) => <li key={x.klic}><Dlazdice x={x} vybrano={vybrano === x.klic} onVyber={() => vyber(x.klic)} /></li>)}
      </ul>
      <div id={`detail-${druh}`} className={s.rozbal} data-otevreno={vybrano ? "" : undefined} aria-live="polite">
        <div>
          <div className="mt-5 rounded-[20px] border border-linka bg-plocha p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="nadpis-boxu">{(druh === "sluzba" ? sluzba?.nazev : statni?.nazev) ?? stat.find((p) => p.klic === posledni)?.nazev ?? ""}</h3>
              <button type="button" onClick={() => setVybrano(null)} aria-label="Zavřít podrobnosti" className="-mr-2 -mt-1 grid h-11 w-11 place-items-center rounded-full text-tlum hover:text-inkoust"><Ikona nazev="krizek" velikost={16} tah={2} /></button>
            </div>
            <div className="mt-1 max-w-[70ch] space-y-2.5 text-male leading-relaxed text-tlum">
              {druh === "sluzba" ? sluzba && <DetailSluzby p={sluzba} stavy={d.online.stavy} kdy={d.online.kdy} ted={d.ted} />
                : <DetailStatu polozky={stat.filter((p) => (statni ? statni.polozky.includes(p.klic) : p.klic === posledni))} />}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-4 max-w-[70ch] text-male leading-snug text-tlum">{veta}</p>
      {akce}
    </Sekce>
  );
}

export function StavCeska({ d }: { d: PrehledDne }) {
  const dlazdice = dlazdiceStavu(d.sluzby, d.uredni);
  const veta = vetaSluzeb(dlazdice);
  const opatreni = dlazdice.filter((x) => x.druh === "opatreni");
  const cteno = d.uredni.cteno ?? d.sluzby.cteno;
  return (
    <div className="grid gap-x-4 gap-y-12 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-8">
        <Skupina id="sluzby" idNadpisu="stav-nadpis" druh="sluzba" d={d} mrizka="" dlazdice={dlazdice.filter((x) => x.druh === "sluzba")} nadpis="Služby v Česku"
          veta={<>{veta.hlaseni && <span className="text-inkoust">{veta.hlaseni} </span>}{veta.zbytek}</>}
          akce={<p className="mt-1.5 max-w-[70ch] text-drobne leading-relaxed text-tlum2">Místní výpadek hlaste dodavateli.{cteno ? ` Zkontrolováno ${pevneDatum(kdyKratce(cteno, d.ted))}.` : ""} <Link href="/zdroje/" data-mereni="Úřední: zdroje" className="odkaz relative whitespace-nowrap after:absolute after:-inset-x-2 after:-inset-y-3">Které weby kontrolujeme</Link></p>} />
      </div>
      {/* Kotva `opatreni` je z dřívějška: vedou na ni /cr/, /nato/ i odkazy z kanálů. */}
      <div className="min-w-0 lg:col-span-4">
        <Skupina id="opatreni" druh="opatreni" d={d} mrizka="lg:grid-cols-2" dlazdice={opatreni} nadpis="Opatření státu" veta={vetaOpatreni(dlazdice)} />
      </div>
    </div>
  );
}
