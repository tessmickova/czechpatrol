import { preload } from "react-dom";
import { Uvod } from "@/components/uvod/uvod";
import { celkovyStav, kampane } from "@/lib/data";
import { souhrnInternetu } from "@/lib/kyber-souhrn";
import { seznamy } from "@/lib/priprava";
import { pripravitTed } from "@/lib/priprava-ted";
import { souhrnSituace } from "@/lib/souhrn-situace";
import { mapaUvodu, udalostiFront, vstupyPrehledu } from "@/lib/uvod/data-uvodu";
import { udalostiUvodu, vsechnyRadky } from "@/lib/uvod/udalosti-uvodu";

/*
  Úvod = přehled pro každého v Česku (docs/DASHBOARD.md). Tady se jen
  připraví vstupy z dat; co z nich plyne, počítá až prohlížeč se skutečným
  časem (src/components/uvod/uvod.tsx).
*/
const DEN = 86_400_000;
/** „Na co si dát pozor“ snese jen čerstvý rozbor; půlroční působí jako zapomenutý. */
const OKNO_MANIPULACE = 45 * DEN;

export default function Prehled() {
  /*
    Jeden čas pro celou stránku. Klientská část ho dostane ze serveru, aby se
    první vykreslení shodlo s HTML; po připojení si vezme čas prohlížeče.
  */
  const ted = Date.now();
  const manipulace = kampane()
    .filter((k) => ted - Date.parse(k.odhaleno) <= OKNO_MANIPULACE && k.kodyZemi.includes("CZ"))
    .sort((a, b) => b.odhaleno.localeCompare(a.odhaleno))[0];
  const fronty = udalostiFront(ted);
  const radky = vsechnyRadky(ted);
  const udalosti = udalostiUvodu(ted, undefined, radky);
  const stav = celkovyStav();
  /* Podklad mapy je v CSS; bez předběžného stažení by ho prohlížeč objevil až po stylech. */
  preload("/mapa-evropy.svg", { as: "image" });
  return (
    <Uvod
      prehled={vstupyPrehledu(ted)}
      fronty={fronty}
      mapa={mapaUvodu(fronty, radky, ted)}
      /* Málo ověřených případů: prázdná tabule pak nesmí tvrdit klid. */
      nestanoveno={stav.uroven === null}
      mimoradny={stav.mimoradny ?? null}
      udalosti={udalosti}
      internet={souhrnInternetu(ted)}
      priprava={pripravitTed(ted)}
      veciDoma={seznamy().reduce((n, x) => n + x.polozky.length, 0)}
      souhrn={souhrnSituace(ted)}
      manipulace={manipulace ? { nazev: manipulace.nazev, slug: manipulace.slug, odhaleno: manipulace.odhaleno } : null}
    />
  );
}
