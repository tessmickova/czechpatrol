"use client";

import { Odkaz } from "./odkaz";
import { PrepinacMotivu, PrepinacPohybu } from "./pohyb";
import { OdkazNastaveniAnalytiky } from "./souhlas-analytika";
import { KOMUNITA, METODIKA_REVIDOVANA, WEB, SPUSTENO } from "@/config/web";
import { datum } from "@/lib/format";
import { Logo } from "./znacka";
import { Vlna } from "./letaky";
import { useT } from "@/lib/i18n";

const SLOUPCE: { nadpis: string; odkazy: [string, string][] }[] = [
  {
    nadpis: "Obsah",
    odkazy: [["/", "Přehled"], ["/udalosti/", "Události"], ["/manipulace/", "Manipulace"], ["/zeme/", "Země"], ["/offline/", "Pokyny bez internetu"], ["/analyzy/", "Analýzy"], ["/vyvoj/", "Vývoj"], ["/zapojit-se/", "Zapojit se"], ["/muj-prehled/", "Můj přehled"], ["/odber/", "Odběr a RSS"]],
  },
  {
    nadpis: "Důvěryhodnost",
    odkazy: [["/transparentnost/", "Nezávislost"], ["/metodika/", "Metodika"], ["/zdroje/", "Zdroje"], ["/opravy/", "Opravy"], ["/pro-odborniky/", "Pro odborníky"], ["/o-projektu/", "O projektu"]],
  },
  {
    nadpis: "Projekt",
    odkazy: [["/zapojit-se/#napsat", "Napsat nám"], ["/podporit/", "Podpořit"], ["/ucet/", "Účet"], ...(SPUSTENO.izs ? [["/izs/", "Pro záchranné složky"] as [string, string]] : []), ["/soukromi/", "Soukromí"], ["/podminky/", "Podmínky"]],
  },
];

/*
  Jazyky v patičce. Nejsou v hlavní navigaci schválně: český web zůstává tím
  hlavním a přepínač je rozcestník pro čtenáře odjinud, ne rovnocenná větev.
*/

export function Paticka() {
  const t = useT();
  return (
    // Patička stojí na tmavé desce — jediné velké tmavé místo na stránce.
    // Stejný obal jako hlavička a obsah stránky, ať tmavá deska lícuje s panely
    // nad sebou. Dřív měla vlastní 1200 px a byla o 16 px zasunutá.
    // Dole místo na spodní lištu telefonu. Do 23. 12. 2026 ho měl obsah stránky:
    // před patičkou zela díra a poslední odkazy patičky lišta skoro zakrývala.
    <footer className="neni-tisk pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-6">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
      <div className="noc rounded-[28px] px-6 py-8 sm:px-8 sm:py-10">
        {/*
          Na každé stránce (3. 10. 2026): co znamená kolísavý tón sirény.
          Jedna věta, kterou má znát každý — a odkaz na letáky a kvíz.
        */}
        <Odkaz href="/letaky/" className="mb-8 flex flex-col gap-2 rounded-[18px] sm:flex-row sm:items-center sm:gap-4 border border-white/15 bg-white/[0.04] px-4 py-3 transition-colors hover:bg-white/[0.08]">
          <Vlna tvar="kolisavy" trida="h-7 w-28 shrink-0 text-akcent" />
          <span className="min-w-0 flex-1 text-zaklad leading-snug text-noc-text">
            <b className="font-semibold">{t("Kolísavý tón sirény = všeobecná výstraha.")}</b>{" "}
            <span className="text-noc-tlum">{t("Jděte dovnitř, zavřete okna, zapněte rádio.")}</span>
          </span>
          <span className="text-male font-semibold text-akcent-svetla">{t("Letáky a kvíz →")}</span>
        </Odkaz>
        {/* Mobil: odkazy po dvou sloupcích — jeden sloupec byl přes 1 100 px dlouhý (26. 9. 2026). */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] md:gap-10">
          <div className="col-span-2 md:col-span-1">
            {/* Odkaz jako v hlavičce: pilulky BETA a AI v patičce jinak vybízely ke klepnutí bez odezvy (audit mrtvých kliků). */}
            <Odkaz href="/" className="inline-flex" aria-label={`${WEB.nazev} beta, přehled`}><Logo velikost={32} pismo={17} tmave /></Odkaz>
            {/* Motto webu (4. 11. 2026, provozovatelka): totéž, co stojí u značky na úvodu, na každé stránce. */}
            <p className="stitek-znacky mt-2 text-noc-tlum">{t("Přehled namísto paniky")}</p>
            {/* Na mobilu krátce (22. 12. 2026): lišta s touto větou nad menu je pryč, tak tu musí být vidět všude. */}
            <p className="mt-3 text-zaklad leading-relaxed text-noc-tlum md:hidden">{t("Nezávislý občanský projekt ve zkušebním provozu, ne úřední zdroj. Shrnutí píše AI podle uvedených zdrojů. V nouzi volejte 112.")}</p>
            <p className="mt-3 max-w-[38ch] text-zaklad leading-relaxed text-noc-tlum max-md:hidden">
              {t("Nezávislý občanský projekt ve zkušebním provozu. Sbírá bezpečnostní události, které se mohou dotknout lidí v Česku, a ke každé dává zdroj. Shrnutí píše AI podle uvedených zdrojů. Není to úřední zdroj ani varovný systém. V nouzi volejte 112.")}
            </p>
            <p className="mt-3 text-male text-noc-tlum/80">
              {t("Metodika revidována")} {datum(METODIKA_REVIDOVANA)}
              {KOMUNITA.github && (
                <>
                  {" · "}
                  <a href={KOMUNITA.github} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{t("kód a data na GitHubu")}</a>
                </>
              )}
            </p>
          </div>
          {SLOUPCE.map((s, i) => (
            /* Telefon: dlouhý Obsah vlevo, dva krátké sloupce vpravo pod sebou — o 200 px kratší patička. */
            <nav key={t(s.nadpis)} aria-label={t(s.nadpis)} className={i === 0 ? "max-md:row-span-2" : ""}>
              <div className="stitek-tmavy mb-3 text-noc-tlum/70">{t(s.nadpis)}</div>
              <ul className="text-zaklad">
                {s.odkazy.map(([href, label]) => (
                  <li key={href}><Odkaz href={href} className="inline-flex min-h-[36px] items-center text-noc-tlum transition-colors hover:text-noc-text">{t(label)}</Odkaz></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        {/*
          Nastavení zobrazení. Pohyb je vypnutý, dokud si ho někdo nezapne —
          ovládání proto musí být trvale dostupné, ne jen pauza při najetí myší.
        */}
        <div className="mt-8 flex flex-wrap items-start gap-x-10 gap-y-5 border-t border-white/10 pt-5">
          <PrepinacMotivu />
          <PrepinacPohybu />
          <OdkazNastaveniAnalytiky trida="odkaz text-male text-noc-tlum" />
        </div>
      </div>
      </div>
    </footer>
  );
}
