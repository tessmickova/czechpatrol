"use client";

import Link from "next/link";
import { datumPraha } from "@/lib/cas";
import type { StavObcanu } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { PASMA, UROVNE } from "@/lib/skala";
import type { CelkovyStav, Uroven } from "@/lib/typy";
import { Ikona } from "./ikony";
import { ObloukovyMerak } from "./mericky";
import { Cara, poDnech, Sloupky } from "./mikrograf";
import { MimoradnySignalPoznamka } from "./mimoradny-signal";
import { HlavickaWidgetu } from "./widgety";
import { Napoveda, VykladUrovne } from "./zaklad";
import { sklon } from "./zeme";

/*
  Situace teď — oblouk hodnocení pro Evropu, Česko za 90 dní a běžný život.

  Skrytá od 19. 11. 2026 (SPUSTENO.situaceTed, provozovatelka): při málo
  ověřených případech ukazovala jen „Nestanoveno“ a nuly. Do 22. 12. bydlela
  v postranním sloupci úvodu; ten nahradil panel Dnes v Česku, box zůstal
  tady, aby se dal vrátit na Analýzy nebo do panelu.
*/
function Maly({ nadpis, obdobi, uroven, slovo, neutralni, popis, dodatek, navic, graf }: { nadpis: string; obdobi: string; uroven: Uroven | null; slovo?: string; neutralni?: boolean; popis?: string; dodatek?: string; /** Čím se ukazatel měří a na co dát pozor — jen v nápovědě. */ navic?: React.ReactNode; graf?: React.ReactNode }) {
  const pasmo = uroven && !neutralni ? PASMA[UROVNE[uroven].pasmo] : null;
  return (
    <Napoveda cele plna popis={<span className="block">{popis && <span className="mb-1.5 block text-inkoust">{popis}</span>}{uroven && !neutralni ? <VykladUrovne uroven={uroven} /> : null}{dodatek && <span className="mt-1.5 block text-tlum2">{dodatek}</span>}{navic}</span>}>
      <span className="flex h-full w-full flex-col rounded-[14px] bg-plocha2/60 px-3 py-2.5 text-left">
        <span className="whitespace-nowrap text-mikro font-semibold text-tlum">{nadpis} <span className="font-normal text-tlum2">· {obdobi}</span></span>
        <span className="mt-1.5 flex items-center gap-2">
          <span aria-hidden className={`h-[8px] w-[8px] shrink-0 rounded-full ${pasmo ? pasmo.tecka : neutralni ? "bg-tlum2" : "bg-klid"}`} />
          <span className={`text-zaklad font-bold leading-tight ${pasmo ? pasmo.text : neutralni ? "text-tlum" : "text-klid-text"}`}>{slovo ?? (uroven ? UROVNE[uroven].nazev : "Bez záznamu")}</span>
        </span>
        {graf && <span className="mt-auto flex min-h-[22px] items-end justify-between gap-2 pt-1.5 text-mikro text-tlum2">{graf}</span>}
      </span>
    </Napoveda>
  );
}

/*
  Postranní sloupec úvodu (24. 9. 2026, podle zadání): situace teď, tlačítka
  k připravenosti, malý souhrn situace a podpora. Každý ukazatel nese stav,
  pohyb (mikrograf) a období, ať je vidět, že web měří i v klidu.
*/
function seskup(hodnoty: number[], kusu: number): number[] {
  const out: number[] = [];
  const velikost = Math.ceil(hodnoty.length / kusu);
  for (let i = 0; i < hodnoty.length; i += velikost) out.push(hodnoty.slice(i, i + velikost).reduce((a, b) => a + b, 0));
  return out;
}

