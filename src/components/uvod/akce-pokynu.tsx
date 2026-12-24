"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { KANALY } from "@/config/web";
import { kontaktyPro, NAKUP, NAKUP_URL } from "@/lib/kontakty-krize";
import type { Pokyn } from "@/lib/pokyny";
import { SCENARE_KRIZE } from "@/lib/scenare-krize";
import { Ikona, type NazevIkony } from "../ikony";
import { Vysilani } from "../krizove-vysilani";
import { Piktogram, type NazevPiktogramu } from "../piktogram";
import { Navod } from "./navod";
import s from "./tabule.module.css";
import { VyberKraje } from "./vyber-kraje";

/*
  Tlačítka pod kroky (24. 12. 2026, provozovatelka): Co naladit červeně,
  Kontakty v krizi, Nákup a Co dál. Vedle sebe jsou nejvýš tři a otevřené je
  jedno, ať kroky zůstanou to hlavní. Komponenta má klíč podle situace, takže
  se s jinou situací zavře.
*/
type Panel = "naladit" | "kontakty" | "dal";
const VEN = "nofollow noopener noreferrer";

/** Nejbližší stránka k situaci jde mezi dalšími kroky první. */
const K_SITUACI: Record<string, { kam: string; nazev: string; pikto: NazevPiktogramu }> = {
  sirena: { kam: "/letaky/", nazev: "Naučit se tóny sirén", pikto: "sirena" },
  vzduch: { kam: "/typy-utoku/#drony", nazev: "Drony: jak se zachovat", pikto: "dron" },
  nalez: { kam: "/typy-utoku/#sabotaz", nazev: "Výbuchy a sabotáže", pikto: "vybuch" },
  zpravy: { kam: "/manipulace/", nazev: "Poznat manipulaci", pikto: "bublina" },
  elektrina: { kam: "/typy-utoku/#infrastruktura", nazev: "Útoky na sítě", pikto: "blesk" },
  podvody: { kam: "/typy-utoku/#podvod", nazev: "Jak podvod poznat", pikto: "hovor" },
};
const DALSI: { kam: string; nazev: string; pikto: NazevPiktogramu }[] = [
  { kam: "#dnes", nazev: "Mapa a hodnocení", pikto: "globus" },
  { kam: "#udalosti", nazev: "Zprávy a události", pikto: "overit" },
  { kam: "#sluzby", nazev: "Co v Česku funguje", pikto: "wifi" },
  { kam: "/vypadky-uradu/", nazev: "Výpadky úřadů", pikto: "doklad" },
  { kam: "#priprava", nazev: "Aktuální tipy", pikto: "baterka" },
  { kam: "/pripravenost/", nazev: "Připravit domácnost", pikto: "dovnitr" },
  { kam: "/odolnost/", nazev: "Spočítat zásoby", pikto: "konzerva" },
  { kam: "/letaky/", nazev: "Letáky k tisku", pikto: "zdroje" },
  { kam: "/upozorneni/", nazev: "Upozornění v telefonu", pikto: "hlaseni" },
  ...(KANALY.telegram ? [{ kam: KANALY.telegram, nazev: "Telegram", pikto: "poslat" as const }] : []),
  { kam: "/manipulace/", nazev: "Poznat manipulaci", pikto: "bublina" },
  { kam: "/zkusenosti/", nazev: "Zkušenosti z Ukrajiny", pikto: "kniha" },
];

function Cil({ kam, nazev, pikto, popis }: { kam: string; nazev: string; pikto: NazevPiktogramu; popis?: string }) {
  const trida = `${s.app} ${s.radek} ${s.zivy} ${s.naPlakatu}`;
  const obsah = <><Piktogram nazev={pikto} trida="h-7 w-7 shrink-0" /><span className="min-w-0"><span className="block text-male font-bold leading-tight">{nazev}{kam.startsWith("https") ? " ↗" : ""}</span>{popis && <span className="block text-[13px] leading-tight text-tlum">{popis}</span>}</span></>;
  const mereni = `Pokyn, co dál: ${nazev}`;
  if (kam.startsWith("https")) return <a href={kam} target="_blank" rel={VEN} data-mereni={mereni} className={trida}>{obsah}</a>;
  return kam.startsWith("#") ? <a href={kam} data-mereni={mereni} className={trida}>{obsah}</a> : <Link href={kam} data-mereni={mereni} className={trida}>{obsah}</Link>;
}

