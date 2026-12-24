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
import { Ikona, type NazevIkony } from "../ikony";
import { TLACITKO_OBRYS } from "./tabule";
import s from "./tabule.module.css";

/*
  Stav Česka: služby jako světla, opatření státu zvlášť a tiše (22. 12. 2026,
  zadání provozovatelky: „aby tam byly stavy subjektů“). Nahrazuje boxy Co
  funguje a Co úředně platí: stejná data a stejná pravidla (sluzby-uvodu.ts,
  uredni.ts), jen je stav vidět dřív, než si ho člověk přečte.

  Fajfka znamená „hlášení jsme nenašli“, ne „určitě to funguje“, a hned pod
  světly to stojí i s tím, co dělat, když proud nejde právě vám. Co přečíst nešlo, světlo nemá a nabídne odkaz, kde si stav ověřit;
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

function Dlazdice({ x, vybrano, onVyber }: { x: DlazdiceStavu; vybrano: boolean; onVyber: () => void }) {
  const hlasi = x.ton === "pozor" || x.ton === "vazne";
  const ticha = !hlasi && (x.druh === "opatreni" || x.ton === "nevime");
  return (
    <button type="button" aria-expanded={vybrano} aria-controls={`detail-${x.druh}`} onClick={onVyber} data-mereni={`Stav: ${x.nazev}`} className={`${s.stav} ${ticha ? `${s.zadna} ${s.ticha}` : TRIDA[x.ton]} ${hlasi ? s.hlasi : ""}`}>
      <span className={s.kolecko}>
        <Ikona nazev={x.ikona as NazevIkony} velikost={25} tah={1.7} trida={ticha ? "text-tlum" : "text-inkoust"} />
        {!ticha && <span aria-hidden className={s.svetlo}><Ikona nazev={x.ton === "ok" ? "fajfka" : "vykricnik"} velikost={11} tah={3} /></span>}
      </span>
      <span className="min-w-0 max-w-full">
        <span className="block text-drobne font-semibold leading-tight text-inkoust">{x.nazev}</span>
        <span className={`mt-1 block text-[13px] leading-tight ${hlasi ? "font-semibold text-inkoust" : "text-tlum"}`}>{x.slovo}</span>
      </span>
    </button>
  );
}

/*
  Obě skupiny drží na počítači společné řádky (subgrid): nadpisy, věty i ikony
  začínají ve stejné výšce, i když je jedna věta delší. Podrobnosti se otevřou
  hned pod ikonami, ne až pod vysvětlivkou.
*/
function Skupina({ druh, d, dlazdice, nadpis, veta, pod, umisteni }: { druh: DruhStavu; d: PrehledDne; dlazdice: DlazdiceStavu[]; nadpis: React.ReactNode; veta: React.ReactNode; /** Vysvětlivka pod ikonami. */ pod?: React.ReactNode; umisteni: { box: string; detail: string; mrizka: string; pod?: string } }) {
  const [vybrano, setVybrano] = useState<string | null>(null);
  const [posledni, setPosledni] = useState<string>(dlazdice[0]?.klic ?? "");
  const vyber = (k: string) => { setPosledni(k); setVybrano(k === vybrano ? null : k); };
  const sluzba = [...d.sluzby.hlasene, ...d.sluzby.klidne, ...d.sluzby.neoverime].find((p) => p.klic === posledni);
  const stat = [...d.uredni.plati, ...d.uredni.neoverime, ...d.uredni.skupiny.flatMap((g) => g.polozky)];
  const statni = STAT.find((x) => x.klic === posledni);
  if (!dlazdice.length) return null;
  return (
    <>
      <div className={`lg:row-span-2 lg:row-start-1 lg:grid lg:grid-rows-subgrid ${umisteni.box}`}>
        <div className="mb-5 sm:mb-6">{nadpis}<p className="mt-1.5 text-male leading-snug text-tlum [text-wrap:pretty]">{veta}</p></div>
        <ul className={`bez-stropu grid items-start gap-x-2 gap-y-6 ${umisteni.mrizka}`}>
          {dlazdice.map((x) => <li key={x.klic}><Dlazdice x={x} vybrano={vybrano === x.klic} onVyber={() => vyber(x.klic)} /></li>)}
        </ul>
      </div>
      <div id={`detail-${druh}`} className={`${s.rozbal} ${umisteni.detail}`} data-otevreno={vybrano ? "" : undefined} aria-live="polite">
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
      {pod && <p className={`mt-6 max-w-[112ch] text-drobne leading-relaxed text-tlum ${umisteni.pod ?? ""}`}>{pod}</p>}
    </>
  );
}

const NADPIS = "text-[22px] font-bold leading-tight tracking-[-0.02em] text-inkoust sm:text-[26px]";

export function StavCeska({ d }: { d: PrehledDne }) {
  const dlazdice = dlazdiceStavu(d.sluzby, d.uredni);
  const veta = vetaSluzeb(dlazdice);
  const opatreni = dlazdice.filter((x) => x.druh === "opatreni");
  const cteno = d.uredni.cteno ?? d.sluzby.cteno;
  return (
    <section aria-labelledby="stav-nadpis" id="sluzby" className="scroll-mt-[92px]">
      <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-x-12">
        <Skupina druh="sluzba" d={d} dlazdice={dlazdice.filter((x) => x.druh === "sluzba")}
          nadpis={<h2 id="stav-nadpis" className={NADPIS}>Služby v Česku</h2>}
          veta={<>{veta.hlaseni && <span className="text-inkoust">{veta.hlaseni} </span>}{veta.zbytek}</>}
          pod={<>Fajfka znamená, že jsme hlášení nenašli. Nejde vám proud? Místní výpadek tu vidět nemusí být, poruchu hlaste svému dodavateli. Podle úřadů a provozovatelů{cteno ? `, zkontrolováno ${pevneDatum(kdyKratce(cteno, d.ted))}` : ""}. <Link href="/zdroje/" data-mereni="Úřední: zdroje" className="odkaz relative whitespace-nowrap after:absolute after:-inset-x-2 after:-inset-y-3">Které weby kontrolujeme</Link></>}
          umisteni={{ box: "", detail: "lg:col-span-2 lg:row-start-3", mrizka: "grid-cols-4 lg:grid-cols-8", pod: "lg:col-span-2 lg:row-start-5" }} />
        {/* Kotva `opatreni` je z dřívějška: vedou na ni /cr/, /nato/ i odkazy z kanálů. */}
        <Skupina druh="opatreni" d={d} dlazdice={opatreni}
          nadpis={<h2 id="opatreni" className={`scroll-mt-[92px] ${NADPIS}`}>Mimořádná opatření státu</h2>}
          veta={vetaOpatreni(dlazdice)}
          umisteni={{ box: "max-lg:mt-12 lg:col-start-2", detail: "lg:col-span-2 lg:row-start-4", mrizka: opatreni.length > 4 ? "grid-cols-3" : "grid-cols-4" }} />
      </div>
    </section>
  );
}
