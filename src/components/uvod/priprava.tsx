"use client";

import { jeStranka } from "@/config/web";
import Link from "next/link";
import { useEffect, useState } from "react";
import { denPraha } from "@/lib/cas";
import { tipy } from "@/lib/data-lehka";
import { SCENARE_V_TIPECH } from "@/lib/pokyny";
import type { Hrozba, PripravitTed } from "@/lib/priprava";
import { SCENARE_KRIZE } from "@/lib/scenare-krize";
import { nactiMam, ulozMam } from "@/lib/seznamy-mam";
import { RadekRozbal, Radky } from "../box";
import { Ikona } from "../ikony";
import { Piktogram, type NazevPiktogramu } from "../piktogram";
import { Navod } from "./navod";
import { Sekce } from "./sekce";
import { TLACITKO_OBRYS, TLACITKO_PLNE } from "./tabule";
import s from "./tabule.module.css";

/*
  Další tipy, hned pod pokyny úřadů (24. 12. 2026). Voda, dvě věci podle toho,
  co se děje, a nové riziko: piktogram, jedna věta a klepnutím „mám“. Znění „Mám…/Vím…“ je od
  copywriterky (22. 12. 2026).

  Stojí zvlášť a řekne, od koho je: výběr dělá pravidlo z doložených událostí
  (src/lib/priprava-ted.ts) a znění seznamů je od AI. Pokyn úřadu to není
  a vedle pokynů by se to tak nesmělo číst.
*/
const PIKTO: Record<Hrozba, NazevPiktogramu> = {
  elektrina: "baterka", voda: "lahev", teplo: "plamen", komunikace: "wifi", informace: "radio", doprava: "konzerva",
  zdravi: "srdce", hotovost: "penize", evakuace: "zavazadlo", pozar: "plamen", satelity: "druzice",
};

/** Prstenec s počtem: kolik z dnešních věcí už člověk má. */
function Prstenec({ mam, z }: { mam: number; z: number }) {
  const o = 2 * Math.PI * 42;
  return (
    <span className="relative grid h-[76px] w-[76px] shrink-0 place-items-center">
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -rotate-90"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-linka)" strokeWidth="10" />{mam > 0 && <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-klid)" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(o * mam) / z} ${o}`} className="transition-[stroke-dasharray] duration-300" />}</svg>
      <span className="text-[23px] font-bold leading-none tracking-[-0.04em] text-inkoust">{mam}<span className="text-male font-semibold text-tlum">/{z}</span></span>
    </span>
  );
}