export function SituaceTed({ stav, cr, crHistoricky, crPocet, crKampane = [], obcane, casy, casyCz, ted }: {
  stav: CelkovyStav; cr: Uroven | null; crHistoricky: Uroven | null; crPocet: { pripadu: number; kampani: number };
  /** Operace proti občanům v Česku za 90 dní — do nápovědy u Česka: téma a zasažená média (ostražitost, ne další box). */
  crKampane?: { slug: string; nazev: string; probiha: boolean; odhaleno: string; media: string[] }[];
  obcane: StavObcanu; casy: string[]; casyCz: string[]; ted: number;
}) {
  const t = useT();
  const d = stav.uroven ? UROVNE[stav.uroven] : null;
  const pasmo = stav.uroven ? PASMA[UROVNE[stav.uroven].pasmo] : null;
  const d90 = poDnech(casy, 90, ted);
  const d14 = d90.slice(-14);
  const soucet = (n: number) => d90.slice(-n).reduce((a, b) => a + b, 0);
  const cz90 = poDnech(casyCz, 90, ted);
  const crPopis = cr
    ? [crPocet.pripadu ? `${crPocet.pripadu} ${sklon(crPocet.pripadu, "případ", "případy", "případů")}` : null, crPocet.kampani ? `${crPocet.kampani} ${sklon(crPocet.kampani, "operace proti občanům", "operace proti občanům", "operací proti občanům")}` : null].filter(Boolean).join(" a ")
    : "ani jeden případ za 90 dní";
  return (
    <>
      <section className="overflow-hidden rounded-[22px] bg-plocha">
        <HlavickaWidgetu ikona="radar" nazev="Situace teď" meta={<span className="cislice">{soucet(14)} {sklon(soucet(14), "případ", "případy", "případů")} za 14 dní</span>} />
        <div className="p-3">
          <div className="flex items-center gap-3 rounded-[14px] bg-plocha2/60 px-3 py-2.5">
            {/*
              Podle čeho (4. 11. 2026, provozovatelka): kritéria jen po najetí,
              stručně, s odkazem na metodiku. Bez úrovně stojí místo výkladu
              důvod ze shrnutí („méně než dva ověřené případy“).
            */}
            <Napoveda popis={<span className="block">
              {stav.uroven ? <VykladUrovne uroven={stav.uroven} /> : <span className="block">{stav.shrnuti || t("Hodnocení zatím nebylo stanoveno.")}</span>}
              <span className="mt-2.5 block border-t border-linka/60 pt-2 text-tlum">
                {/* Srozumitelněji (22. 12. 2026, copywriter: „Podle čeho co?“). */}
                <span className="stitek block text-tlum2">Jak se úroveň počítá</span>
                <span className="mt-1 block">Z ověřených bezpečnostních incidentů v Evropě za posledních 14 dní a z jejich střední závažnosti; incidenty mimo Česko se počítají o stupeň níž. Neověřené zprávy z médií se do vyhodnocení nezapočítávají — nikdo je zatím nepotvrdil. Při mimořádné události může redakce úroveň zvýšit nejvýš o stupeň na 14 dní, vždy s uvedeným důvodem. Pokud jsou za 14 dní méně než dva ověřené incidenty, ukazatel je „Nestanoveno“.</span>
                <Link href="/metodika/#situace-ted" className="mt-1.5 inline-flex items-center gap-1 font-semibold text-inkoust hover:text-akcent">Celá metodika <Ikona nazev="nahoru" velikost={11} tah={2} trida="rotate-90" /></Link>
              </span>
            </span>}>
              <span className="block"><ObloukovyMerak uroven={stav.uroven} naNoci velikost={112} skrytPopisek /></span>
            </Napoveda>
            <div className="min-w-0 flex-1">
              <div className="whitespace-nowrap text-mikro font-semibold text-tlum">{t("Evropa · dnes")}</div>
              <p className={`text-velke font-bold leading-tight [overflow-wrap:normal] ${pasmo ? pasmo.text : "text-tlum"}`}>{d ? d.nazev : "Nestanoveno"}</p>
              <p className="mt-0.5 flex items-center gap-1 text-mikro font-semibold text-tlum">
                {stav.trend === "nahoru" && <><span className="text-stari"><Ikona nazev="nahoru" velikost={11} tah={2.2} /></span>{t("zhoršení za 7 dní")}</>}
                {stav.trend === "dolu" && !stav.mimoradny && <><span className="text-klid"><Ikona nazev="dolu" velikost={11} tah={2.2} /></span>{t("zlepšení za 7 dní")}</>}
                {stav.trend === "beze-zmeny" && <span className="text-tlum2">{t("stejně jako minulý týden")}</span>}
              </p>
              <div className={`mt-1.5 ${pasmo ? pasmo.text : "text-tlum"}`}><Cara hodnoty={d14} sirka={120} vyska={24} popis={`Případy po dnech za 14 dní: ${d14.join(", ")}`} /></div>
            </div>
          </div>
          <MimoradnySignalPoznamka stav={stav} className="mt-2" />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Maly nadpis={t("Česko")} obdobi="90 dní" uroven={cr} slovo={cr ? undefined : "Bez záznamu"} neutralni={!cr} popis={crPopis} dodatek={crHistoricky ? `Nejvýš od roku 2014: ${UROVNE[crHistoricky].nazev.toLowerCase()}.` : undefined}
              navic={<span className="block">
                <span className="mt-1.5 block text-tlum2">Nejvyšší závažnost ověřených případů v Česku a operací proti občanům za 90 dní.</span>
                {crKampane.length > 0 && (
                  <span className="mt-2 block border-t border-linka/60 pt-2">
                    <span className="stitek block text-tlum2">Ostražitost</span>
                    {crKampane.slice(0, 3).map((k) => (
                      <span key={k.slug} className="mt-1 block">
                        <Link href={`/manipulace/#${k.slug}`} className="font-semibold text-inkoust underline decoration-linka underline-offset-4 hover:decoration-akcent">{k.nazev}</Link>
                        <span className="block text-tlum2">{k.probiha ? "probíhá" : `odhaleno ${datumPraha(k.odhaleno)}`}{k.media.length ? ` · zasaženo: ${k.media.join(", ")}` : ""}</span>
                      </span>
                    ))}
                  </span>
                )}
              </span>}
              graf={<><span className="text-tlum"><Sloupky hodnoty={seskup(cz90, 12)} sirka={56} vyska={18} popis="Případy v Česku po týdnech" /></span><span>{cz90.reduce((a, b) => a + b, 0)} za 90 dní</span></>} />
            <Maly nadpis={t("Běžný život")} obdobi="teď" uroven={obcane.uroven} slovo={obcane.slovo} neutralni={obcane.neutralni} popis={obcane.popis}
              navic={<span className="mt-1.5 block text-tlum2">Úřední stav (nouzový stav, mobilizace, omezení) a provoz služeb podle úředních zdrojů. Zprávy z médií nevstupují.</span>}
              graf={<span>{obcane.neovereno ? `${obcane.neovereno} bez údaje` : "orientační kontrola"}</span>} />
          </div>
          {/* Čísla v jednom pruhu, ne čtyři krabičky (26. 9. 2026). */}
          <div className="mt-3 grid grid-cols-4 divide-x divide-linka/60 rounded-[14px] bg-plocha2/60 py-2 max-lg:hidden">
            {[["dnes", soucet(1)], ["7 dní", soucet(7)], ["30 dní", soucet(30)], ["90 dní", soucet(90)]].map(([n, v]) => (
              <span key={n} className="text-center">
                <span className="cislice block text-zaklad font-bold leading-none text-inkoust">{v}</span>
                <span className="mt-1 block text-mikro text-tlum2">{n}</span>
              </span>
            ))}
          </div>
          <p className="mt-2 px-1 text-mikro text-tlum2 max-lg:hidden">Případy a operace proti občanům v Evropě. <Link href="/metodika/#situace-ted" className="odkaz">Jak se hodnotí</Link>.</p>
        </div>
      </section>
    </>
  );
}
