import type { Otazka } from "../otazky";
import type { Pasmo } from "../typy";
import { STAVY_CYKLU } from "../zivotni-cyklus";
import { denUdalosti, nejvicVCesku, pasmoTabule, rozdelTitulek, SLOVO_PASMA, udalostKratce, type StavFronty, type UdalostFronty } from "./fronty";
import { UROVNE, zDeseti } from "../skala";
import type { PocasiNaTabuli } from "./pocasi";
import { kratceOpatreni, type UredniPolozka } from "./uredni";

/*
  Verdikt: první věc, kterou člověk na úvodu přečte (22. 12. 2026).

  Nejdřív stála na tabuli celková závažnost „Nízká“ a hned vedle oranžové
  Česko a „Vysoká“ u kyberútoků. Ve zkoušce se čtenáři, které hrála AI, to
  všichni četli jako rozpor a nevěřili ani jednomu. Celek je střední hodnota
  a tu nikdo na první pohled nečeká. Místo ní stojí to, co je v Česku
  za 14 dní nejvážnější, se stejnou mírou jako na mapě a na dlaždici.

  Nadpis je ta událost, ne název oblasti (23. 12. 2026): „Kyberútoky“ samy
  neříkají nic, „Kyberútok na vnitro“ a pod tím „Stalo se 10. 12. Doklady
  znovu fungují“ ano. Titulek se k tomu píše u záznamu, tady se jen dělí.

  Tři věci, které verdikt nesmí:
  - varovat vlastními slovy. „Pozor na kyberútoky“ pod nápisem „Dnes v Česku“
    tvrdilo dnešní hrozbu z události staré dvanáct dní; web není varovný
    systém a nic nepředpovídá. Nad nadpisem proto vždy stojí, ke kdy se
    vztahuje („Nejvážnější v Česku za posledních 14 dní“), a pod ním datum.
  - tvrdit klid z prázdna. Když je ověřených zpráv málo nebo je přehled starý,
    řekne to (sber/hodnoceni.ts, 4. 11. 2026: „ticho vypadalo jako klid“).
    A i v klidu mluví jen o tom, co je doložené, ne o tom, že se nic nestalo.
  - postavit do čela věc, která skončila (25. 12. 2026). Vyřešená událost se
    připomene jednou větou, hlavní zpráva to není.
  - zamlčet část. Platí-li víc opatření, vypíše všechna.
*/
export interface Verdikt {
  klic: "stare" | "plati" | "sluzba" | "pocasi" | "nato" | "fronta" | "trva" | "vyreseno" | "malo" | "nic";
  /** Nad nadpisem: ke kdy a kam se vztahuje. */
  kdy: string;
  nadpis: string;
  /** Kdy se to stalo a jak to je teď; s odkazem na záznam. Jen u doložené události. */
  udalost: { slug: string; text: string; /** „17. 12.“ */ den: string; /** Jak to je teď, po jednom údaji na řádek. */ body: string[]; /** Otázka, která člověku zůstane v hlavě, s jasnou odpovědí. */ otazka?: Otazka } | null;
  /** Co z toho plyne pro člověka. */
  proMe: string;
  /** Barva a závažnost v Česku; bez nich verdikt není o hrozbě. */
  pasmo: Pasmo | null;
  mira: { slovo: string; bod: number } | null;
  /** Stupeň, který není naše závažnost: barva výstrahy ČHMÚ. */
  stupen: string | null;
}

export interface VstupVerdiktu {
  fronty: readonly StavFronty[];
  pocasi: PocasiNaTabuli;
  /** Platná opatření od nejvážnějšího (uredni.ts). */
  plati: readonly Pick<UredniPolozka, "klic" | "nazev">[];
  /** Služby, u kterých zdroj hlásí narušení. */
  narusene: readonly string[];
  stare: boolean;
  /** Starší událost, jejíž dopady v Česku doloženě trvají (fronty.ts, pretrvavajici). */
  trvajici?: UdalostFronty | null;
  /** Poslední událost v Česku, která už skončila. */
  vyresena?: UdalostFronty | null;
  /** Celková úroveň se nestanovila, nebo v okně není jediná ověřená událost. */
  malo: boolean;
}

const DNES = "Dnes v Česku", OKNO = "V Česku za posledních 14 dní";
const BEZ_MIRY = { udalost: null, pasmo: null, mira: null, stupen: null };
const velkym = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const vycet = (x: readonly string[]) => (x.length <= 1 ? x.join("") : `${x.slice(0, -1).join(", ")} a ${x[x.length - 1]}`);

/**
 * „velkoobchod byl omezený, čerpací stanice měly paliva dost“ jsou dva údaje
 * a každý patří na vlastní řádek. Dělí se jen celé věty: u vedlejší věty nebo
 * výčtu zůstane text vcelku.
 */
export function doBodu(jak: string): string[] {
  const casti = jak.split(", ");
  const cele = casti.every((c) => c.split(" ").length >= 3) && casti.slice(1).every((c) => !/^(kter|že |aby |kde |kdy |protože |a |i |ale |nebo |jak|podle |což )/.test(c));
  return (cele ? casti : [jak]).map(velkym);
}