export function Priprava({ priprava, celkem, ted }: { priprava?: PripravitTed; /** Věcí ve všech seznamech zásob. */ celkem: number; ted: number }) {
  const t = tipy(ted).slice(0, 3);
  const dalsi = SCENARE_KRIZE.filter((x) => (SCENARE_V_TIPECH as readonly string[]).includes(x.klic));
  const polozky = priprava?.polozky ?? [];
  const [mam, setMam] = useState<Record<string, boolean>>({});
  useEffect(() => setMam(nactiMam()), []);
  /* Znovu z úložiště: v jiné kartě mohl člověk mezitím odškrtat celý seznam. */
  const prepni = (klic: string) => { const nove = { ...nactiMam(), [klic]: !mam[klic] }; setMam(nove); ulozMam(nove); };
  const hotovo = polozky.filter((p) => mam[p.klic]).length;
  return (
    <Sekce id="priprava" nadpis="Co se hodí mít doma" veta="Klepněte na to, co už máte. Seznam vychází z rad hasičů, aktuální tipy vybírá AI.">
      <div className="grid gap-2 sm:gap-3 lg:grid-cols-12">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] bg-plocha p-4 lg:col-span-4">
          {polozky.length > 0 && <Prstenec mam={hotovo} z={polozky.length} />}
          <p className="min-w-[150px] flex-1 text-male leading-snug text-tlum"><b className="block text-vetsi font-bold leading-tight tracking-[-0.02em] text-inkoust">{polozky.length > 0 && hotovo === polozky.length ? "Tohle všechno máte" : "Kolik z toho máte"}</b><span className="mt-1 block">Zůstává jen ve vašem zařízení.</span></p>
        </div>
        {polozky.length > 0 && (
          <ul className="bez-stropu grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 lg:col-span-8">
            {polozky.map((p, i) => (
              <li key={p.klic} className="relative">
                <button type="button" aria-pressed={Boolean(mam[p.klic])} onClick={() => prepni(p.klic)} data-mereni={`Příprava: ${i + 1}. bod odškrtnout`} className={`${s.app} ${s.zasoba}`}>
                  <Piktogram nazev={PIKTO[p.hrozba]} trida={s.stredni} />
                  <span className="text-male font-bold leading-[1.18] tracking-[-0.01em] [text-wrap:balance]">{p.ja ?? p.nazev}</span>
                  <span aria-hidden className={s.fajfka}>{mam[p.klic] && <Ikona nazev="fajfka" velikost={14} tah={3} />}</span>
                </button>
                <Link href={`/odolnost/?seznam=${p.seznam}&zvyrazni=${p.klic}`} data-mereni={`Příprava: ${i + 1}. bod`} aria-label={`Podrobnosti: ${p.nazev}`} className="absolute left-1 top-1 grid h-11 w-11 place-items-center rounded-full text-tlum2 hover:text-inkoust"><Ikona nazev="info" velikost={18} tah={1.8} /></Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* Dlaždice jsou jen výběr na dnešek; celý seznam a výpočty musí být vidět, ne schované v textu (24. 12. 2026). */}
      <div className="mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-3 [&>a]:min-h-[52px] max-sm:[&>a]:w-full">
        <Link href="/odolnost/?seznam=72h" data-mereni="Příprava: celý seznam" className={TLACITKO_PLNE}><Ikona nazev="seznam" velikost={17} tah={2} />Celé seznamy: {celkem} věcí</Link>
        <Link href="/odolnost/" data-mereni="Příprava: kalkulačka" className={TLACITKO_OBRYS}><Piktogram nazev="konzerva" trida="h-5 w-5" />Spočítat, na jak dlouho vystačí</Link>
        <Link href="/pripravenost/" data-mereni="Příprava: průvodce" className={TLACITKO_OBRYS}><Ikona nazev="fajfka" velikost={16} tah={2.4} />Průvodce za pět minut</Link>
      </div>
      <div className="@container mt-6 grid gap-x-4 sm:grid-cols-2">
        {t.length > 0 && (
          <Radky trida="!mt-0 [&>ul]:border-y-0">
            <RadekRozbal nazev="Aktuální tipy" stav={`${t.length}, poslední ${denPraha(t[0].kdy, ted)}`} mereni="Tipy: rozbalit">
              {t.map((x) => (
                <details key={x.klic} className="group/tip border-t border-linka/70 first:border-t-0">
                  <summary data-mereni={`Tip: ${x.nadpis.slice(0, 60)}`} className="flex min-h-[48px] items-center gap-3 py-2 text-male font-semibold leading-snug text-inkoust"><span className="min-w-0 flex-1">{x.nadpis}</span><Ikona nazev="dolu" velikost={12} tah={2} trida="shrink-0 text-tlum2 transition-transform group-open/tip:rotate-180" /></summary>
                  <div className="space-y-2 pb-3">
                    <p>{x.text}</p>
                    {x.body && x.body.length > 0 && <ul className="list-disc space-y-1 pl-5">{x.body.map((b) => <li key={b}>{b}</li>)}</ul>}
                    <p className="flex flex-wrap gap-x-4 text-drobne text-tlum2 [&>a]:py-1.5">
                      {x.odkaz && jeStranka(x.odkaz) && <Link href={x.odkaz} className="odkaz">Podrobně na webu</Link>}
                      {x.zdroje.map((z) => <a key={z.url} href={z.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{z.nazev}</a>)}
                    </p>
                  </div>
                </details>
              ))}
            </RadekRozbal>
          </Radky>
        )}
        <Radky trida="!mt-0 max-sm:border-t max-sm:border-linka/70 [&>ul]:border-y-0">
          <RadekRozbal nazev="Další situace" stav="nemocnice, obchody" mereni="Tipy: další situace">
            {dalsi.map((x) => (
              <details key={x.klic} className="group/tip border-t border-linka/70 first:border-t-0">
                <summary data-mereni={`Scénář: ${x.nazev}`} className="flex min-h-[48px] items-center gap-3 py-2 text-male font-semibold leading-snug text-inkoust"><span className="min-w-0 flex-1">{x.nazev}</span><Ikona nazev="dolu" velikost={12} tah={2} trida="shrink-0 text-tlum2 transition-transform group-open/tip:rotate-180" /></summary>
                <div className="@container pb-3 pt-1"><Navod x={x} /></div>
              </details>
            ))}
          </RadekRozbal>
        </Radky>
      </div>
      <p className="mt-1 flex max-w-none flex-wrap gap-x-6 text-male">
        <Link href="/letaky/" data-mereni="Příprava: letáky" className="odkaz py-2.5">Vytisknout letáky</Link>
      </p>
    </Sekce>
  );
}
