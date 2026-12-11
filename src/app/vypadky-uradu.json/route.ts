import { WEB } from "@/config/web";
import { podleKraju, udalostiVypadku } from "@/lib/vypadky-uradu";

export const dynamic = "force-static";

/**
 * Výpadky úřadů strojově čitelně (11. 12. 2026).
 *
 * Pro obecní aplikace, rozhlasy a weby, které chtějí při výpadku státních
 * služeb ukázat totéž co /vypadky-uradu/ — jako zálohu, když jejich vlastní
 * systémy nebo weby ministerstva nejdou. Generuje se při buildu ze stejných
 * dat jako stránka, nic navíc netvrdí. U každého úřadu je zdroj, ze kterého
 * údaj pochází; seznam úřadů je výčet těch, které výpadek ohlásily, ne úplný.
 */
export function GET() {
  const udalosti = udalostiVypadku();
  return Response.json({
    verze: 1,
    web: WEB.url,
    stranka: `${WEB.url}/vypadky-uradu/`,
    generovano: new Date().toISOString(),
    poznamka:
      "Seznam úřadů obsahuje jen ty, které výpadek ohlásily nebo je jmenuje zpráva; celostátní výpadek platí všude. Přebírat lze s odkazem na zdroj (CzechPatrol a původní zdroj u položky). Nejde o úřední informaci.",
    udalosti: udalosti.map((u) => ({
      ...u,
      stranka: `${WEB.url}/vypadky-uradu/`,
      pocetUradu: u.urady.length,
      kraje: podleKraju(u)
        .filter((k) => k.urady.length > 0)
        .map((k) => ({ kraj: k.kraj, pocetUradu: k.urady.length })),
    })),
  });
}
