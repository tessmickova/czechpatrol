"use client";

import { Odkaz } from "./odkaz";
import { PrepinacMotivu, PrepinacPohybu } from "./pohyb";
import { OdkazNastaveniAnalytiky } from "./souhlas-analytika";
import { KOMUNITA, WEB, SPUSTENO, jeStranka } from "@/config/web";
import { Logo } from "./znacka";
import { useT } from "@/lib/i18n";

const SLOUPCE: { nadpis: string; odkazy: [string, string][] }[] = ([
  {
    nadpis: "Obsah",
    odkazy: [["/udalosti/", "Události"], ["/pripravenost/", "Připravenost"], ["/manipulace/", "Manipulace"], ["/zeme/", "Země"], ["/offline/", "Pokyny bez internetu"], ["/analyzy/", "Analýzy"], ["/vyvoj/", "Vývoj"]],
  },
  {
    nadpis: "Projekt",
    odkazy: [["/o-projektu/", "O projektu"], ["/metodika/", "Metodika"], ["/zdroje/", "Zdroje"], ["/transparentnost/", "Nezávislost"], ["/pro-odborniky/", "Pro odborníky"], ["/opravy/", "Opravy"], ["/zapojit-se/#napsat", "Napsat nám"], ["/podporit/", "Podpořit"]],
  },
  {
    nadpis: "Ostatní",
    odkazy: [["/odber/", "Odběr zpráv"], ["/ucet/", "Účet"], ...(SPUSTENO.izs ? [["/izs/", "Pro záchranné složky"] as [string, string]] : []), ["/soukromi/", "Soukromí"], ["/podminky/", "Podmínky"]],
  },
] as { nadpis: string; odkazy: [string, string][] }[]).map((x) => ({ ...x, odkazy: x.odkazy.filter(([h]) => jeStranka(h)) }));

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
        {/* Mobil: odkazy po dvou sloupcích — jeden sloupec byl přes 1 100 px dlouhý (26. 9. 2026). */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] md:gap-10">
          <div className="col-span-2 md:col-span-1">
            {/* Odkaz jako v hlavičce: pilulky BETA a AI v patičce jinak vybízely ke klepnutí bez odezvy (audit mrtvých kliků). */}
            <Odkaz href="/" className="inline-flex" aria-label={`${WEB.nazev} beta, přehled`}><Logo velikost={32} pismo={17} tmave /></Odkaz>
            {/* Motto webu (4. 11. 2026, provozovatelka): totéž, co stojí u značky na úvodu, na každé stránce. */}
            <p className="stitek-znacky mt-2 text-noc-tlum">{t("Přehled místo paniky")}</p>
            {/* Tři věci, které musí stát na každé stránce: není to úřad, píše to AI, kam volat. */}
            <p className="mt-3 max-w-[38ch] text-zaklad leading-relaxed text-noc-tlum">{t("Soukromý web, ne úřad. Shrnutí píše AI podle uvedených zdrojů. V nouzi volejte 112.")}</p>
            {KOMUNITA.github && <p className="mt-3 text-male text-noc-tlum/80"><a href={KOMUNITA.github} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">{t("kód a data na GitHubu")}</a></p>}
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
