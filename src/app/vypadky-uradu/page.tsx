import type { Metadata } from "next";
import Link from "next/link";
import { CoDal } from "@/components/co-dal";
import { HlavickaStranky } from "@/components/nadpisy";
import { SidebarWebu } from "@/components/sidebar-webu";
import { KrajeAUrady, ZnackaStavu } from "@/components/vypadky-uradu-klient";
import { datumCasPraha } from "@/lib/cas";
import { aktivniVypadek, pocetKraju, podleKraju } from "@/lib/vypadky-uradu";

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
*/
export default function VypadkyUradu() {
  const u = aktivniVypadek();
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <HlavickaStranky
        stitek="Výpadky úřadů"
        nadpis="Co teď na úřadech nejde"
        uvod="Rychlý přehled: co nefunguje všude, které úřady to ohlásily a kam se obrátit. Plníme ho z oznámení úřadů a z ověřených zpráv."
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
                <p className="mt-2 max-w-[46rem] text-male leading-relaxed text-tlum">{u.shrnuti}</p>
                {u.kontakt && (
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a href={`tel:+420${u.kontakt.telefon.replace(/\s/g, "")}`} className="inline-flex min-h-[44px] items-center rounded-full bg-akcent px-4 text-male font-semibold text-papir hover:bg-akcent-svetla">
                      {u.kontakt.nazev}: {u.kontakt.telefon}
                    </a>
                    <span className="text-drobne text-tlum2">
                      {u.kontakt.doba && <>{u.kontakt.doba} · </>}
                      <a href={u.kontakt.zdroj.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz">zdroj ↗</a>
                    </span>
                  </p>
                )}
              </section>

              <section aria-labelledby="celostatne" className="mt-10">
                <h2 id="celostatne" className="text-velke font-bold leading-snug text-inkoust">Celostátně</h2>
                <ul className="bez-stropu mt-3 divide-y divide-linka rounded-[18px] border border-linka">
                  {u.celostatni.map((c) => (
                    <li key={c.klic} className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-male font-semibold text-inkoust">{c.nazev}</span>
                        <ZnackaStavu stav={c.stav} />
                        <span className="text-drobne text-tlum2">{c.kde}</span>
                      </div>
                      <p className="mt-1 text-drobne leading-snug text-tlum">{c.coDelat}</p>
                      <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                        {c.zdroje.map((z) => (
                          <a key={z.url} href={z.url} target="_blank" rel="nofollow noopener noreferrer" className="odkaz text-mikro text-tlum2">{z.nazev.split(" — ")[0]} ↗</a>
                        ))}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="kraje" className="mt-10">
                <h2 id="kraje" className="text-velke font-bold leading-snug text-inkoust">Podle krajů</h2>
                <p className="mt-2 max-w-[46rem] text-drobne leading-relaxed text-tlum">
                  {u.urady.length} {u.urady.length === 1 ? "úřad ohlásil" : u.urady.length < 5 ? "úřady ohlásily" : "úřadů ohlásilo"} výpadek v {pocetKraju(u)} {pocetKraju(u) === 1 ? "kraji" : "krajích"}. Seznam není úplný: celostátní výpadek platí na všech úřadech, tady jsou ty, které ho samy ohlásily nebo je jmenují média, s jejich kontaktem a radou.
                </p>
                <div className="mt-4"><KrajeAUrady kraje={podleKraju(u)} /></div>
                <p className="mt-4 text-drobne leading-snug text-tlum2">
                  Chybí tu váš úřad? <Link href="/zapojit-se/" className="odkaz">Dejte nám vědět</Link> a pošlete odkaz na jeho oznámení.
                </p>
              </section>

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