export function verdikt({ fronty, pocasi, plati, narusene, stare, malo, trvajici = null, vyresena = null }: VstupVerdiktu): Verdikt {
  if (stare) return { ...BEZ_MIRY, klic: "stare", kdy: DNES, nadpis: "Přehled není dnešní", proMe: "Obnovte stránku. Dnešní zprávy najdete i na ČT24 a na webu vlády." };

  const opatreni = plati.filter((p) => p.klic !== "clanek-4");
  if (opatreni.length) return { ...BEZ_MIRY, klic: "plati", kdy: DNES, nadpis: `Platí ${vycet(plati.map((p) => kratceOpatreni(p.nazev)))}`, proMe: "Koho se to týká a odkdy, je níž v části Co stát vyhlásil.", pasmo: "cervena" };
  if (narusene.length) return { ...BEZ_MIRY, klic: "sluzba", kdy: DNES, nadpis: `Hlášené narušení: ${vycet(narusene)}`, proMe: "Podrobnosti a zdroj jsou níž v části Služby v Česku.", pasmo: "cervena" };

  const vystraha = (): Verdikt => ({
    ...BEZ_MIRY, klic: "pocasi", kdy: pocasi.zacala ? DNES : "Počasí v Česku", nadpis: `${pocasi.zacala ? "Výstraha" : "Začne platit výstraha"}: ${pocasi.jev}`,
    proMe: `${pocasi.dosah} Celé znění a doporučení ČHMÚ je níž.`.trim(), pasmo: pocasi.pasmo, stupen: pocasi.barva ? `${pocasi.barva} stupeň ČHMÚ` : null,
  });
  const f = nejvicVCesku(fronty);
  const hlavni = f?.nevyresena ?? null;
  const bod = hlavni ? zDeseti(hlavni.uroven) : 0;
  const pasmo = hlavni ? pasmoTabule(UROVNE[hlavni.uroven].pasmo) : null;
  const mira = pasmo ? { slovo: SLOVO_PASMA[pasmo], bod } : null;
  /* Superlativ smí stát jen u věci, která je opravdu nejzávažnější, i když se srovná s těmi, co už skončily. */
  const nejvaznejsi = !fronty.some((x) => (x.cesko?.bod ?? 0) > bod);
  const popis = (u: UdalostFronty, proMe: string, nazev: string) => {
    const r = rozdelTitulek(u);
    const text = r ? `Stalo se ${denUdalosti(u.stalo)} ${velkym(r.jak)}.` : `${u.titulek}, ${denUdalosti(u.stalo)}`;
    const p = u.prubeh && u.prubeh.stav !== "vyreseno" ? [`${STAVY_CYKLU[u.prubeh.stav].nazev}, ověřeno ${denUdalosti(u.prubeh.overeno)}`] : [];
    return { nadpis: r ? r.co : nazev, proMe, udalost: { slug: u.slug, text, den: denUdalosti(u.stalo), body: [...p, ...(p.length ? [u.prubeh!.veta] : r ? doBodu(r.jak) : [u.titulek])], ...(u.otazka ? { otazka: u.otazka } : {}) } };
  };
  const zavazna = (): Verdikt => ({ klic: "fronta", kdy: nejvaznejsi ? "Nejvážnější v Česku za posledních 14 dní" : OKNO, ...popis(hlavni!, f!.proMe, f!.nazev), pasmo, mira, stupen: null });
  /* Vážná událost v Česku má přednost před výstrahou na počasí i před poradou NATO. */
  if (bod >= 9) return zavazna();
  if (pocasi.bod >= 7) return vystraha();
  if (plati.length) return { ...BEZ_MIRY, klic: "nato", kdy: DNES, nadpis: "NATO jedná podle článku 4", proMe: "Je to nástroj společné porady, ne obrany.", pasmo: "zluta" };

  /* Nízká závažnost na první místo nepatří: planá výhrůžka v obchodě není situace země. */
  if (bod >= 4) return zavazna();
  /* Starší věc bez měřáku: závažnost patří dni, kdy se stala, dnešní stav říká věta o dopadech. */
  if (trvajici) return { ...BEZ_MIRY, klic: "trva", kdy: "V Česku ještě trvá", ...popis(trvajici, "", trvajici.titulek) };
  if (pocasi.bod >= 4) return vystraha();

  if (vyresena && !hlavni) return {
    ...BEZ_MIRY, klic: "vyreseno", kdy: OKNO, nadpis: "O trvajícím omezení nevíme",
    proMe: `Naposledy ${udalostKratce(vyresena).replace(/^./, (z) => z.toLowerCase())}. ${vyresena.prubeh!.veta} Neznamená to, že se nic neděje: ukazujeme jen to, co máme doložené.`,
  };
  if (malo) return { ...BEZ_MIRY, klic: "malo", kdy: OKNO, nadpis: "Úroveň nestanovujeme", proMe: "Za 14 dní nejsou alespoň dva ověřené případy. Neznamená to klid ani ohrožení." };
  return { klic: "nic", kdy: OKNO, nadpis: "Vážnou událost nemáme doloženou", udalost: null, proMe: "Neznamená to, že se nic nestalo. Neověřené zprávy jsou níž.", pasmo, mira, stupen: null };
}