function CoDal({ p }: { p: Pokyn }) {
  const scenar = p.scenar ? SCENARE_KRIZE.find((x) => x.klic === p.scenar) : undefined;
  const prvni = K_SITUACI[p.klic];
  return (
    <div className="space-y-4">
      {scenar && <div className="@container"><Navod x={scenar} /></div>}
      <ul aria-label="Další služby webu" className="bez-stropu grid grid-cols-2 gap-2">
        {prvni && <li><Cil {...prvni} /></li>}
        {NAKUP[p.klic] === "potom" && <li><Cil kam={NAKUP_URL} nazev="Nákup na Rohlíku" pikto="lahev" popis="až nebezpečí pomine" /></li>}
        {DALSI.filter((c) => c.kam !== prvni?.kam).map((c) => <li key={c.kam}><Cil {...c} /></li>)}
      </ul>
    </div>
  );
}

function Kontakty({ situace }: { situace: string }) {
  return (
    <>
      <ul className="bez-stropu grid gap-2 sm:grid-cols-2">
        {kontaktyPro(situace).map((k) => (
          <li key={k.klic}>
            <a href={`tel:${k.cislo.replaceAll(" ", "")}`} data-mereni={`Kontakt: ${k.klic}`} className={`${s.app} ${s.radek} ${s.zivy} ${s.naPlakatu}`}>
              <Piktogram nazev={k.pikto} trida="h-7 w-7 shrink-0" />
              <span className="min-w-0"><span className="block text-vetsi font-bold leading-tight tabular-nums tracking-[-0.01em]">{k.cislo}</span><span className="block text-[13px] leading-tight text-tlum"><b className="font-semibold text-inkoust">{k.nazev}</b>, {k.kdy}</span></span>
            </a>
          </li>
        ))}
      </ul>
      {situace === "podvody" && <p className="mt-3 max-w-none text-drobne text-tlum">Číslo své banky najdete na platební kartě. Nevolejte zpět na číslo, které volalo vám.</p>}
      <p className="mt-3 max-w-none text-drobne text-tlum">Zdroj čísel: {[...new Map(kontaktyPro(situace).map((k) => [k.zdroj.url, k.zdroj])).values()].map((z, i) => <span key={z.url}>{i > 0 && ", "}<a href={z.url} target="_blank" rel={VEN} className="odkaz">{z.nazev}</a></span>)}</p>
    </>
  );
}

export function AkcePokynu({ p, kraj, onKraj }: { p: Pokyn; kraj: string | null; onKraj: (k: string | null) => void }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [posledni, setPosledni] = useState<Panel>("dal");
  const prepni = (k: Panel) => { setPosledni(k); setPanel(panel === k ? null : k); };
  const tlacitko = (klic: Panel, nazev: string, ikona: NazevIkony) => (
    <button type="button" aria-expanded={panel === klic} aria-controls="pokyn-vic" onClick={() => prepni(klic)} data-mereni={`Pokyn: ${nazev}`} className={`${s.cta} ${klic === "naladit" ? s.hlavni : ""}`}>
      <Ikona nazev={ikona} velikost={20} tah={2} /><span>{nazev}</span>
    </button>
  );
  const obsah: Record<Panel, ReactNode> = {
    naladit: <div className="max-w-[70ch] space-y-3 text-male leading-relaxed text-tlum"><VyberKraje kraj={kraj} onVyber={onKraj} id="kraj-radio" /><Vysilani kraj={kraj} /></div>,
    kontakty: <Kontakty situace={p.klic} />,
    dal: <CoDal p={p} />,
  };
  return (
    <>
      <div role="group" aria-label="Další kroky" className={s.akce}>
        {p.radio && tlacitko("naladit", "Co naladit", "radio")}
        {tlacitko("kontakty", "Kontakty v krizi", "telefon")}
        {NAKUP[p.klic] === "hned" && <a href={NAKUP_URL} target="_blank" rel={VEN} data-mereni="Pokyn: nákup Rohlík" className={s.cta}><Ikona nazev="kosik" velikost={20} tah={2} /><span>Nákup na Rohlíku ↗</span></a>}
        {tlacitko("dal", "Co dál", "seznam")}
      </div>
      <div id="pokyn-vic" className={s.rozbal} data-otevreno={panel ? "" : undefined}><div><div className="pb-4 pt-2">{obsah[panel ?? posledni]}</div></div></div>
    </>
  );
}
