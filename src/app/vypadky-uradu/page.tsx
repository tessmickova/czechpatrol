import type { Metadata } from "next";
import Link from "next/link";
import { CoDal } from "@/components/co-dal";
import { Ikona } from "@/components/ikony";
import { HlavickaStranky } from "@/components/nadpisy";
import { SidebarWebu } from "@/components/sidebar-webu";
import { KrajeAUrady, ZnackaStavu } from "@/components/vypadky-uradu-klient";
import { sklon } from "@/components/zeme";
import { datumCasPraha, pevneDatum } from "@/lib/cas";
import { aktivniVypadek, jeStaryVypadek, pocetKraju, podleKraju, podleStavu } from "@/lib/vypadky-uradu";

export const metadata: Metadata = {
  /* Titulek jako odpověď na otázku, kterou lidé hledají (22. 12. 2026, z vyhledávačů přišla za tři měsíce 3 zobrazení). */
  title: "Výpadky úřadů: co teď nejde a kam se obrátit",
  description: "Co teď na úřadech nejde: celostátní výpadky, kraje s počty úřadů, které je ohlásily, a u každého úřadu co nejde a kam se obrátit.",
};

/*
  Výpadky úřadů (11. 12. 2026, provozovatelka: „udělejme službu občanům“).
  Pro rychlou orientaci, ne pro čtení: nahoře co nejde všude a krizová
  linka, pod tím kraje s počty a seznam úřadů. Podrobnosti a zdroje jsou
  u každé položky jedním odkazem. Nic, co nemá zdroj.

  Když už všechny ohlášené úřady znovu fungují, je jejich seznam sbalený
  (23. 12. 2026): nadpis stránky se ptá, co nejde teď.
*/
export default function VypadkyUradu() {
  const u = aktivniVypadek();
  const kraju = u ? pocetKraju(u) : 0;
  const uzFunguji = Boolean(u) && u!.urady.every((x) => x.stav === "obnoveno");
  const kolik = u ? `${u.urady.length} ${sklon(u.urady.length, "úřad ohlásil", "úřady ohlásily", "úřadů ohlásilo")} výpadek v ${kraju} ${kraju === 1 ? "kraji" : "krajích"}.` : "";
  const podleKrajuBox = u && (
    <>
      <div className="mt-4"><KrajeAUrady kraje={podleKraju(u)} /></div>
      <p className="mt-4 text-drobne leading-snug text-tlum2">
        Chybí tu váš úřad? <Link href="/zapojit-se/" className="odkaz">Dejte nám vědět</Link> a pošlete odkaz na jeho oznámení.
      </p>
    </>
  );
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <HlavickaStranky
        stitek="Výpadky úřadů"
        nadpis="Co teď na úřadech nejde"
        uvod="Co nejde v celém Česku, které úřady výpadek ohlásily a kam se obrátit. Vycházíme z oznámení úřadů a ověřených zpráv."
      />
      <div className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-x-16">
        <div className="min-w-0">
          {!u ? (
            <p className="rounded-[18px] border border-linka p-5 text-male leading-relaxed text-tlum">Teď o žádném výpadku úřadů nevíme.</p>
          ) : (
            <>
              <section aria-labelledby="udalost" className="rounded-[22px] border border-jantar/50 bg-jantar/[0.06] p-5">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 id="udalost" className="text-velke font-bold leading-snug text-inkoust">{u.nazev}</h2>
                  <span className="text-drobne text-tlum2">od {u.od.split("-").reverse().map(Number).join(". ")} · aktualizováno {datumCasPraha(u.aktualizovano)}</span>
                </div>
                {jeStaryVypadek(u) && <p className="mt-2 max-w-[46rem] text-male font-semibold leading-relaxed text-inkoust">Tohle je poslední stav, který známe. Co platí dnes, ověřte přímo u úřadu.</p>}
                <p className="mt-2 max-w-[46rem] text-male leading-relaxed text-tlum">{pevneDatum(u.shrnuti)}</p>
                {u.kontakt && (
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a href={`tel:+420${u.kontakt.telefon.replace(/\s/g, "")}`} className="inline-flex min-h-[44px] flex-wrap items-center gap-x-2 rounded-[20px] bg-akcent px-5 py-2 text-male font-semibold leading-snug text-papir hover:bg-akcent-svetla max-sm:w-full">
                      {u.kontakt.nazev} <span className="whitespace-nowrap font-bold max-sm:text-zaklad">{u.kontakt.telefon}</span>
                    </a>
                    <span className="text-drobne text-tlum2">
                      {u.kontakt.doba && <>{u.kontakt.doba} · </>}
                      <a href={u.kontakt.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">zdroj ↗</a>
                    </span>
                  </p>
                )}
              </section>

              <section aria-labelledby="celostatne" className="mt-10">
                <h2 id="celostatne" className="text-velke font-bold leading-snug text-inkoust">V celém Česku</h2>
                <ul className="bez-stropu mt-3 divide-y divide-linka rounded-[18px] border border-linka">
                  {podleStavu(u.celostatni).map((c) => (
                    <li key={c.klic} className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-male font-semibold text-inkoust">{c.nazev}</span>
                        <ZnackaStavu stav={c.stav} />
                        <span className="text-drobne text-tlum2">{c.kde}</span>
                      </div>
                      <p className="mt-1 text-drobne leading-snug text-tlum">{pevneDatum(c.coDelat)}</p>
                      <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                        {c.zdroje.map((z) => (
                          <a key={z.url} href={z.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz text-mikro text-tlum2">{z.nazev.split(" — ")[0]} ↗</a>
                        ))}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              {uzFunguji ? (
                <details className="group mt-10 rounded-[18px] border border-linka px-4 py-1">
                  <summary data-mereni="Výpadky: úřady podle krajů" className="flex min-h-[56px] items-center gap-3 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block text-zaklad font-bold leading-snug text-inkoust">Úřady podle krajů</span>
                      <span className="block text-drobne leading-snug text-tlum">{kolik} Podle ministerstva vnitra už doklady znovu vyřizují.</span>
                    </span>
                    <Ikona nazev="dolu" velikost={14} tah={2.2} trida="shrink-0 text-tlum2 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="pb-4">{podleKrajuBox}</div>
                </details>
              ) : (
                <section aria-labelledby="kraje" className="mt-10">
                  <h2 id="kraje" className="text-velke font-bold leading-snug text-inkoust">Podle krajů</h2>
                  <p className="mt-2 max-w-[46rem] text-drobne leading-relaxed text-tlum">
                    {kolik} Seznam není úplný: co nejde v celém Česku, nejde na všech úřadech. Tady jsou ty, které výpadek samy ohlásily nebo je jmenují média, s jejich kontaktem a radou.
                  </p>
                  {podleKrajuBox}
                </section>
              )}

              <section aria-labelledby="zdroje" className="mt-10">
                <h2 id="zdroje" className="text-zaklad font-semibold text-inkoust">Hlavní zdroje</h2>
                <ul className="mt-2 space-y-1">
                  {u.zdroje.map((z) => (
                    <li key={z.url}><a href={z.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz text-drobne text-tlum">{z.nazev} ↗</a></li>
                  ))}
                </ul>
                {/* Pro obecní aplikace a weby, které chtějí přehled převzít jako zálohu. */}
                <p className="mt-4 text-drobne leading-snug text-tlum2">
                  Pro aplikace a weby obcí: stejný přehled strojově čitelně na <a href="/vypadky-uradu.json" className="odkaz">/vypadky-uradu.json</a>. Přebírat můžete s odkazem na zdroj.
                </p>
              </section>
            </>
          )}
          <div className="mt-12"><CoDal /></div>
        </div>
        <SidebarWebu />
      </div>
    </div>
  );
}
