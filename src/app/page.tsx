import { Uvod } from "@/components/uvod/uvod";
import { incidenty, kampane, kandidatiTemat, kandidatiUvodu, nepotvrzeneZaznamy } from "@/lib/data";
import { souhrnInternetu } from "@/lib/kyber-souhrn";
import { odlehciProUvod } from "@/lib/odlehci";
import { pripravitTed } from "@/lib/priprava-ted";
import { souhrnSituace } from "@/lib/souhrn-situace";
import { vstupyPrehledu } from "@/lib/uvod/data-uvodu";

/*
  Úvod = přehled pro každého v Česku (docs/DASHBOARD.md). Tady se jen
  připraví vstupy z dat; co z nich plyne, počítá až prohlížeč se skutečným
  časem (src/components/uvod/uvod.tsx).
*/
const DEN = 86_400_000;
/** Starší záznamy úvod neukazuje; jsou na stránce Události. */
const OKNO_ZAZNAMU = 60 * DEN;
/** Rozbor manipulace se na úvodu hlásí půl roku od odhalení, pak je z něj archiv. */
const OKNO_MANIPULACE = 183 * DEN;

export default function Prehled() {
  /*
    Jeden čas pro celou stránku. Klientská část ho dostane ze serveru, aby se
    první vykreslení shodlo s HTML; po připojení si vezme čas prohlížeče.
  */
  const ted = Date.now();
  const posledni = (i: { aktualizovano?: string; datumZjisteni?: string; datumUdalosti: string }) => Math.max(Date.parse(i.aktualizovano ?? "") || 0, Date.parse(i.datumZjisteni ?? i.datumUdalosti) || 0);
  const manipulace = kampane()
    .filter((k) => ted - Date.parse(k.odhaleno) <= OKNO_MANIPULACE && k.kodyZemi.includes("CZ"))
    .sort((a, b) => b.odhaleno.localeCompare(a.odhaleno))[0];
  return (
    <Uvod
      prehled={vstupyPrehledu(ted)}
      zaznamy={incidenty().filter((i) => ted - posledni(i) <= OKNO_ZAZNAMU).map((i) => odlehciProUvod(i, ted))}
      nepotvrzene={nepotvrzeneZaznamy().filter((i) => ted - posledni(i) <= OKNO_ZAZNAMU)}
      kandidati={kandidatiUvodu()}
      temata={kandidatiTemat()}
      internet={souhrnInternetu(ted)}
      priprava={pripravitTed(ted)}
      souhrn={souhrnSituace(ted)}
      manipulace={manipulace ? { nazev: manipulace.nazev, slug: manipulace.slug, odhaleno: manipulace.odhaleno } : null}
    />
  );
}
